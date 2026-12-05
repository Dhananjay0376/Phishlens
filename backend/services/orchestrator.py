"""
PhishLens Backend — Analysis Orchestration Service
Runs Vision and NLP pipelines asynchronously in worker threads,
applies caching, and executes multimodal score fusion.
"""

import asyncio
import logging
import os
import tempfile
from pathlib import Path
from typing import Dict, Any, Optional
from backend.services.cache import scan_cache
from backend.fusion.scorer import fuse_scores
from nlp.analyze import analyze_email

logger = logging.getLogger(__name__)


def _safe_analyze_url(url: str) -> Dict[str, Any]:
    """Dynamically loads and invokes vision.analyze_url with graceful fallback."""
    try:
        from vision.analyze import analyze_url
        return analyze_url(url)
    except Exception as e:
        logger.warning(f"Vision analysis unavailable or failed: {e}")
        return {
            "logo_detected": None,
            "logo_confidence": 0.0,
            "has_login_form": False,
            "form_fields": [],
            "similarity_score": 0.0,
            "visual_phishing_score": 0.0,
            "screenshot_path": "",
            "error": str(e)
        }



async def run_url_analysis(url: str, use_cache: bool = True) -> Dict[str, Any]:
    """
    Run full vision analysis on target URL with caching and fusion.
    """
    clean_url = url.strip()
    if use_cache:
        cached = scan_cache.get("url", clean_url)
        if cached:
            logger.info(f"Cache hit for URL: {clean_url}")
            return cached

    # Run Vision analysis in threadpool to keep event loop responsive
    vision_result = await asyncio.to_thread(_safe_analyze_url, clean_url)

    # Extract lexical NLP signals from URL
    try:
        nlp_result = await asyncio.to_thread(analyze_email, "", clean_url)
    except Exception as e:
        logger.error(f"NLP URL feature analysis failed for {clean_url}: {e}")
        nlp_result = {
            "urgency_score": 0.0,
            "impersonation_detected": None,
            "url_suspicion_score": 0.0,
            "nlp_phishing_score": 0.0
        }

    fused = fuse_scores(vision_result, nlp_result)
    response_payload = {
        "target": clean_url,
        "scan_type": "url",
        "verdict": fused["verdict"],
        "final_score": fused["final_score"],
        "vision_score": vision_result.get("visual_phishing_score"),
        "nlp_score": nlp_result.get("nlp_phishing_score"),
        "triggered_signals": fused["triggered_signals"],
        "details": {
            "vision": vision_result,
            "nlp": nlp_result
        }
    }

    if use_cache:
        scan_cache.set("url", clean_url, response_payload)

    return response_payload


async def run_email_analysis(text: str, url: Optional[str] = None, use_cache: bool = True) -> Dict[str, Any]:
    """
    Run NLP threat intelligence pipeline on email text and optional URL.
    """
    cache_key = text[:200] + (url or "")
    if use_cache:
        cached = scan_cache.get("email", cache_key)
        if cached:
            return cached

    nlp_result = await asyncio.to_thread(analyze_email, text, url or "")
    fused = fuse_scores({}, nlp_result)

    response_payload = {
        "target": text[:100].replace("\n", " ").strip() + "...",
        "scan_type": "email",
        "verdict": fused["verdict"],
        "final_score": fused["final_score"],
        "vision_score": None,
        "nlp_score": nlp_result.get("nlp_phishing_score"),
        "triggered_signals": fused["triggered_signals"],
        "details": {
            "nlp": nlp_result
        }
    }

    if use_cache:
        scan_cache.set("email", cache_key, response_payload)

    return response_payload


async def run_combined_analysis(email_text: str, url: Optional[str] = None) -> Dict[str, Any]:
    """
    Execute full parallel multimodal analysis: Vision on URL + NLP on text.
    """
    # 1. NLP analysis first (also discovers embedded URLs if not provided)
    nlp_result = await asyncio.to_thread(analyze_email, email_text, url or "")
    
    target_url = url
    if not target_url and nlp_result.get("extracted_urls"):
        target_url = nlp_result["extracted_urls"][0]

    vision_result = {}
    if target_url:
        vision_result = await asyncio.to_thread(_safe_analyze_url, target_url)

    fused = fuse_scores(vision_result, nlp_result)

    return {
        "target": target_url or email_text[:80],
        "scan_type": "combined",
        "verdict": fused["verdict"],
        "final_score": fused["final_score"],
        "vision_score": vision_result.get("visual_phishing_score"),
        "nlp_score": nlp_result.get("nlp_phishing_score"),
        "triggered_signals": fused["triggered_signals"],
        "details": {
            "vision": vision_result,
            "nlp": nlp_result
        }
    }


def _safe_analyze_image(image_path: str, url: str = "") -> Dict[str, Any]:
    """Dynamically loads and invokes vision.analyze_image with graceful fallback."""
    try:
        from vision.analyze import analyze_image
        return analyze_image(image_path, url=url)
    except Exception as e:
        logger.warning(f"Vision image analysis unavailable or failed: {e}")
        return {
            "logo_detected": None,
            "logo_confidence": 0.0,
            "has_login_form": False,
            "form_fields": [],
            "similarity_score": 0.0,
            "visual_phishing_score": 0.0,
            "screenshot_path": image_path,
            "error": str(e),
        }


async def run_image_analysis(
    image_bytes: bytes,
    filename: str = "upload.png",
    url: Optional[str] = None,
) -> Dict[str, Any]:
    """Run vision analysis on an uploaded image with optional URL context."""
    suffix = Path(filename or "upload.png").suffix or ".png"
    clean_url = (url or "").strip()

    fd, tmp_path = tempfile.mkstemp(suffix=suffix)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(image_bytes)

        vision_result = await asyncio.to_thread(_safe_analyze_image, tmp_path, clean_url)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass

    nlp_result: Dict[str, Any] = {}
    if clean_url:
        try:
            nlp_result = await asyncio.to_thread(analyze_email, "", clean_url)
        except Exception as e:
            logger.error(f"NLP URL feature analysis failed for {clean_url}: {e}")

    fused = fuse_scores(vision_result, nlp_result)
    target_label = f"[image] {filename}" + (f" ({clean_url})" if clean_url else "")

    return {
        "target": target_label,
        "scan_type": "image",
        "verdict": fused["verdict"],
        "final_score": fused["final_score"],
        "vision_score": vision_result.get("visual_phishing_score"),
        "nlp_score": nlp_result.get("nlp_phishing_score") if nlp_result else None,
        "triggered_signals": fused["triggered_signals"],
        "details": {
            "vision": vision_result,
            **({"nlp": nlp_result} if nlp_result else {}),
        },
    }
