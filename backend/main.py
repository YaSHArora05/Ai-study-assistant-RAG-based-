"""
main.py
-------
FastAPI application entrypoint.

Run with:
    uvicorn main:app --reload

Interactive API docs are available at http://localhost:8000/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routes import ask, study, upload

app = FastAPI(
    title="AI Study Assistant API",
    description="A simple RAG backend: upload PDFs and study from them.",
    version="1.0.0",
)

# --- CORS so the React frontend (different port) can call this API ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Register all route modules ---
app.include_router(upload.router, tags=["upload"])
app.include_router(ask.router, tags=["ask"])
app.include_router(study.router, tags=["study"])


@app.get("/")
def health():
    """Simple health-check endpoint."""
    return {"status": "ok", "provider": settings.LLM_PROVIDER}
