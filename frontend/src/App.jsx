import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { Menu, GraduationCap } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import UploadPage from "@/pages/UploadPage";
import ChatPage from "@/pages/ChatPage";
import StudyPage from "@/pages/StudyPage";
import { DocumentProvider } from "@/services/DocumentContext";

/*
  App
  ---
  Top-level layout: a fixed sidebar on desktop, a slide-in drawer on mobile,
  plus dark/light theme handling. Routes render inside the main panel.
*/
export default function App() {
  // Theme: default to the OS preference, then let the user toggle.
  const [dark, setDark] = useState(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Apply/remove the `dark` class on <html> whenever the theme changes.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <DocumentProvider>
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <div className="hidden w-72 shrink-0 border-r border-border bg-card/50 md:block">
          <div className="sticky top-0 h-screen">
            <Sidebar dark={dark} onToggleTheme={() => setDark((d) => !d)} />
          </div>
        </div>

        {/* Mobile drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-72 border-r border-border bg-card animate-fade-up">
              <Sidebar
                dark={dark}
                onToggleTheme={() => setDark((d) => !d)}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main content area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar */}
          <header className="flex items-center justify-between border-b border-border p-3 md:hidden">
            <button
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-2 hover:bg-secondary"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-primary" />
              <span className="font-display font-semibold">StudyMate</span>
            </div>
            <span className="w-9" />
          </header>

          {/* Page outlet */}
          <main className="flex flex-1 flex-col p-5 sm:p-8">
            <Routes>
              <Route path="/" element={<UploadPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/study" element={<StudyPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </DocumentProvider>
  );
}
