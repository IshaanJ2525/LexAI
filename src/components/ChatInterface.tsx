import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Copy, RotateCcw, ThumbsUp, ThumbsDown, Paperclip, Scale, Cpu, Zap, ChevronDown, Globe, WifiOff, Check, X, FileText, Image as ImageIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { chatWithEngineStream, getSelectedEngine, setSelectedEngine, EngineType } from "@/lib/legalEngine";
import { cn } from "@/lib/utils";

interface Attachment {
  name: string;
  type: string;
  data: string;
}

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: Date;
  attachments?: Attachment[];
}

const SUGGESTIONS = [
  "What are the grounds for divorce under Hindu Marriage Act?",
  "Explain Section 498A of IPC.",
  "What is the procedure for filing a PIL in India?",
  "Rights of a tenant under Rent Control Act.",
];

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("legal_chat_current");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [engine, setEngine] = useState<EngineType>(getSelectedEngine());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  useEffect(() => {
    localStorage.setItem("legal_chat_current", JSON.stringify(messages));
    
    // Also save to history if it's a significant conversation
    if (messages.length > 2) {
      const history = JSON.parse(localStorage.getItem("legal_chat_history") || "[]");
      // Update or add current session
      const currentSessionId = "session_1"; // Simple for now
      localStorage.setItem("legal_chat_history", JSON.stringify([messages]));
    }
  }, [messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = event.target?.result as string;
        setAttachments(prev => [...prev, {
          name: file.name,
          type: file.type,
          data: data
        }]);
      };
      if (file.type.startsWith("image/")) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleEngineChange = (e: EngineType) => {
    setEngine(e);
    setSelectedEngine(e);
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: text,
      timestamp: new Date(),
      attachments: attachments.length > 0 ? [...attachments] : undefined
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setAttachments([]);
    setIsLoading(true);

    const aiMessage: Message = {
      role: "model",
      content: "",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, aiMessage]);

    try {
      let fullContent = "";
      const stream = chatWithEngineStream([...messages, userMessage], attachments);
      
      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = fullContent;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1].content = "I apologize, but I encountered an error processing your request. Please try again.";
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto px-4 py-6">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Legal Assistant <Sparkles className="w-5 h-5 text-primary animate-pulse" />
          </h2>
          <p className="text-muted-foreground text-sm">Grounded in 447+ Indian Bare Acts</p>
        </div>

        <div className="relative">
          <Button 
            variant="outline" 
            className="rounded-xl border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-all gap-2 h-10 px-4"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            {engine === "gemini-online" && <Zap className="w-4 h-4 text-amber-500" />}
            {engine === "mistral-online" && <Globe className="w-4 h-4 text-primary" />}
            {engine === "mistral-offline" && <WifiOff className="w-4 h-4 text-emerald-500" />}
            <span className="font-bold text-xs uppercase tracking-widest">
              {engine === "gemini-online" && "Gemini Online"}
              {engine === "mistral-online" && "Mistral Online"}
              {engine === "mistral-offline" && "Mistral Offline"}
            </span>
            <ChevronDown className={cn("w-4 h-4 opacity-50 transition-transform", isDropdownOpen && "rotate-180")} />
          </Button>

          <AnimatePresence>
            {isDropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsDropdownOpen(false)} 
                />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 z-50 rounded-2xl p-2 glass border border-white/10 shadow-2xl overflow-hidden"
                >
                  <div className="px-3 py-2">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Online Engines</span>
                  </div>
                  <div className="space-y-1">
                    <button
                      onClick={() => handleEngineChange("gemini-online")}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors text-left",
                        engine === "gemini-online" ? "bg-primary/10 text-primary" : "hover:bg-white/5"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Zap className="w-4 h-4 text-amber-500" />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold">Gemini 1.5 Pro</span>
                          <span className="text-[10px] opacity-60">High performance grounding</span>
                        </div>
                      </div>
                      {engine === "gemini-online" && <Check className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleEngineChange("mistral-online")}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors text-left",
                        engine === "mistral-online" ? "bg-primary/10 text-primary" : "hover:bg-white/5"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Globe className="w-4 h-4 text-primary" />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold">Mistral 7B</span>
                          <span className="text-[10px] opacity-60">Cloud-based inference</span>
                        </div>
                      </div>
                      {engine === "mistral-online" && <Check className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="my-2 border-t border-white/5" />

                  <div className="px-3 py-2">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Offline Engines</span>
                  </div>
                  <button
                    onClick={() => handleEngineChange("mistral-offline")}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors text-left",
                      engine === "mistral-offline" ? "bg-primary/10 text-primary" : "hover:bg-white/5"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <WifiOff className="w-4 h-4 text-emerald-500" />
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">Mistral (Local)</span>
                        <span className="text-[10px] opacity-60">100% Browser-based</span>
                      </div>
                    </div>
                    {engine === "mistral-offline" && <Check className="w-4 h-4" />}
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>

      <div className="flex-1 min-h-0 mb-6">
        <ScrollArea className="h-full pr-4">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6"
              >
                <div className="w-20 h-20 bg-accent rounded-3xl flex items-center justify-center mb-2">
                  <Scale className="w-10 h-10 text-primary" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-bold">How can I assist you today?</h3>
                  <p className="text-muted-foreground text-sm">
                    Ask about specific sections, legal procedures, or general advice based on Indian law.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {SUGGESTIONS.map((s, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      className="h-auto py-4 px-6 justify-start text-left hover:bg-primary hover:text-primary-foreground transition-all duration-300 rounded-2xl border-border/50"
                      onClick={() => handleSend(s)}
                    >
                      <span className="text-sm font-medium line-clamp-2">{s}</span>
                    </Button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="space-y-8 pb-10">
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4",
                      msg.role === "user" ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <Avatar className={cn(
                      "w-10 h-10 border shadow-sm shrink-0",
                      msg.role === "user" ? "bg-primary" : "bg-card"
                    )}>
                      {msg.role === "user" ? (
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          <User className="w-5 h-5" />
                        </AvatarFallback>
                      ) : (
                        <AvatarFallback className="bg-card">
                          <Bot className="w-5 h-5 text-primary" />
                        </AvatarFallback>
                      )}
                    </Avatar>
                    
                    <div className={cn(
                      "flex flex-col max-w-[80%] space-y-2",
                      msg.role === "user" ? "items-end" : "items-start"
                    )}>
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-1">
                          {msg.attachments.map((at, i) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-accent/50 rounded-xl border border-border/50 text-[10px] font-bold uppercase tracking-widest">
                              {at.type.startsWith("image/") ? <ImageIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                              <span className="max-w-[100px] truncate">{at.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className={cn(
                        "px-5 py-4 shadow-sm",
                        msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"
                      )}>
                        <div className={cn(
                          "prose prose-sm dark:prose-invert max-w-none",
                          msg.role === "model" ? "legal-text text-base leading-relaxed" : "font-medium"
                        )}>
                          {msg.role === "model" && !msg.content && isLoading && idx === messages.length - 1 ? (
                            <div className="flex items-center gap-1 py-1">
                              <span className="text-xs font-bold uppercase tracking-widest animate-pulse">Typing</span>
                              <div className="flex gap-1">
                                <div className="w-1 h-1 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                                <div className="w-1 h-1 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                                <div className="w-1 h-1 bg-primary rounded-full animate-bounce" />
                              </div>
                            </div>
                          ) : (
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          )}
                        </div>
                      </div>
                      
                      {msg.role === "model" && msg.content && (
                        <div className="flex items-center gap-3 px-1">
                          <button className="text-muted-foreground hover:text-primary transition-colors">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button className="text-muted-foreground hover:text-primary transition-colors">
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          <div className="flex items-center gap-1.5 ml-2">
                            <button className="text-muted-foreground hover:text-green-500 transition-colors">
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button className="text-muted-foreground hover:text-red-500 transition-colors">
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-[10px] text-muted-foreground font-medium ml-auto">
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                <div ref={scrollRef} />
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>
      </div>

      <div className="relative group">
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full left-0 right-0 mb-4 flex flex-wrap gap-2 p-4 liquid-glass rounded-2xl border-none z-10"
            >
              {attachments.map((at, i) => (
                <div key={i} className="relative group/at">
                  <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-xl border border-primary/20 text-xs font-bold">
                    {at.type.startsWith("image/") ? <ImageIcon className="w-4 h-4 text-primary" /> : <FileText className="w-4 h-4 text-primary" />}
                    <span className="max-w-[150px] truncate">{at.name}</span>
                    <button 
                      onClick={() => removeAttachment(i)}
                      className="ml-1 p-0.5 hover:bg-primary/20 rounded-full transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-[28px] blur opacity-25 group-focus-within:opacity-100 transition duration-1000 group-focus-within:duration-200" />
        <div className="relative flex items-center gap-2 p-2 liquid-glass rounded-[24px] shadow-xl shadow-primary/5">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            multiple
          />
          <Button 
            variant="ghost" 
            size="icon" 
            className="shrink-0 rounded-full hover:bg-accent/20"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="w-5 h-5 text-muted-foreground" />
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about Indian Law (Act, Section, Clause)..."
            className="flex-1 border-none focus-visible:ring-0 text-base bg-transparent px-2"
          />
          <Button 
            onClick={() => handleSend()} 
            disabled={!input.trim() || isLoading}
            className="shrink-0 rounded-2xl px-6 h-11 bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-95 hover:shadow-primary/40"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                <span>Analyzing...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span>Send</span>
                <Send className="w-4 h-4" />
              </div>
            )}
          </Button>
        </div>
      </div>
      
      <p className="text-[10px] text-center text-muted-foreground mt-4 font-medium uppercase tracking-widest">
        Disclaimer: AI-generated content. Not a substitute for professional legal advice.
      </p>
    </div>
  );
}
