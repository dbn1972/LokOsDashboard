from __future__ import annotations
import json
from pathlib import Path

from core.exceptions import ReportNotFoundError


class DummyReader:
    """Reads JSON report files from the local dummy data directory.
    
    No network access or Azure credentials required.
    Falls back to filename-only lookup if exact path not found.
    """

    def __init__(self, dummy_dir: Path, base_prefix: str) -> None:
        self.dummy_dir = dummy_dir
        self.base_prefix = base_prefix.rstrip("/")

    async def read(self, blob_path: str) -> dict:
        # Step 1: strip base_prefix to get relative path
        relative = blob_path
        if relative.startswith(self.base_prefix + "/"):
            relative = relative[len(self.base_prefix) + 1:]

        # Step 2: try exact mapped path
        exact_path = self.dummy_dir / relative
        if exact_path.exists():
            return json.loads(exact_path.read_text(encoding="utf-8"))

        # Step 3: fallback to filename-only in dummy root
        filename = Path(blob_path).name
        fallback_path = self.dummy_dir / filename
        if fallback_path.exists():
            return json.loads(fallback_path.read_text(encoding="utf-8"))

        # Step 4: also try members/ subdirectory for member detail files
        if "members/" in blob_path:
            member_file = self.dummy_dir / "members" / filename
            if member_file.exists():
                return json.loads(member_file.read_text(encoding="utf-8"))

        raise ReportNotFoundError(
            blob_path=blob_path,
            attempted_paths=[str(exact_path), str(fallback_path)],
        )
