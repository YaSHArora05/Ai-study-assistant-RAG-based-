import { useEffect, useRef, useState } from "react";
import { SendHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ChatBubble from "@/components/ChatBubble";
import TypingLoader from "@/components/TypingLoader";
import EmptyState from "@/components/EmptyState";
import { askQuestion } from "@/services/api";
import { useDocument } from "@/services/DocumentContext";

// A few example prompts shown to new users.
const SUGGESTIONS = [
  "Give me a quick overview of this document.",
  "Explain the most important concept simply.",
  "What should I focus on for an exam?",
];

/*
  ChatPage
  --------
  Conversational Q&A grounded in the uploaded PDF. Messages live in local
  state (kept simple for a beginner project). Shows a typing animation
  while waiting and surfaces errors as an assistant message.
*/
export default function ChatPage() {
  const { doc } = useDocument();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll to the latest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  if (!doc) {
    return (
      <EmptyState
        title="No document yet"
        description="Upload a PDF first, then come back here to ask questions about it."
      />
    );
  }

  async function send(question) {
    const q = (question ?? input).trim();
    if (!q || loading) return;

    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");
    setLoading(true);

    try {
      const { answer } = await askQuestion(doc.doc_id, q);
      setMessages((m) => [...m, { role: "assistant", content: answer }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `⚠️ ${e.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <header className="mb-4 shrink-0">
        <h1 className="text-2xl font-bold">Chat with your PDF</h1>
        <p className="text-sm text-muted-foreground">Answers come only from “{doc.filename}”.</p>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="animate-fade-up space-y-3">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles size={15} /> Try one of these:
            </p>
            <div className="flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-lg border border-border bg-card px-4 py-2.5 text-left text-sm hover:bg-secondary"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <ChatBubble key={i} role={m.role} content={m.content} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent" />
            <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-2">
              <TypingLoader />
            </div>
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="mt-4 shrink-0">
        <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends, Shift+Enter makes a new line.
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Ask anything about your PDF…"
            rows={1}
            className="border-0 focus-visible:ring-0"
          />
          <Button
            size="icon"
            onClick={() => send()}
            disabled={loading || !input.trim()}
          >
            <SendHorizontal size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
