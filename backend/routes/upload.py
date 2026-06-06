"""
routes/upload.py
----------------
POST /upload-pdf

Validates the uploaded file, saves it, and runs the RAG ingestion
pipeline (extract -> chunk -> embed -> store).
"""

import os

from fastapi import APIRouter, File, HTTPException, UploadFile

from config import settings
from rag import pipeline
from schemas import UploadResponse

router = APIRouter()

# Reject files larger than this (10 MB) to avoid huge uploads
MAX_FILE_BYTES = 10 * 1024 * 1024


@router.post("/upload-pdf", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    # --- Validation 1: file type ---
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only .pdf files are allowed.")

    if file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a PDF.")

    # --- Read bytes and validate size ---
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(contents) > MAX_FILE_BYTES:
        raise HTTPException(status_code=400, detail="File too large (max 10 MB).")

    # --- Save the file to the uploads directory ---
    safe_name = os.path.basename(file.filename)  # strip any path components
    save_path = os.path.join(settings.UPLOAD_DIR, safe_name)
    with open(save_path, "wb") as f:
        f.write(contents)

    # --- Run the RAG ingestion pipeline ---
    try:
        meta = pipeline.process_pdf(save_path, safe_name)
    except ValueError as e:
        # Known, user-friendly errors (e.g. scanned PDF with no text)
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:  # noqa: BLE001 - convert unexpected errors to 500
        raise HTTPException(
            status_code=500, detail=f"Failed to process PDF: {e}"
        )

    return UploadResponse(
        **meta,
        message="PDF processed successfully. You can now ask questions.",
    )
