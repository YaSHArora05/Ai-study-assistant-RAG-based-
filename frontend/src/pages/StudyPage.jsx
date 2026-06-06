import { useEffect, useState } from "react";
import { Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MarkdownView from "@/components/MarkdownView";
import Flashcard from "@/components/Flashcard";
import QuizView from "@/components/QuizView";
import EmptyState from "@/components/EmptyState";
import { useDocument } from "@/services/DocumentContext";
import { getSummary, getNotes, getFlashcards, getQuiz } from "@/services/api";

/*
  Simple module-level cache so switching tabs doesn't re-trigger expensive
  LLM calls. Keyed by `${docId}:${name}`. Cleared implicitly when a new
  doc is uploaded (new docId -> new keys).
*/
const cache = new Map();

/*
  StudyPage
  ---------
  Tabs for Summary, Notes, Flashcards, and Quiz. Each tab generates its
  content lazily the first time it's opened, caches it, and offers a
  "Regenerate" button to force a fresh result.
*/
export default function StudyPage() {
  const { doc } = useDocument();
  const [tab, setTab] = useState("summary");

  if (!doc) {
    return (
      <EmptyState
        title="No document yet"
        description="Upload a PDF to generate summaries, notes, flashcards, and quizzes."
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Summary &amp; Notes</h1>
        <p className="text-sm text-muted-foreground">
          Auto-generated study aids from “{doc.filename}”.
        </p>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <LazyPanel cacheKey={`${doc.doc_id}:summary`} fetcher={() => getSummary(doc.doc_id)}>
            {(data) => <MarkdownView>{data.summary}</MarkdownView>}
          </LazyPanel>
        </TabsContent>

        <TabsContent value="notes">
          <LazyPanel cacheKey={`${doc.doc_id}:notes`} fetcher={() => getNotes(doc.doc_id)}>
            {(data) => <MarkdownView>{data.notes}</MarkdownView>}
          </LazyPanel>
        </TabsContent>

        <TabsContent value="flashcards">
          <LazyPanel
            cacheKey={`${doc.doc_id}:flashcards`}
            fetcher={() => getFlashcards(doc.doc_id, 10)}
          >
            {(data) =>
              data.flashcards?.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.flashcards.map((c, i) => (
                    <Flashcard key={i} index={i} question={c.question} answer={c.answer} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No flashcards generated.</p>
              )
            }
          </LazyPanel>
        </TabsContent>

        <TabsContent value="quiz">
          <QuizPanel docId={doc.doc_id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/*
  LazyPanel: fetches once on mount (via useEffect), caches by cacheKey,
  shows spinner / error / content, and supports regeneration.
*/
function LazyPanel({ cacheKey, fetcher, children }) {
  const cached = cache.get(cacheKey);
  const [status, setStatus] = useState(cached ? "done" : "loading");
  const [data, setData] = useState(cached || null);
  const [error, setError] = useState("");

  async function load(force = false) {
    if (!force && cache.has(cacheKey)) {
      setData(cache.get(cacheKey));
      setStatus("done");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      const result = await fetcher();
      cache.set(cacheKey, result);
      setData(result);
      setStatus("done");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }

  // Load on mount (and when the cacheKey changes, e.g. new document).
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  if (status === "loading") return <Spinner />;

  if (status === "error") {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <AlertCircle className="text-destructive" />
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => load(true)}>
            <RefreshCw size={15} /> Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <Card>
        <CardContent className="pt-5">{children(data)}</CardContent>
      </Card>
      <Button variant="ghost" size="sm" onClick={() => load(true)}>
        <RefreshCw size={14} /> Regenerate
      </Button>
    </div>
  );
}

// Quiz panel lets the user pick how many MCQs before generating.
function QuizPanel({ docId }) {
  const [count, setCount] = useState(null);
  const [status, setStatus] = useState("idle");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function load(n) {
    setCount(n);
    setStatus("loading");
    setError("");
    try {
      const result = await getQuiz(docId, n, 3);
      setData(result);
      setStatus("done");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Questions:</span>
        {[5, 10].map((n) => (
          <Button
            key={n}
            size="sm"
            variant={count === n ? "default" : "outline"}
            onClick={() => load(n)}
          >
            {n} MCQs
          </Button>
        ))}
      </div>

      {status === "idle" && (
        <p className="text-sm text-muted-foreground">Choose how many questions to generate.</p>
      )}
      {status === "loading" && <Spinner />}
      {status === "error" && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <AlertCircle className="text-destructive" />
            <p className="text-sm text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      )}
      {status === "done" && (
        <div className="animate-fade-up">
          <QuizView quiz={data} />
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
      <Loader2 className="animate-spin" size={20} />
      <span className="text-sm">Generating…</span>
    </div>
  );
}
