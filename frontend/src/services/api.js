/*
  services/api.js
  ---------------
  Single place that talks to the FastAPI backend. Using one module keeps
  network code out of the components and makes the API easy to change.
*/

// Base URL of the backend. Override with VITE_API_URL in a .env file if needed.
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Shared helper that throws a readable error for non-2xx responses.
async function handle(res) {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.detail) detail = data.detail;
    } catch {
      /* response had no JSON body */
    }
    throw new Error(detail);
  }
  return res.json();
}

/** Upload a PDF. `onProgress(percent)` is called during upload. */
export function uploadPdf(file, onProgress) {
  // We use XMLHttpRequest (not fetch) because it exposes upload progress events.
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/upload-pdf`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error(data.detail || "Upload failed"));
      } catch {
        reject(new Error("Unexpected server response"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(form);
  });
}

/** Ask a question about a document. */
export async function askQuestion(docId, question) {
  const res = await fetch(`${API_BASE}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ doc_id: docId, question }),
  });
  return handle(res);
}

export async function getSummary(docId) {
  return handle(await fetch(`${API_BASE}/summary?doc_id=${docId}`));
}

export async function getNotes(docId) {
  return handle(await fetch(`${API_BASE}/notes?doc_id=${docId}`));
}

export async function getFlashcards(docId, count = 10) {
  return handle(
    await fetch(`${API_BASE}/flashcards?doc_id=${docId}&count=${count}`)
  );
}

export async function getQuiz(docId, numMcq = 5, numShort = 3) {
  return handle(
    await fetch(
      `${API_BASE}/quiz?doc_id=${docId}&num_mcq=${numMcq}&num_short=${numShort}`
    )
  );
}
