from __future__ import annotations
import json

from core.exceptions import BlobConnectionError, ReportNotFoundError


class BlobReader:
    """Reads JSON report files from Azure Blob Storage.
    
    IMPORTANT: Never log or expose the connection string.
    """

    def __init__(self, connection_string: str, container: str) -> None:
        try:
            from azure.storage.blob import BlobServiceClient
            self._client = BlobServiceClient.from_connection_string(connection_string)
            self._container = container
        except Exception as e:
            # Do NOT include connection_string in the error message
            raise BlobConnectionError(
                f"Failed to initialize Azure Blob Storage client: {type(e).__name__}"
            ) from e

    async def read(self, blob_path: str) -> dict:
        try:
            from azure.core.exceptions import ResourceNotFoundError
            blob_client = self._client.get_blob_client(
                container=self._container, blob=blob_path
            )
            data = blob_client.download_blob().readall()
            return json.loads(data.decode("utf-8"))
        except Exception as e:
            # Check for ResourceNotFoundError by name to avoid import issues
            if type(e).__name__ == "ResourceNotFoundError":
                raise ReportNotFoundError(blob_path=blob_path) from e
            # Do NOT include connection string in error message
            raise BlobConnectionError(
                f"Failed to read blob '{blob_path}': {type(e).__name__}"
            ) from e
