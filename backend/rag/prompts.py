"""
rag/prompts.py
--------------
All prompt templates live here so they are easy to read and tweak.
Each template is grounded: the model is instructed to use ONLY the
provided PDF context and not invent information.
"""

# ---- Question answering (strictly grounded) ----
QA_PROMPT = """You are a helpful study assistant. Answer the question using
ONLY the context below, which was extracted from the student's uploaded PDF.

Rules:
- If the answer is not contained in the context, reply exactly:
  "I couldn't find this in the uploaded document."
- Be clear and concise. Use simple language suitable for studying.
- When helpful, use short bullet points.

Context:
{context}

Question: {question}

Answer:"""


# ---- Summary ----
SUMMARY_PROMPT = """You are a study assistant. Based ONLY on the document
content below, produce a study summary in this exact structure using Markdown:

## Overall Summary
A clear 4-6 sentence overview of the document.

## Chapter / Section Summaries
For each major chapter or section you can identify, give a short heading and
2-3 sentence summary. If chapters are not clear, summarize by topic instead.

## Key Takeaways
- 5 to 8 bullet points capturing the most important ideas.

Document content:
{context}
"""


# ---- Notes / important points ----
NOTES_PROMPT = """You are a study assistant. From the document content below,
create study notes using Markdown in this exact structure:

## Bullet-Point Notes
Concise bullet notes covering the main content.

## Exam Revision Notes
The most exam-relevant facts, definitions, and formulas, as short bullets.

## Important Concepts
- A list of key concepts/terms, each with a one-line explanation.

Document content:
{context}
"""


# ---- Flashcards (returns JSON) ----
FLASHCARDS_PROMPT = """You are a study assistant. From the document content
below, create {count} simple question-and-answer flashcards for revision.

Return ONLY valid JSON (no markdown, no code fences) in this exact shape:
{{"flashcards": [{{"question": "...", "answer": "..."}}]}}

Keep questions short and answers 1-3 sentences. Base everything on the content.

Document content:
{context}
"""


# ---- Quiz (returns JSON) ----
QUIZ_PROMPT = """You are a study assistant. From the document content below,
create a quiz with {num_mcq} multiple-choice questions (4 options each) and
{num_short} short-answer questions.

Return ONLY valid JSON (no markdown, no code fences) in this exact shape:
{{
  "mcqs": [
    {{
      "question": "...",
      "options": ["A ...", "B ...", "C ...", "D ..."],
      "answer": "B ...",
      "explanation": "..."
    }}
  ],
  "short_answers": [
    {{"question": "...", "answer": "..."}}
  ]
}}

All questions must be answerable from the content below.

Document content:
{context}
"""
