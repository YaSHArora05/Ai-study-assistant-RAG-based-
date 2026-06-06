"""
rag/pipeline.py
---------------
The heart of the RAG system. It ties everything together:

  process_pdf()      -> extract text, chunk it, embed it, store FAISS index
  answer_question()  -> retrieve relevant chunks + ask the LLM
  generate_summary() / generate_notes() / generate_flashcards() /
  generate_quiz()    -> study features built on the same content

A simple in-memory dictionary (DOC_STORE) tracks metadata for each
uploaded document. The FAISS index itself is also persisted to disk,
so it can be reloaded after a restart.
"""

import json
import os
import re
import uuid

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from config import settings
from rag import vectorstore as vs
from rag.llm import run_llm
from rag import prompts


# In-memory registry of uploaded documents.
# Key = doc_id, Value = dict with filename, chunks, full_text, etc.
DOC_STORE: dict[str, dict] = {}


# ---------------------------------------------------------------------------
# 1. PDF processing
# ---------------------------------------------------------------------------
def process_pdf(file_path: str, filename: str) -> dict:
    """
    Full ingestion pipeline for one PDF:
      1. Load and extract text with PyPDFLoader (one Document per page).
      2. Split text into overlapping chunks.
      3. Build a FAISS index from those chunks and save it to disk.
      4. Register the document in DOC_STORE.

    Returns a small metadata dict for the API response.
    """
    # Step 1 — load PDF pages
    loader = PyPDFLoader(file_path)
    pages = loader.load()
    if not pages:
        raise ValueError("Could not read any text from this PDF.")

    full_text = "\n\n".join(page.page_content for page in pages)
    if not full_text.strip():
        # Likely a scanned/image-only PDF with no selectable text
        raise ValueError(
            "No selectable text found. This may be a scanned PDF "
            "(OCR is not supported in this basic version)."
        )

    # Step 2 — split into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
    )
    chunks = splitter.split_text(full_text)

    # Step 3 — build + persist the FAISS vector store
    doc_id = uuid.uuid4().hex[:12]
    store = vs.build_vectorstore(chunks)
    vs.save_vectorstore(store, doc_id)

    # Step 4 — remember everything we'll need later
    DOC_STORE[doc_id] = {
        "doc_id": doc_id,
        "filename": filename,
        "num_pages": len(pages),
        "num_chunks": len(chunks),
        "chunks": chunks,
        "full_text": full_text,
    }

    return {
        "doc_id": doc_id,
        "filename": filename,
        "num_pages": len(pages),
        "num_chunks": len(chunks),
    }


def _get_doc(doc_id: str) -> dict:
    """Fetch a document from DOC_STORE or raise a clear error."""
    doc = DOC_STORE.get(doc_id)
    if doc is None:
        raise KeyError(
            "Document not found. Please upload the PDF again "
            "(documents are reset when the server restarts)."
        )
    return doc


def _context_for_overview(doc: dict, max_chars: int = 12000) -> str:
    """
    Build a context string for whole-document tasks (summary, notes, quiz).
    We cap the length so we don't exceed the LLM context window.
    """
    text = doc["full_text"]
    return text[:max_chars]


# ---------------------------------------------------------------------------
# 2. Question answering (retrieval + generation)
# ---------------------------------------------------------------------------
def answer_question(doc_id: str, question: str, k: int = 4) -> dict:
    """Retrieve relevant chunks and ask the LLM, grounded in those chunks."""
    _get_doc(doc_id)  # validates the doc exists

    # Load the persisted FAISS index for this document
    store = vs.load_vectorstore(doc_id)
    if store is None:
        raise KeyError("Vector index missing. Please re-upload the PDF.")

    # Retrieve the most relevant chunks
    relevant_chunks = vs.retrieve(store, question, k=k)
    context = "\n\n---\n\n".join(relevant_chunks)

    # Build the grounded prompt and call the LLM
    prompt = prompts.QA_PROMPT.format(context=context, question=question)
    answer = run_llm(prompt)

    return {"answer": answer, "sources": relevant_chunks}


# ---------------------------------------------------------------------------
# 3. Study features
# ---------------------------------------------------------------------------
def generate_summary(doc_id: str) -> dict:
    doc = _get_doc(doc_id)
    prompt = prompts.SUMMARY_PROMPT.format(context=_context_for_overview(doc))
    return {"summary": run_llm(prompt)}


def generate_notes(doc_id: str) -> dict:
    doc = _get_doc(doc_id)
    prompt = prompts.NOTES_PROMPT.format(context=_context_for_overview(doc))
    return {"notes": run_llm(prompt)}


def generate_flashcards(doc_id: str, count: int = 10) -> dict:
    doc = _get_doc(doc_id)
    prompt = prompts.FLASHCARDS_PROMPT.format(
        context=_context_for_overview(doc), count=count
    )
    raw = run_llm(prompt)
    return _safe_json(raw, fallback={"flashcards": []})


def generate_quiz(doc_id: str, num_mcq: int = 5, num_short: int = 3) -> dict:
    doc = _get_doc(doc_id)
    prompt = prompts.QUIZ_PROMPT.format(
        context=_context_for_overview(doc),
        num_mcq=num_mcq,
        num_short=num_short,
    )
    raw = run_llm(prompt)
    return _safe_json(raw, fallback={"mcqs": [], "short_answers": []})


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _safe_json(raw: str, fallback: dict) -> dict:
    """
    LLMs sometimes wrap JSON in ```json fences or add stray text.
    This strips fences and extracts the first {...} block, then parses it.
    Returns `fallback` if parsing fails so the API never crashes.
    """
    cleaned = raw.strip()
    # Remove markdown code fences if present
    cleaned = re.sub(r"^```(?:json)?", "", cleaned).strip()
    cleaned = re.sub(r"```$", "", cleaned).strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try to grab the outermost JSON object
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                pass
    return fallback
