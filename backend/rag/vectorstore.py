"""
rag/vectorstore.py
------------------
Thin wrapper around the FAISS vector database from LangChain.

Responsibilities:
  - Build a FAISS index from text chunks.
  - Save the index to disk so it survives server restarts.
  - Load an index back from disk.
  - Run similarity search to retrieve relevant chunks.
"""

import os

from langchain_community.vectorstores import FAISS

from config import settings
from rag.embeddings import get_embeddings


def build_vectorstore(chunks: list[str]) -> FAISS:
    """Create a new FAISS index from a list of text chunks."""
    embeddings = get_embeddings()
    return FAISS.from_texts(chunks, embedding=embeddings)


def save_vectorstore(store: FAISS, doc_id: str) -> str:
    """Persist a FAISS index to disk under vectorstore/<doc_id>/."""
    path = os.path.join(settings.VECTORSTORE_DIR, doc_id)
    store.save_local(path)
    return path


def load_vectorstore(doc_id: str) -> FAISS | None:
    """
    Load a previously saved FAISS index. Returns None if it doesn't exist.

    allow_dangerous_deserialization is required by FAISS to load a pickle;
    safe here because we only ever load indexes that this app created.
    """
    path = os.path.join(settings.VECTORSTORE_DIR, doc_id)
    if not os.path.isdir(path):
        return None
    embeddings = get_embeddings()
    return FAISS.load_local(
        path, embeddings, allow_dangerous_deserialization=True
    )


def retrieve(store: FAISS, question: str, k: int = 4) -> list[str]:
    """Return the text of the top-k most relevant chunks for a question."""
    docs = store.similarity_search(question, k=k)
    return [d.page_content for d in docs]
