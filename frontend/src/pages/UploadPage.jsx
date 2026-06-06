import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { uploadPdf } from "@/services/api";
import { useDocument } from "@/services/DocumentContext";
import { cn } from "@/lib/utils";

/*
  UploadPage
  ----------
  - Drag & drop or click to choose a PDF.
  - Client-side validation (type + size) before sending.
  - Shows an upload progress bar and a processing spinner.
  - On success, stores the document in context and offers next steps.
*/
const MAX_MB = 10;

export default function UploadPage() {
  const { setDoc } = useDocument();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | uploading | processing | done | error
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function validate(file) {
    if (!file) return "No file selected.";
    if (!file.name.toLowerCase().endsWith(".pdf")) return "Please choose a PDF file.";
    if (file.size > MAX_MB * 1024 * 1024) return `File must be under ${MAX_MB} MB.`;
    return null;
  }

  async function handleFile(file) {
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      setStatus("error");
      return;
    }
    setError("");
    setProgress(0);
    setStatus("uploading");

    try {
      const data = await uploadPdf(file, (pct) => {
        setProgress(pct);
        // Once bytes are fully sent, the server is still processing (embedding).
        if (pct >= 100) setStatus("processing");
      });
      setResult(data);
      setDoc(data); // share with the rest of the app
      setStatus("done");
    } catch (e) {
      setError(e.message || "Upload failed.");
      setStatus("error");
    }
  }

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const busy = status === "uploading" || status === "processing";

  return (
    <div className="mx-auto w-full max-w-2xl animate-fade-up">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Upload your study material</h1>
        <p className="mt-1 text-muted-foreground">
          Drop a PDF and StudyMate will read it so you can chat, summarize,
          and quiz yourself — all grounded in your document.
        </p>
      </header>

      {/* Dropzone */}
      <Card
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "border-2 border-dashed transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-border"
        )}
      >
        <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
            {busy ? (
              <Loader2 className="animate-spin text-primary" size={28} />
            ) : (
              <UploadCloud className="text-primary" size={28} />
            )}
          </div>

          {status === "idle" || status === "error" ? (
            <>
              <div>
                <p className="font-medium">Drag & drop your PDF here</p>
                <p className="text-sm text-muted-foreground">or click to browse · max {MAX_MB} MB</p>
              </div>
              <Button onClick={() => inputRef.current?.click()}>
                <FileText size={16} /> Choose PDF
              </Button>
            </>
          ) : status === "done" ? (
            <div className="flex flex-col items-center gap-1">
              <CheckCircle2 className="text-green-600" size={32} />
              <p className="font-medium">{result?.filename}</p>
              <p className="text-sm text-muted-foreground">
                {result?.num_pages} pages · {result?.num_chunks} chunks indexed
              </p>
            </div>
          ) : (
            <p className="font-medium">
              {status === "uploading" ? "Uploading…" : "Reading & indexing your PDF…"}
            </p>
          )}

          {/* Progress bar */}
          {busy && (
            <div className="w-full max-w-sm">
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-200"
                  style={{ width: `${status === "processing" ? 100 : progress}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {status === "processing" ? "Generating embeddings…" : `${progress}%`}
              </p>
            </div>
          )}

          {/* Error message */}
          {status === "error" && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </CardContent>
      </Card>

      {/* Next actions after success */}
      {status === "done" && (
        <div className="mt-6 flex flex-wrap gap-3 animate-fade-up">
          <Button onClick={() => navigate("/chat")}>Start asking questions</Button>
          <Button variant="outline" onClick={() => navigate("/study")}>
            Summary &amp; notes
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setStatus("idle");
              setResult(null);
            }}
          >
            Upload another
          </Button>
        </div>
      )}
    </div>
  );
}
