from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    app_env: str = "development"
    database_url: str = "sqlite:///./civicsaathi.db"
    jwt_secret: str = "civicsaathi-local-signing-key-change-in-production"
    cors_origins: str = "http://localhost:5173"
    ai_provider: str = "local"
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-3.5-flash"
    max_upload_mb: int = 10
    officer_email: str = "officer@civicsaathi.gov.in"
    officer_password: str = "CivicSaathi@2026"
    citizen_email: str = "citizen@civicsaathi.in"

    @property
    def cors_list(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
