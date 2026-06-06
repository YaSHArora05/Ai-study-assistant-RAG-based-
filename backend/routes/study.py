"""
routes/study.py
---------------
Study-feature endpoints, all keyed by a document id (?doc_id=...):

  GET /summary?doc_id=...
  GET /notes?doc_id=...
  GET /flashcards?doc_id=...&count=10
  GET /quiz?doc_id=...&num_mcq=5&num_short=3
"""

from fastapi import APIRouter, HTTPException, Query

from rag import pipeline

router = APIRouter()


def _run(func, *args):
    """Shared error handling for all study endpoints."""
    try:
        return func(*args)
    except KeyError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Generation failed: {e}")


@router.get("/summary")
async def get_summary(doc_id: str = Query(...)):
    return _run(pipeline.generate_summary, doc_id)


@router.get("/notes")
async def get_notes(doc_id: str = Query(...)):
    return _run(pipeline.generate_notes, doc_id)


@router.get("/flashcards")
async def get_flashcards(
    doc_id: str = Query(...),
    count: int = Query(10, ge=1, le=30),
):
    return _run(pipeline.generate_flashcards, doc_id, count)


@router.get("/quiz")
async def get_quiz(
    doc_id: str = Query(...),
    num_mcq: int = Query(5, ge=0, le=20),
    num_short: int = Query(3, ge=0, le=10),
):
    return _run(pipeline.generate_quiz, doc_id, num_mcq, num_short)
