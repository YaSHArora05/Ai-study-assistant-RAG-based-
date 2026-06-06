import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders LLM markdown output (summaries, notes, answers) with our styling.
export default function MarkdownView({ children }) {
  return (
    <div className="prose-study text-[15px]">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
