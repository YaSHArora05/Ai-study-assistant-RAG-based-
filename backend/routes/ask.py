"""
routes/ask.py
-------------
POST /ask

Answers a question about a previously uploaded PDF using the RAG pipeline.
"""

from fastapi import APIRouter, HTTPException

from rag import pipeline
from schemas import AskRequest, AskResponse

router = APIRouter()


@router.post("/ask", response_model=AskResponse)
async def ask(body: AskRequest):
    try:
        result = pipeline.answer_question(body.doc_id, body.question)
    except KeyError as e:
        # Document/index not found
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        # LLM/config problems (e.g. missing API key)
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Failed to answer: {e}")

    return AskResponse(**result)
