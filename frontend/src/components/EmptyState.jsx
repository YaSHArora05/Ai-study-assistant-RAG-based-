import { FileQuestion } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";

// Friendly placeholder shown on Chat/Study pages before any PDF is uploaded.
export default function EmptyState({ title, description }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center animate-fade-up">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
        <FileQuestion className="text-muted-foreground" size={28} />
      </div>
      <div>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Button onClick={() => navigate("/")}>Upload a PDF</Button>
    </div>
  );
}
