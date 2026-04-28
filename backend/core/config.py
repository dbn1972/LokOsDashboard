from __future__ import annotations
from typing import Literal, Optional, List
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # Application
    APP_ENV: str = "dev"

    # Data mode: dummy reads local JSON, azure_blob reads from Azure Blob Storage
    DATA_MODE: Literal["dummy", "azure_blob"] = "dummy"

    # Azure Blob Storage (required when DATA_MODE=azure_blob)
    AZURE_STORAGE_CONNECTION_STRING: Optional[str] = None
    AZURE_STORAGE_CONTAINER: str = "lokos"

    # Blob path config
    BLOB_BASE_PREFIX: str = "prod/lakhpati_dashboard"

    # Feature flags
    ENABLE_RAW_REPORT_ENDPOINT: bool = False

    # Security
    JWT_SECRET_KEY: str = "lakhpati-dev-secret-change-in-production"
    JWT_EXPIRE_HOURS: int = 8

    # Cache
    CACHE_TTL_SECONDS: int = 300

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    @model_validator(mode="after")
    def validate_azure_config(self) -> "Settings":
        if self.DATA_MODE == "azure_blob" and not self.AZURE_STORAGE_CONNECTION_STRING:
            raise ValueError(
                "AZURE_STORAGE_CONNECTION_STRING is required when DATA_MODE=azure_blob"
            )
        if self.APP_ENV == "prod" and self.JWT_SECRET_KEY == "lakhpati-dev-secret-change-in-production":
            raise ValueError(
                "JWT_SECRET_KEY must be set to a strong random value in production. "
                "Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\""
            )
        return self

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
