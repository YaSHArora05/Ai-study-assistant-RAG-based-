"""
schemas.py
----------
Pydantic models that define the shape of request and response bodies.
FastAPI uses these for automatic validation and documentation (/docs).
"""

from pydantic import BaseModel, Field


class AskRequest(BaseModel):
    doc_id: str = Field(..., description="ID returned by /upload-pdf")
    question: str = Field(..., min_length=1, description="User's question")


class AskResponse(BaseModel):
    answer: str
    sources: list[str]


class UploadResponse(BaseModel):
    doc_id: str
    filename: str
    num_pages: int
    num_chunks: int
    message: str
