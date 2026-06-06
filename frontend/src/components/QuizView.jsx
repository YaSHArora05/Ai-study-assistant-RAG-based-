import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

/*
  QuizView
  --------
  Renders MCQs (interactive: click an option, get instant feedback) and
  short-answer questions (click to reveal the model answer).
*/
export default function QuizView({ quiz }) {
  const mcqs = quiz?.mcqs || [];
  const shorts = quiz?.short_answers || [];

  return (
    <div className="space-y-6">
      {mcqs.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-display text-lg font-semibold">Multiple choice</h3>
          {mcqs.map((q, i) => (
            <Mcq key={i} index={i} q={q} />
          ))}
        </section>
      )}

      {shorts.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-display text-lg font-semibold">Short answer</h3>
          {shorts.map((q, i) => (
            <ShortAnswer key={i} index={i} q={q} />
          ))}
        </section>
      )}
    </div>
  );
}

function Mcq({ q, index }) {
  const [picked, setPicked] = useState(null);

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <p className="font-medium">
          {index + 1}. {q.question}
        </p>
        <div className="grid gap-2">
          {q.options.map((opt) => {
            const isCorrect = opt === q.answer;
            const isPicked = opt === picked;
            const reveal = picked !== null;
            return (
              <button
                key={opt}
                disabled={reveal}
                onClick={() => setPicked(opt)}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                  !reveal && "border-border hover:bg-secondary",
                  reveal && isCorrect && "border-green-500 bg-green-500/10",
                  reveal && isPicked && !isCorrect && "border-destructive bg-destructive/10",
                  reveal && !isCorrect && !isPicked && "border-border opacity-60"
                )}
              >
                <span>{opt}</span>
                {reveal && isCorrect && <CheckCircle2 size={16} className="text-green-600" />}
                {reveal && isPicked && !isCorrect && <XCircle size={16} className="text-destructive" />}
              </button>
            );
          })}
        </div>
        {picked !== null && q.explanation && (
          <p className="rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
            {q.explanation}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ShortAnswer({ q, index }) {
  const [show, setShow] = useState(false);
  return (
    <Card>
      <CardContent className="space-y-2 p-4">
        <p className="font-medium">
          {index + 1}. {q.question}
        </p>
        {show ? (
          <p className="rounded-lg bg-primary/5 p-3 text-sm">{q.answer}</p>
        ) : (
          <button
            onClick={() => setShow(true)}
            className="text-sm font-medium text-primary hover:underline"
          >
            Show answer
          </button>
        )}
      </CardContent>
    </Card>
  );
}
