"""BlobClient — uploads JSON files to Azure Blob Storage with retry logic.

IMPORTANT: Never log AZURE_STORAGE_CONNECTION_STRING.
"""
from __future__ import annotations

from tenacity import retry, stop_after_attempt, wait_exponential

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.logger import get_logger

log = get_logger(__name__)


class BlobClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._client = None

        if settings.write_to_blob:
            try:
                from azure.storage.blob import BlobServiceClient
                self._client = BlobServiceClient.from_connection_string(
                    settings.azure_storage_connection_string.get_secret_value()
                )
            except Exception as exc:
                # Never log the connection string
                log.error("Failed to initialise BlobServiceClient: %s", type(exc).__name__)
                raise

    def is_enabled(self) -> bool:
        return self.settings.write_to_blob

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=4),
        reraise=True,
    )
    def upload(self, blob_path: str, content: str) -> None:
        """Upload a UTF-8 JSON string to Blob Storage.

        No-op when write_to_blob=False.
        Retries up to 3 times with exponential backoff (1s, 2s, 4s).
        """
        if not self.is_enabled():
            return

        blob_client = self._client.get_blob_client(
            container=self.settings.azure_storage_container,
            blob=blob_path,
        )
        blob_client.upload_blob(
            content.encode("utf-8"),
            overwrite=True,
            content_settings=_json_content_settings(),
        )
        log.info("Uploaded: %s", blob_path)


def _json_content_settings():
    from azure.storage.blob import ContentSettings
    return ContentSettings(content_type="application/json")
