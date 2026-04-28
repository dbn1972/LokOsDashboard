from __future__ import annotations
import time
from typing import Union

from services.path_resolver import PathResolver


class ReportService:
    """Orchestrates path resolution, caching, and reader delegation.
    
    Cache is per-worker-process, in-memory only, no persistence across restarts.
    """

    def __init__(
        self,
        reader: Union["DummyReader", "BlobReader"],
        path_resolver: PathResolver,
        cache_ttl: int = 300,
    ) -> None:
        self.reader = reader
        self.path_resolver = path_resolver
        self.cache_ttl = cache_ttl
        # key = blob_path, value = (parsed_json, inserted_at_monotonic)
        self._cache: dict[str, tuple[dict, float]] = {}

    def _is_expired(self, inserted_at: float) -> bool:
        return (time.monotonic() - inserted_at) > self.cache_ttl

    async def get(self, blob_path: str) -> dict:
        # Check cache
        if blob_path in self._cache:
            cached_data, inserted_at = self._cache[blob_path]
            if not self._is_expired(inserted_at):
                return cached_data

        # Cache miss or expired — fetch from reader
        data = await self.reader.read(blob_path)

        # Store in cache
        self._cache[blob_path] = (data, time.monotonic())
        return data
