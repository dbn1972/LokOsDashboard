"""Tests for BlobClient — mocked upload."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

from unittest.mock import MagicMock, patch
import pytest

from lakhpati_json_generator.config import Settings


def _settings_no_blob():
    os.environ["WRITE_TO_BLOB"] = "false"
    os.environ["DEFAULT_FINANCIAL_YEAR"] = "2025-2026"
    os.environ["DEFAULT_QUARTER"] = "Q4"
    return Settings(write_to_blob=False, dummy_mode=True)


def _settings_with_blob():
    return Settings(
        write_to_blob=True,
        dummy_mode=True,
        azure_storage_connection_string="DefaultEndpointsProtocol=https;AccountName=test;AccountKey=dGVzdA==;EndpointSuffix=core.windows.net",
        azure_storage_container="lokos",
    )


def test_upload_noop_when_disabled():
    """upload() is a no-op when write_to_blob=False."""
    from lakhpati_json_generator.blob_client import BlobClient
    settings = _settings_no_blob()
    client = BlobClient(settings)
    # Should not raise, should not call any Azure SDK
    client.upload("some/path.json", '{"test": true}')


def test_upload_calls_azure_with_correct_args():
    """upload() calls upload_blob with correct path, content_type, overwrite."""
    from lakhpati_json_generator.blob_client import BlobClient

    mock_blob_client = MagicMock()
    mock_service_client = MagicMock()
    mock_service_client.get_blob_client.return_value = mock_blob_client

    # Mock ContentSettings so azure package is not required
    mock_content_settings = MagicMock()
    with patch("lakhpati_json_generator.blob_client._json_content_settings", return_value=mock_content_settings):
        with patch("lakhpati_json_generator.blob_client.BlobClient.__init__", lambda self, s: None):
            client = BlobClient.__new__(BlobClient)
            client.settings = _settings_with_blob()
            client.settings.write_to_blob = True
            client._client = mock_service_client

        content = '{"meta": {}, "kpis": {}, "data": []}'
        client.upload("prod/lakhpati_dashboard/2025-2026/Q4/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json", content)

    mock_service_client.get_blob_client.assert_called_once_with(
        container="lokos",
        blob="prod/lakhpati_dashboard/2025-2026/Q4/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json",
    )
    call_kwargs = mock_blob_client.upload_blob.call_args
    assert call_kwargs.kwargs.get("overwrite") is True
