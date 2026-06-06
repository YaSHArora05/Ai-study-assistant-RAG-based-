# 🎓 StudyMate — RAG-Based AI Study Assistant

Upload your PDF study material and **chat with it, summarize it, generate notes,
flashcards, and quizzes** — all answered *only* from your document using
**Retrieval-Augmented Generation (RAG)**.

A clean, beginner-to-intermediate full-stack project built with **FastAPI +
LangChain + FAISS + Sentence Transformers** on the backend and **React +
Tailwind + shadcn-style UI** on the frontend.

---

## ✨ Features

- **PDF upload** with drag & drop, validation, and a live progress bar.
- **RAG pipeline:** PDF → text → chunks → embeddings → FAISS → retrieval → LLM.
- **Question answering** grounded strictly in the uploaded PDF.
- **Summary** (overall + chapter/section + key takeaways).
- **Notes** (bullet notes, exam revision notes, important concepts).
- **Flashcards** (flip-card Q&A).
- **Quiz generator** (5 or 10 MCQs with instant feedback + short answers).
- **Modern UI:** sidebar nav, chat bubbles, loading animations, dark/light mode,
  fully responsive / mobile-friendly.

---

## 🧱 Architecture

```
        ┌──────────────┐   upload    ┌─────────────────────────────┐
        │   React UI   │ ──────────► │  FastAPI  /upload-pdf        │
        │ (Vite +      │             │   PyPDFLoader → split →      │
        │  Tailwind)   │             │   MiniLM embeddings → FAISS  │
        │              │   ask/      └─────────────────────────────┘
        │              │   summary/                │
        │              │   notes/    ┌─────────────▼───────────────┐
        │              │ ──────────► │  Retrieve top-k chunks       │
        │              │   quiz...   │  + grounded prompt → LLM     │
        │              │ ◄────────── │  (OpenAI or Gemini)          │
        └──────────────┘   answer    └─────────────────────────────┘
```

### Tech stack
| Layer        | Tools |
|--------------|-------|
| Frontend     | React.js, Vite, Tailwind CSS, shadcn-style components, lucide-react |
| Backend      | Python, FastAPI, Uvicorn |
| RAG          | LangChain, FAISS, Sentence Transformers (`all-MiniLM-L6-v2`) |
| LLM          | OpenAI `gpt-4o-mini` **or** Google Gemini `gemini-1.5-flash` |
| PDF parsing  | PyPDFLoader (`pypdf`) |
| Chunking     | RecursiveCharacterTextSplitter |

---

## 📁 Folder structure

```
study-assistant/
├── backend/
│   ├── routes/            # API endpoints (upload, ask, study)
│   │   ├── upload.py
│   │   ├── ask.py
│   │   └── study.py
│   ├── rag/               # RAG building blocks
│   │   ├── embeddings.py  # all-MiniLM-L6-v2 loader
│   │   ├── llm.py         # OpenAI/Gemini factory
│   │   ├── prompts.py     # all prompt templates
│   │   ├── vectorstore.py # FAISS build/save/load/retrieve
│   │   └── pipeline.py    # orchestration (process_pdf, answer, etc.)
│   ├── uploads/           # saved PDFs (created at runtime)
│   ├── vectorstore/       # saved FAISS indexes (created at runtime)
│   ├── config.py          # env-based settings
│   ├── schemas.py         # Pydantic request/response models
│   ├── main.py            # FastAPI app entrypoint
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Sidebar, ChatBubble, Flashcard, QuizView, ui/
│   │   ├── pages/         # UploadPage, ChatPage, StudyPage
│   │   ├── services/      # api.js, DocumentContext.jsx
│   │   ├── lib/utils.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── .env.example
│
└── README.md
```

---

## 🚀 Getting started

You need **Python 3.10+** and **Node.js 18+**.

### 1) Backend

```bash
cd backend

# Create & activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies (first run downloads the MiniLM model, ~80 MB)
pip install -r requirements.txt

# Configure environment
cp .env.example .env
#   then edit .env and set your API key:
#   - For Gemini (free tier): LLM_PROVIDER=gemini  +  GOOGLE_API_KEY=...
#     Get a key at https://aistudio.google.com/app/apikey
#   - For OpenAI:             LLM_PROVIDER=openai  +  OPENAI_API_KEY=...

# Run the API
uvicorn main:app --reload
```

Backend runs at **http://localhost:8000** — interactive docs at
**http://localhost:8000/docs**.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**. Open it in your browser.

> The frontend talks to `http://localhost:8000` by default. To change it,
> create `frontend/.env` with `VITE_API_URL=http://your-host:port`.

---

## 🔌 API endpoints

| Method | Endpoint        | Purpose |
|--------|-----------------|---------|
| POST   | `/upload-pdf`   | Upload & index a PDF → returns `doc_id` |
| POST   | `/ask`          | `{ doc_id, question }` → grounded answer |
| GET    | `/summary`      | `?doc_id=` → overall + section summaries |
| GET    | `/notes`        | `?doc_id=` → bullet/exam notes + concepts |
| GET    | `/flashcards`   | `?doc_id=&count=` → Q&A flashcards (JSON) |
| GET    | `/quiz`         | `?doc_id=&num_mcq=&num_short=` → quiz (JSON) |

---

## 🧠 How the RAG flow works

1. **Upload** — `POST /upload-pdf` saves the file and runs `process_pdf()`.
2. **Extract** — `PyPDFLoader` pulls text from every page.
3. **Chunk** — `RecursiveCharacterTextSplitter` (1000 chars, 150 overlap).
4. **Embed** — each chunk → vector via `all-MiniLM-L6-v2` (local, free).
5. **Store** — vectors go into a **FAISS** index, persisted to `vectorstore/`.
6. **Ask** — `POST /ask` embeds the question and runs a similarity search.
7. **Retrieve** — top-k most relevant chunks are pulled from FAISS.
8. **Generate** — chunks + question go into a grounded prompt → LLM.
9. **Answer** — the LLM responds using only the retrieved context.

If the answer isn't in the document, the assistant replies:
*"I couldn't find this in the uploaded document."*

---

## ⚠️ Notes & limitations

- Documents are tracked **in memory** (`DOC_STORE`), so re-upload after a
  backend restart. (The FAISS index itself is saved to disk.)
- **Scanned/image-only PDFs** have no selectable text — OCR is out of scope
  for this basic version.
- Keep PDFs under **10 MB** (configurable in `routes/upload.py`).

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---------|-----|
| `OPENAI_API_KEY/GOOGLE_API_KEY is not set` | Add the key to `backend/.env`. |
| CORS errors in the browser | Add your frontend URL to `FRONTEND_ORIGINS` in `.env`. |
| First request is slow | The embedding model loads/downloads once, then caches. |
| "Document not found" | The backend restarted — re-upload the PDF. |

---

Built as a college-level AI/ML mini project demonstrating RAG concepts. 🎓
