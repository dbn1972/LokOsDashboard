from __future__ import annotations
from typing import List, Optional


class LakhpatiAPIError(Exception):
    """Base exception for all Lakhpati API errors."""
    pass


class ReportNotFoundError(LakhpatiAPIError):
    """Raised when a report JSON file is not found in Blob Storage or local dummy dir."""

    def __init__(self, blob_path: str, attempted_paths: Optional[List[str]] = None):
        self.blob_path = blob_path
        self.attempted_paths = attempted_paths or []
        super().__init__(f"Report not found: {blob_path}")


class BlobConnectionError(LakhpatiAPIError):
    """Raised when Azure Blob Storage connection fails.
    
    IMPORTANT: Never include the connection string value in the message.
    """

    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


class InvalidLevelError(LakhpatiAPIError):
    """Raised when an invalid geographic level is provided."""

    def __init__(self, level: str, valid_levels: list[str]):
        self.level = level
        self.valid_levels = valid_levels
        super().__init__(
            f"Invalid level '{level}'. Valid levels: {', '.join(valid_levels)}"
        )


class MissingParameterError(LakhpatiAPIError):
    """Raised when a required geographic parameter is missing for the requested level."""

    def __init__(self, param_name: str, level: str):
        self.param_name = param_name
        self.level = level
        super().__init__(
            f"Parameter '{param_name}' is required for level '{level}'"
        )


class InvalidPageError(LakhpatiAPIError):
    """Raised when the requested page number exceeds total pages."""

    def __init__(self, page: int, total_pages: int):
        self.page = page
        self.total_pages = total_pages
        super().__init__(
            f"Page {page} exceeds total pages {total_pages}"
        )
