"""
rag/llm.py
----------
Creates the chat LLM. Supports two beginner-friendly providers:

  - OpenAI  (gpt-4o-mini)   -> set LLM_PROVIDER=openai
  - Gemini  (gemini-1.5-flash) -> set LLM_PROVIDER=gemini  (has a free tier)

Switching providers only requires changing the .env file.
"""

from functools import lru_cache

from config import settings


@lru_cache(maxsize=1)
def get_llm():
    """
    Return a LangChain chat model based on the configured provider.

    Raises a clear error if the matching API key is missing, so the
    user immediately knows what to fix.
    """
    provider = settings.LLM_PROVIDER

    if provider == "openai":
        from langchain_openai import ChatOpenAI

        if not settings.OPENAI_API_KEY:
            raise RuntimeError(
                "LLM_PROVIDER=openai but OPENAI_API_KEY is not set in .env"
            )
        return ChatOpenAI(
            model=settings.OPENAI_MODEL,
            api_key=settings.OPENAI_API_KEY,
            temperature=0.2,  # low temperature -> factual, grounded answers
        )

    elif provider == "gemini":
        from langchain_google_genai import ChatGoogleGenerativeAI

        if not settings.GOOGLE_API_KEY:
            raise RuntimeError(
                "LLM_PROVIDER=gemini but GOOGLE_API_KEY is not set in .env"
            )
        return ChatGoogleGenerativeAI(
            model=settings.GEMINI_MODEL,
            google_api_key=settings.GOOGLE_API_KEY,
            temperature=0.2,
        )

    raise RuntimeError(
        f"Unknown LLM_PROVIDER '{provider}'. Use 'openai' or 'gemini'."
    )


def run_llm(prompt: str) -> str:
    """
    Helper: send a single text prompt to the LLM and return the text answer.
    Keeps the rest of the code clean (no need to handle message objects).
    """
    llm = get_llm()
    response = llm.invoke(prompt)
    # LangChain chat models return a message object with a `.content` field
    return getattr(response, "content", str(response)).strip()
