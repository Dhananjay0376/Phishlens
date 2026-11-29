"""
PhishLens Backend — Application Configuration
Manages environment variables, security settings, and detection thresholds.
"""

from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "PhishLens Threat Intelligence Engine"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = False

    # Detection Thresholds (Defined in docs/api_contract.md)
    PHISHING_THRESHOLD: float = 0.70
    SUSPICIOUS_THRESHOLD: float = 0.40

    # Weights for Multimodal Fusion
    WEIGHT_VISION: float = 0.50
    WEIGHT_NLP: float = 0.50

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./phishlens.db"

    # CORS
    CORS_ORIGINS: List[str] = [
        "*",
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "https://frontend-ecru-five-63.vercel.app",
    ]

    # Caching
    CACHE_TTL_SECONDS: int = 3600
    CACHE_MAX_SIZE: int = 1000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()
