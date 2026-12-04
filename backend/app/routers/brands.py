"""
PhishLens Backend — Custom Brand & Internal Portal Router
Allows security teams to register custom brand logos and internal login portal
reference screenshots for visual cloning detection.
"""

import asyncio
import json
import re
from pathlib import Path
from typing import List, Optional
from urllib.parse import urlparse

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from backend.app.schemas import BrandInfo, BrandRegisterResponse
from vision.logo_detector.detector import (
    BRANDS_DIR,
    CUSTOM_BRANDS_META_PATH,
    _iter_brand_templates,
    _load_custom_brand_names,
)
from vision.screenshotter.capture import capture_screenshot
from vision.similarity.scorer import REFERENCE_DB_PATH, REFERENCE_IMGS_DIR

CUSTOM_PORTALS_PATH = REFERENCE_DB_PATH.parent / "custom_portals.json"

router = APIRouter(prefix="/brands", tags=["Custom Brands"])


def _slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", name.strip().lower()).strip("_")
    return slug or "custom_brand"


def _load_ref_db() -> dict:
    if REFERENCE_DB_PATH.exists():
        return json.loads(REFERENCE_DB_PATH.read_text(encoding="utf-8"))
    return {}


@router.get("/", response_model=List[BrandInfo], status_code=status.HTTP_200_OK)
async def list_registered_brands():
    """List all built-in and custom brands with logo template / reference screenshot status."""
    templates = _iter_brand_templates()
    ref_db = _load_ref_db()

    all_brands = sorted(set(templates.keys()) | set(ref_db.keys()))
    results = []
    for brand in all_brands:
        logo_files = templates.get(brand, [])
        existing_logo = next((f for f in logo_files if (BRANDS_DIR / f).exists()), None)
        ref_file = ref_db.get(brand)
        has_ref = bool(ref_file and (REFERENCE_IMGS_DIR / ref_file).exists())
        results.append(
            BrandInfo(
                brand=brand,
                has_logo_template=existing_logo is not None,
                has_reference_screenshot=has_ref,
                logo_filename=existing_logo,
                reference_filename=ref_file if has_ref else None,
            )
        )
    return results


@router.post("/register", response_model=BrandRegisterResponse, status_code=status.HTTP_201_CREATED)
async def register_custom_brand(
    brand_name: str = Form(..., description="Display name of the brand or internal portal"),
    portal_url: Optional[str] = Form(None, description="Legitimate login URL to snapshot as reference"),
    logo_file: Optional[UploadFile] = File(None, description="Brand logo PNG/JPG"),
):
    """Register a custom brand logo and/or capture a reference screenshot of an internal login portal."""
    clean_name = brand_name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="brand_name cannot be empty")
    if not portal_url and not logo_file:
        raise HTTPException(status_code=400, detail="Provide at least portal_url or logo_file")

    slug = _slugify(clean_name)
    logo_saved = False
    reference_saved = False

    if logo_file is not None:
        BRANDS_DIR.mkdir(parents=True, exist_ok=True)
        logo_filename = f"{slug}_logo.png"
        logo_path = BRANDS_DIR / logo_filename
        content = await logo_file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded logo file is empty")
        logo_path.write_bytes(content)
        custom_names = _load_custom_brand_names()
        custom_names[logo_filename] = clean_name
        CUSTOM_BRANDS_META_PATH.write_text(json.dumps(custom_names, indent=2), encoding="utf-8")
        logo_saved = True

    if portal_url and portal_url.strip():
        target_url = portal_url.strip()
        if not target_url.startswith(("http://", "https://")):
            target_url = "https://" + target_url
        REFERENCE_IMGS_DIR.mkdir(parents=True, exist_ok=True)
        ref_filename = f"{slug}_reference.png"
        out_path = str(REFERENCE_IMGS_DIR / ref_filename)
        cap = await asyncio.to_thread(capture_screenshot, target_url, out_path)
        if not cap.get("success"):
            raise HTTPException(
                status_code=400,
                detail=f"Failed capturing portal screenshot: {cap.get('error', 'unknown error')}",
            )
        ref_db = _load_ref_db()
        ref_db[clean_name] = ref_filename
        REFERENCE_DB_PATH.write_text(json.dumps(ref_db, indent=2), encoding="utf-8")
        portal_host = (urlparse(cap.get("final_url") or target_url).hostname or "").lower()
        if portal_host:
            portals_db = (
                json.loads(CUSTOM_PORTALS_PATH.read_text(encoding="utf-8"))
                if CUSTOM_PORTALS_PATH.exists()
                else {}
            )
            portals_db[portal_host] = clean_name
            CUSTOM_PORTALS_PATH.write_text(json.dumps(portals_db, indent=2), encoding="utf-8")
        reference_saved = True

    return BrandRegisterResponse(
        brand=clean_name,
        logo_saved=logo_saved,
        reference_saved=reference_saved,
        message=f"Registered '{clean_name}' for visual phishing detection.",
    )
