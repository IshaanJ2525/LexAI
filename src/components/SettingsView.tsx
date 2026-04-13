import React, { useState, useEffect } from "react";
import { Moon, Sun, Monitor, Palette, Bell, Shield, User, Globe, Cpu, Zap, WifiOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SettingsView() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    return (localStorage.getItem("theme") as "light" | "dark" | "system") || "system";
  });
  const [engineStatus, setEngineStatus] = useState<{ gemini: boolean; huggingface: boolean }>({
    gemini: false,
    huggingface: false,
  });

  useEffect(() => {
    fetch("/api/config")
      .then(res => res.json())
      .then(data => setEngineStatus(data))
      .catch(err => console.error("Failed to fetch engine status:", err));
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <header className="space-y-2">
        <Badge variant="secondary" className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary border-none">
          Preferences
        </Badge>
        <h2 className="text-4xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Customize your LegalAI experience, manage your account, and set your preferences.
        </p>
      </header>

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="bg-accent/50 p-1 rounded-xl h-11 mb-8">
          <TabsTrigger value="appearance" className="rounded-lg px-6">Appearance</TabsTrigger>
          <TabsTrigger value="engines" className="rounded-lg px-6">AI Engines</TabsTrigger>
          <TabsTrigger value="account" className="rounded-lg px-6">Account</TabsTrigger>
          <TabsTrigger value="privacy" className="rounded-lg px-6">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-6">
          <Card className="liquid-glass border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary" />
                Theme Preference
              </CardTitle>
              <CardDescription>Choose how LegalAI looks on your device.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                variant={theme === "light" ? "default" : "outline"} 
                className="h-24 flex-col gap-2 rounded-2xl"
                onClick={() => setTheme("light")}
              >
                <Sun className="w-6 h-6" />
                <span>Light Mode</span>
              </Button>
              <Button 
                variant={theme === "dark" ? "default" : "outline"} 
                className="h-24 flex-col gap-2 rounded-2xl"
                onClick={() => setTheme("dark")}
              >
                <Moon className="w-6 h-6" />
                <span>Dark Mode</span>
              </Button>
              <Button 
                variant={theme === "system" ? "default" : "outline"} 
                className="h-24 flex-col gap-2 rounded-2xl"
                onClick={() => setTheme("system")}
              >
                <Monitor className="w-6 h-6" />
                <span>System</span>
              </Button>
            </CardContent>
          </Card>

          <Card className="glass border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                Language & Region
              </CardTitle>
              <CardDescription>Set your preferred language for the interface.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold">EN</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold">English (India)</p>
                    <p className="text-xs text-muted-foreground">Default system language</p>
                  </div>
                </div>
                <Badge variant="outline">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-xl border border-border/20 opacity-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold">HI</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold">Hindi (Coming Soon)</p>
                    <p className="text-xs text-muted-foreground">Regional language support</p>
                  </div>
                </div>
                <Badge variant="secondary">Beta</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engines" className="space-y-6">
          <Card className="liquid-glass border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-primary" />
                Engine Configuration
              </CardTitle>
              <CardDescription>Manage and configure your AI legal engines.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-sm font-bold">Gemini 1.5 Pro</p>
                    <p className="text-xs text-muted-foreground">Default engine. High accuracy grounding.</p>
                  </div>
                </div>
                {engineStatus.gemini ? (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-none">Ready</Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-500 border-amber-500/50">Setup Required</Badge>
                )}
              </div>

              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold">Mistral Online</p>
                    <p className="text-xs text-muted-foreground">Requires Hugging Face API Key.</p>
                  </div>
                </div>
                {engineStatus.huggingface ? (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-none">Ready</Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-500 border-amber-500/50">Setup Required</Badge>
                )}
              </div>

              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <WifiOff className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm font-bold">Mistral Offline</p>
                    <p className="text-xs text-muted-foreground">Runs locally in your browser. No key required.</p>
                  </div>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-none">Ready</Badge>
              </div>

              <div className="mt-6 p-6 bg-primary/5 rounded-2xl border border-primary/20">
                <h5 className="text-sm font-bold mb-2">Where to add API Keys?</h5>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  In this environment, API keys are managed through the <strong>Secrets</strong> panel in the AI Studio interface:
                </p>
                <ol className="mt-4 space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                  <li>Open the <strong>Settings</strong> menu in the AI Studio sidebar.</li>
                  <li>Go to the <strong>Secrets</strong> tab.</li>
                  <li>Add a new secret named <code>HUGGINGFACE_API_KEY</code>.</li>
                  <li>Paste your token and save.</li>
                </ol>
                <p className="mt-4 text-xs italic opacity-70">
                  Note: The Gemini API key is automatically managed for you.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="space-y-6">
          <Card className="glass border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Profile Information
              </CardTitle>
              <CardDescription>Manage your personal details and subscription.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground text-2xl font-bold">
                  IJ
                </div>
                <div>
                  <h4 className="text-lg font-bold">Ishaan Joshi</h4>
                  <p className="text-sm text-muted-foreground">IshaanJoshi75@gmail.com</p>
                </div>
                <Button variant="outline" size="sm" className="ml-auto rounded-xl">Edit Profile</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">Subscription Plan</p>
                  <p className="text-xs text-muted-foreground">LegalAI Pro - Annual Billing</p>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-none">Pro Member</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card className="glass border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Privacy & Security
              </CardTitle>
              <CardDescription>Control your data and security settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
                <div>
                  <p className="text-sm font-bold">Encrypted Queries</p>
                  <p className="text-xs text-muted-foreground">All your legal questions are end-to-end encrypted.</p>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-none">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-xl border border-border/50">
                <div>
                  <p className="text-sm font-bold">Chat History</p>
                  <p className="text-xs text-muted-foreground">Save your conversations locally for future reference.</p>
                </div>
                <Button variant="outline" size="xs" className="rounded-lg">Clear History</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
