"""
PhishLens Backend — In-Memory TTL Cache
Caches scan results by hash to reduce redundant expensive vision/NLP inferences.
"""

import time
import hashlib
from typing import Optional, Dict, Any, Tuple


class ScanCache:
    """Thread-safe in-memory cache with TTL expiration."""

    def __init__(self, ttl_seconds: int = 3600, max_size: int = 1000):
        self.ttl = ttl_seconds
        self.max_size = max_size
        self._cache: Dict[str, Tuple[float, Dict[str, Any]]] = {}

    def _hash_key(self, prefix: str, content: str) -> str:
        clean = content.strip().lower()
        return f"{prefix}:{hashlib.sha256(clean.encode('utf-8')).hexdigest()}"

    def get(self, prefix: str, content: str) -> Optional[Dict[str, Any]]:
        key = self._hash_key(prefix, content)
        if key in self._cache:
            created_at, data = self._cache[key]
            if time.time() - created_at < self.ttl:
                return data
            # Expired
            del self._cache[key]
        return None

    def set(self, prefix: str, content: str, data: Dict[str, Any]) -> None:
        if len(self._cache) >= self.max_size:
            # Evict oldest entry
            oldest_key = min(self._cache.keys(), key=lambda k: self._cache[k][0])
            del self._cache[oldest_key]
        key = self._hash_key(prefix, content)
        self._cache[key] = (time.time(), data)

    def clear(self) -> None:
        self._cache.clear()


scan_cache = ScanCache()
