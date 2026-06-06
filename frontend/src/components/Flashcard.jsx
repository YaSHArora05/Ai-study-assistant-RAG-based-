import { useState } from "react";

/*
  Flashcard
  ---------
  A click-to-flip card. CSS 3D transform shows the answer on the back.
*/
export default function Flashcard({ question, answer, index }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      onClick={() => setFlipped((f) => !f)}
      className="group h-44 w-full [perspective:1000px]"
      aria-label="Flip flashcard"
    >
      <div
        className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
      >
        {/* Front: question */}
        <div className="absolute inset-0 flex flex-col rounded-xl border border-border bg-card p-4 [backface-visibility:hidden]">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Card {index + 1} · Question
          </span>
          <p className="mt-2 flex-1 text-[15px] font-medium">{question}</p>
          <span className="text-xs text-muted-foreground">Tap to reveal answer</span>
        </div>

        {/* Back: answer */}
        <div className="absolute inset-0 flex flex-col rounded-xl border border-primary bg-primary/5 p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="text-xs font-medium uppercase tracking-wide text-primary">
            Answer
          </span>
          <p className="mt-2 flex-1 overflow-y-auto text-[15px]">{answer}</p>
          <span className="text-xs text-muted-foreground">Tap to flip back</span>
        </div>
      </div>
    </button>
  );
}
