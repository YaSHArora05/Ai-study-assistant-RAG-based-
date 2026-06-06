"""
config.py
---------
Central place that loads all configuration from environment variables.
Using one module keeps configuration consistent across the whole app
and makes it easy for beginners to see every setting in one spot.
"""

import os
from dotenv import load_dotenv

# Load variables from a local .env file (if present) into os.environ
load_dotenv()


class Settings:
    """Simple settings holder. Read once at import time."""

    # LLM selection
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "gemini").lower()

    # OpenAI
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    # Gemini
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

    # Embeddings (local, free)
    EMBEDDING_MODEL: str = os.getenv(
        "EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2"
    )

    # Storage directories (relative to backend/)
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "uploads")
    VECTORSTORE_DIR: str = os.getenv("VECTORSTORE_DIR", "vectorstore")

    # CORS
    FRONTEND_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "FRONTEND_ORIGINS", "http://localhost:5173"
        ).split(",")
        if origin.strip()
    ]

    # Chunking parameters used by the text splitter
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 150


settings = Settings()

# Make sure the storage folders exist on startup
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.VECTORSTORE_DIR, exist_ok=True)
