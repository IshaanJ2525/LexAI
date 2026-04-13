import React from "react";
import { NavLink } from "react-router-dom";
import { MessageSquare, Library, History, GraduationCap, Settings, Scale, Shield, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const navItems = [
  { icon: MessageSquare, label: "Assistant", path: "/" },
  { icon: Library, label: "Bare Acts", path: "/library" },
  { icon: History, label: "History", path: "/history" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Sidebar() {
  return (
    <div className="w-64 border-r bg-card/50 backdrop-blur-xl flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
          <Scale className="text-primary-foreground w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight">LegalAI</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">India Edition</p>
        </div>
      </div>

      <Separator className="opacity-50" />

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/10" 
                  : "hover:bg-accent text-muted-foreground hover:text-foreground"
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 space-y-2">
        <div className="p-4 bg-accent/30 rounded-2xl border border-border/50 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider">Secure</span>
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Your legal queries are encrypted and processed securely.
          </p>
        </div>
      </div>

      <div className="p-4 border-t bg-accent/10">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">
          <Info className="w-3 h-3" />
          <span>v3.0 Liquid Grounded</span>
        </div>
      </div>
    </div>
  );
}
