"""
Unit tests for ScanCache TTL and eviction logic.
"""

import time
import pytest
from backend.services.cache import ScanCache


def test_cache_set_and_get():
    cache = ScanCache(ttl_seconds=10, max_size=5)
    cache.set("url", "https://example.com", {"score": 0.1})

    hit = cache.get("url", "https://example.com")
    assert hit is not None
    assert hit["score"] == 0.1

    miss = cache.get("url", "https://other.com")
    assert miss is None


def test_cache_ttl_expiration():
    cache = ScanCache(ttl_seconds=1, max_size=5)
    cache.set("url", "https://expired.com", {"score": 0.9})

    # Artificial time forward
    cache._cache["url:" + list(cache._cache.keys())[0].split(":")[1]] = (
        time.time() - 2,
        {"score": 0.9}
    )

    expired = cache.get("url", "https://expired.com")
    assert expired is None


def test_cache_max_size_eviction():
    cache = ScanCache(ttl_seconds=60, max_size=2)
    cache.set("item", "1", {"val": 1})
    cache.set("item", "2", {"val": 2})
    cache.set("item", "3", {"val": 3})

    assert len(cache._cache) == 2
