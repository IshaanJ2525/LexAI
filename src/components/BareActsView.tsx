import React, { useState } from "react";
import { Search, Book, Scale, ArrowLeft, ExternalLink, Filter } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { BARE_ACTS, CATEGORIES } from "@/constants/acts";
import { cn } from "@/lib/utils";

interface BareActsViewProps {
  onBack: () => void;
}

export function BareActsView({ onBack }: BareActsViewProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedAct, setSelectedAct] = useState<typeof BARE_ACTS[0] | null>(null);

  const filteredActs = BARE_ACTS.filter(act => {
    const matchesSearch = act.title.toLowerCase().includes(search.toLowerCase()) || 
                         act.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || act.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto px-4 py-6">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              Bare Acts Repository <Book className="w-5 h-5 text-primary" />
            </h2>
            <p className="text-muted-foreground text-sm">Browse and read Indian legislation</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search acts..." 
              className="pl-10 rounded-xl liquid-glass border-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
              <Filter className="w-3 h-3" />
              Categories
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <Badge 
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  className="cursor-pointer rounded-lg px-3 py-1 transition-all"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </div>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {filteredActs.map(act => (
                <motion.div
                  layout
                  key={act.id}
                  onClick={() => setSelectedAct(act)}
                  className={cn(
                    "p-4 rounded-2xl cursor-pointer transition-all border border-transparent",
                    selectedAct?.id === act.id 
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                      : "liquid-glass hover:border-primary/20"
                  )}
                >
                  <h4 className="font-bold text-sm">{act.title}</h4>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter",
                      selectedAct?.id === act.id ? "bg-white/20" : "bg-primary/10 text-primary"
                    )}>
                      {act.year}
                    </span>
                    <span className="text-[10px] opacity-70 font-medium">{act.category}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="lg:col-span-2 flex flex-col min-h-0">
          <AnimatePresence mode="wait">
            {selectedAct ? (
              <motion.div
                key={selectedAct.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col liquid-glass rounded-3xl p-8 border-none"
              >
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <Badge className="mb-2">{selectedAct.category}</Badge>
                    <h3 className="text-3xl font-bold tracking-tight">{selectedAct.title}</h3>
                    <p className="text-muted-foreground font-medium mt-1">Enacted in {selectedAct.year}</p>
                  </div>
                  <Button variant="outline" size="icon" className="rounded-xl">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>

                <Separator className="mb-8 opacity-50" />

                <ScrollArea className="flex-1 pr-6">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <h4 className="text-lg font-bold mb-4">Description</h4>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      {selectedAct.description}
                    </p>
                    
                    <div className="mt-12 p-6 bg-accent/30 rounded-2xl border border-border/50">
                      <h4 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Scale className="w-4 h-4 text-primary" />
                        Key Provisions
                      </h4>
                      <ul className="space-y-3 text-sm text-muted-foreground list-none p-0">
                        <li className="flex gap-3">
                          <span className="text-primary font-bold">•</span>
                          Comprehensive coverage of {selectedAct.category.toLowerCase()} legal frameworks.
                        </li>
                        <li className="flex gap-3">
                          <span className="text-primary font-bold">•</span>
                          Defines rights, duties, and procedural requirements.
                        </li>
                        <li className="flex gap-3">
                          <span className="text-primary font-bold">•</span>
                          Applicable across all Indian territories unless specified.
                        </li>
                      </ul>
                    </div>

                    <div className="mt-8 text-xs text-muted-foreground italic">
                      Note: This is a summary view. For full section-by-section details, please refer to the official Gazette of India or authenticated legal databases.
                    </div>
                  </div>
                </ScrollArea>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 liquid-glass rounded-3xl border-none opacity-50">
                <Book className="w-16 h-16 mb-4 text-muted-foreground" />
                <h3 className="text-xl font-bold">Select an Act to read</h3>
                <p className="text-sm text-muted-foreground max-w-xs mt-2">
                  Choose from the list on the left to view detailed information about specific Indian legislation.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Separator({ className }: { className?: string }) {
  return <div className={cn("h-px bg-border w-full", className)} />;
}
