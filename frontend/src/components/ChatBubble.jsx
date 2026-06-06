import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";
import MarkdownView from "./MarkdownView";

// A single chat message bubble. `role` is "user" or "assistant".
export default function ChatBubble({ role, content }) {
  const isUser = role === "user";
  return (
    <div
      className={cn(
        "flex gap-3 animate-fade-up",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
        )}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-card border border-border rounded-tl-sm"
        )}
      >
        {isUser ? content : <MarkdownView>{content}</MarkdownView>}
      </div>
    </div>
  );
}
