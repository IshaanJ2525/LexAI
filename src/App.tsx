import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { ChatInterface } from "./components/ChatInterface";
import { BareActsView } from "./components/BareActsView";
import { SettingsView } from "./components/SettingsView";
import { TooltipProvider } from "./components/ui/tooltip";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { useNavigate } from "react-router-dom";

function HistoryView() {
  const [history, setHistory] = React.useState<any[]>([]);

  React.useEffect(() => {
    const saved = localStorage.getItem("legal_chat_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col min-h-[80vh] space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Chat History</h2>
        <p className="text-muted-foreground">Your past legal consultations and research.</p>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
          <div className="w-20 h-20 bg-accent rounded-3xl flex items-center justify-center mb-2">
            <RotateCcw className="w-10 h-10 text-primary" />
          </div>
          <p className="text-muted-foreground max-w-md mx-auto">
            No history found. Start a conversation with the Assistant to see it here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((chat, i) => (
            <div key={i} className="p-6 liquid-glass rounded-2xl border-none space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">Session {i + 1}</span>
                <span className="text-xs text-muted-foreground">{new Date(chat[0]?.timestamp || Date.now()).toLocaleDateString()}</span>
              </div>
              <p className="font-medium line-clamp-2">{chat[0]?.content}</p>
              <Button variant="link" className="p-0 h-auto text-primary font-bold text-xs uppercase tracking-widest">View Full Chat</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  useEffect(() => {
    const theme = localStorage.getItem("theme") || "system";
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, []);

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-background text-foreground overflow-hidden transition-colors duration-500">
        <Sidebar />
        <main className="flex-1 overflow-y-auto relative">
          {/* Background decorative elements */}
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px] -z-10 pointer-events-none animate-pulse" />
          <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-secondary/10 rounded-full blur-[150px] -z-10 pointer-events-none animate-pulse" />
          
          <Routes>
            <Route path="/" element={<ChatInterface />} />
            <Route path="/library" element={<BareActsView onBack={() => navigate("/")} />} />
            <Route path="/history" element={<HistoryView />} />
            <Route path="/settings" element={<SettingsView />} />
          </Routes>
        </main>
      </div>
    </TooltipProvider>
  );
}
