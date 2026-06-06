import { NavLink } from "react-router-dom";
import {
  Upload,
  MessageSquareText,
  BookOpenText,
  Moon,
  Sun,
  GraduationCap,
  FileCheck2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDocument } from "@/services/DocumentContext";

const NAV = [
  { to: "/", label: "Upload", icon: Upload, end: true },
  { to: "/chat", label: "Chat", icon: MessageSquareText },
  { to: "/study", label: "Summary & Notes", icon: BookOpenText },
];

/*
  Sidebar: app brand, navigation links, active-document indicator,
  and the dark/light theme toggle. Collapses to a top bar on mobile
  (handled by the parent layout).
*/
export default function Sidebar({ dark, onToggleTheme, onNavigate }) {
  const { doc } = useDocument();

  return (
    <aside className="flex h-full flex-col gap-6 p-5">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <GraduationCap size={20} />
        </div>
        <div>
          <p className="font-display text-lg font-semibold leading-none">StudyMate</p>
          <p className="text-xs text-muted-foreground">AI Study Assistant</p>
        </div>
      </div>

      {/* Active document indicator */}
      {doc && (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-secondary/60 p-3 text-xs">
          <FileCheck2 size={16} className="mt-0.5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate font-medium">{doc.filename}</p>
            <p className="text-muted-foreground">
              {doc.num_pages} pages · {doc.num_chunks} chunks
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Theme toggle */}
      <button
        onClick={onToggleTheme}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
      >
        {dark ? <Sun size={18} /> : <Moon size={18} />}
        {dark ? "Light mode" : "Dark mode"}
      </button>
    </aside>
  );
}
