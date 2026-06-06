"""
rag/embeddings.py
-----------------
Loads the sentence-transformers embedding model (all-MiniLM-L6-v2).

The model runs locally on the CPU, so it needs NO API key and is free.
We load it lazily (only the first time it's requested) and cache it,
because loading the model takes a few seconds.
"""

from functools import lru_cache

from langchain_huggingface import HuggingFaceEmbeddings

from config import settings


@lru_cache(maxsize=1)
def get_embeddings() -> HuggingFaceEmbeddings:
    """
    Return a cached HuggingFaceEmbeddings instance.

    lru_cache ensures the heavy model is only loaded once per process.
    """
    return HuggingFaceEmbeddings(
        model_name=settings.EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )
