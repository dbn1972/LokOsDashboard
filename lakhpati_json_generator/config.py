"""Configuration for the Lakhpati Synapse JSON Generator.

All settings are read from environment variables (or a .env file).
Sensitive values (passwords, connection strings) use pydantic SecretStr
so they never appear in repr() or log output.
"""
from __future__ import annotations

from typing import Optional
from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Application
    app_env: str = "prod"

    # Financial year / quarter defaults
    default_financial_year: str = "2025-2026"
    default_quarter: str = "Q4"

    # Synapse connection — password is SecretStr so it never leaks into logs
    synapse_server: str = ""
    synapse_database: str = ""
    synapse_username: str = ""
    synapse_password: SecretStr = SecretStr("")
    synapse_driver: str = "ODBC Driver 18 for SQL Server"

    # Azure Blob Storage — connection string is SecretStr
    azure_storage_connection_string: SecretStr = SecretStr("")
    azure_storage_container: str = "lokos"
    blob_base_prefix: str = "prod/lakhpati_dashboard"

    # Output
    local_output_dir: str = "output"
    write_to_blob: bool = True
    write_to_local: bool = False

    # Logging
    log_level: str = "INFO"

    # Script metadata
    script_version: str = "1.0.0"
    schema_version: str = "1.0"

    # Dummy mode (overridden by CLI --dummy flag)
    dummy_mode: bool = False

    @model_validator(mode="after")
    def validate_blob_config(self) -> "Settings":
        if self.write_to_blob and not self.azure_storage_connection_string.get_secret_value():
            raise ValueError(
                "AZURE_STORAGE_CONNECTION_STRING is required when WRITE_TO_BLOB=true. "
                "Set it in your environment or .env file, or pass --write-blob false."
            )
        return self
