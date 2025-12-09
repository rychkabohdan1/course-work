import os
import secrets
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(CURRENT_DIR))
ENV_PATH = os.path.join(PROJECT_ROOT, ".env")


class Settings(BaseSettings):
    PROJECT_NAME: str = "FinSense API"
    API_V1_PREFIX: str = "/api/v1"
    LOG_LEVEL: str = "INFO"
    POSTGRES_USER: str = "finsense-db-dev"
    POSTGRES_PASSWORD: str = "finsense-db-dev"
    POSTGRES_DB: str = "finsense-db-dev"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432
    JWT_SECRET_KEY: str = secrets.token_urlsafe(32)
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 90
    JWT_ALGORITHM: str = "HS256"
    CORS_ORIGINS: List[str] = ["*"]
    model_config = SettingsConfigDict(env_file=ENV_PATH, env_file_encoding="utf-8", case_sensitive=True, extra="ignore")

    @property
    def DATABASE_URL(self) -> str:
        return (
            f"postgresql+asyncpg://{self.POSTGRES_USER}:"
            f"{self.POSTGRES_PASSWORD}@{self.POSTGRES_HOST}:"
            f"{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )


settings = Settings()
