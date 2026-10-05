"""
PhishLens Vision Module — Screenshot Capture
Uses Playwright headless browser to capture full-page screenshots of URLs.
"""

import asyncio
import os
import time
from pathlib import Path
try:
    from playwright.async_api import async_playwright, TimeoutError as PlaywrightTimeout
    HAS_PLAYWRIGHT = True
except ImportError:
    async_playwright = None
    PlaywrightTimeout = Exception
    HAS_PLAYWRIGHT = False


SCREENSHOTS_DIR = Path(__file__).parent.parent / "screenshots"
SCREENSHOTS_DIR.mkdir(exist_ok=True)

DEFAULT_TIMEOUT = 15000   # 15 seconds
DEFAULT_VIEWPORT = {"width": 1280, "height": 800}


async def capture_screenshot_async(url: str, output_path: str = None) -> dict:
    """
    Captures a full-page screenshot of the given URL using a headless browser.

    Args:
        url: Target URL (must include scheme, e.g. https://)
        output_path: Optional custom output path for the PNG file

    Returns:
        {
            "success": bool,
            "screenshot_path": str | None,
            "final_url": str,          # URL after any redirects
            "page_title": str,
            "load_time_ms": int,
            "error": str | None
        }
    """
    if not output_path:
        timestamp = int(time.time())
        safe_name = url.replace("://", "_").replace("/", "_").replace(".", "_")[:60]
        output_path = str(SCREENSHOTS_DIR / f"{safe_name}_{timestamp}.png")

    if not HAS_PLAYWRIGHT:
        return {
            "success": False,
            "screenshot_path": None,
            "final_url": url,
            "page_title": "",
            "load_time_ms": 0,
            "error": "Playwright is not installed"
        }

    result = {
        "success": False,
        "screenshot_path": None,
        "final_url": url,
        "page_title": "",
        "load_time_ms": 0,
        "error": None
    }

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport=DEFAULT_VIEWPORT,
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/119.0.0.0 Safari/537.36"
            ),
            ignore_https_errors=True,
        )
        page = await context.new_page()

        try:
            start = time.time()
            await page.goto(url, timeout=DEFAULT_TIMEOUT, wait_until="domcontentloaded")
            # Extra wait for JS-rendered content
            await page.wait_for_timeout(2000)
            elapsed = int((time.time() - start) * 1000)

            await page.screenshot(path=output_path, full_page=True)

            result["success"] = True
            result["screenshot_path"] = output_path
            result["final_url"] = page.url
            result["page_title"] = await page.title()
            result["load_time_ms"] = elapsed

        except PlaywrightTimeout:
            result["error"] = f"Timeout: page did not load within {DEFAULT_TIMEOUT}ms"
        except Exception as e:
            result["error"] = str(e)
        finally:
            await browser.close()

    return result


def capture_screenshot(url: str, output_path: str = None) -> dict:
    """Synchronous wrapper around capture_screenshot_async."""
    return asyncio.run(capture_screenshot_async(url, output_path))


if __name__ == "__main__":
    import sys
    test_url = sys.argv[1] if len(sys.argv) > 1 else "https://www.microsoft.com"
    print(f"Capturing: {test_url}")
    result = capture_screenshot(test_url)
    print(result)
