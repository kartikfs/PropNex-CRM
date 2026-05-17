// Login / Register page — Editorial SaaS design
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Building2, Eye, EyeOff, Chrome, Zap } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface LoginProps {
  defaultTab?: "login" | "register";
}

export default function Login({ defaultTab = "login" }: LoginProps) {
  const { user, login, signup, googleAuth, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState<"login" | "register">(defaultTab);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const DEMO_ACCOUNTS = [
    { label: "Admin", email: "admin@propnex.com", password: "admin123", color: "border-red-200 text-red-700 bg-red-50 hover:bg-red-100 dark:border-red-800 dark:text-red-400 dark:bg-red-950/50 dark:hover:bg-red-900/50" },
    { label: "Manager", email: "manager@propnex.com", password: "admin123", color: "border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 dark:border-blue-800 dark:text-blue-400 dark:bg-blue-950/50 dark:hover:bg-blue-900/50" },
    { label: "Agent", email: "agent1@propnex.com", password: "admin123", color: "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-800 dark:text-emerald-400 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50" },
  ];

  const handleQuickLogin = async (email: string, password: string) => {
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Login failed";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!loading && user) navigate("/dashboard", { replace: true });
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (tab === "login") {
        await login(form.email, form.password);
      } else {
        await signup(form.name, form.email, form.password);
      }
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Authentication failed. Please try again.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left - Hero Branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[hsl(209,72%,14%)] p-12 relative overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />
        
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-[hsl(18,49%,54%)] rounded-lg flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" strokeWidth={1.5} />
          </div>
          <span className="text-white font-bold text-2xl font-heading tracking-tight">PropNex CRM</span>
        </div>
        <div className="relative">
          <h1 className="text-4xl sm:text-5xl font-semibold text-white font-heading leading-tight tracking-tight mb-6">
            Close More Deals.<br />
            <span className="text-[hsl(18,49%,54%)]">Smarter.</span>
          </h1>
          <p className="text-white/50 text-base max-w-sm leading-relaxed">
            The all-in-one CRM for real estate professionals — manage leads, properties, pipeline, and team in one place.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6">
            {[
              { value: "15+", label: "Lead Sources" },
              { value: "AI", label: "Lead Scoring" },
              { value: "∞", label: "Pipeline Stages" },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-3xl font-bold text-[hsl(18,49%,54%)] font-heading">{value}</div>
                <div className="text-white/40 text-xs mt-1 uppercase tracking-wider font-semibold">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-white/20 text-xs">© 2026 PropNex CRM. Built on Emergent.</p>
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-[hsl(18,49%,54%)] rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" strokeWidth={1.5} />
            </div>
            <span className="font-bold text-xl font-heading tracking-tight">PropNex CRM</span>
          </div>

          <h2 className="text-2xl font-semibold font-heading tracking-tight mb-1">
            {tab === "login" ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-muted-foreground mb-8 text-sm">
            {tab === "login" ? "Sign in to your workspace" : "Get started with PropNex CRM"}
          </p>

          {/* Tabs */}
          <div className="flex bg-muted rounded-md p-1 mb-6" data-testid="auth-tabs">
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${tab === "login" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
              onClick={() => setTab("login")}
              data-testid="tab-login"
            >
              Sign In
            </button>
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${tab === "register" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
              onClick={() => setTab("register")}
              data-testid="tab-register"
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "register" && (
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-wide">Full Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Sarah Chen"
                  required
                  data-testid="input-name"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@propnex.com"
                required
                data-testid="input-email"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide">Password</Label>
                {tab === "login" && (
                  <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2" data-testid="forgot-password-link">
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  required
                  data-testid="input-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full bg-[hsl(209,72%,14%)] dark:bg-accent hover:opacity-90 active:scale-[0.98] transition-all"
              disabled={submitting}
              data-testid="submit-auth-button"
            >
              {submitting ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs text-muted-foreground">
              <span className="bg-background px-2">or continue with</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={googleAuth}
            data-testid="google-auth-button"
          >
            <Chrome className="w-4 h-4 mr-2" />
            Google
          </Button>

          {tab === "login" && (
            <div className="mt-6">
              <div className="relative mb-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs text-muted-foreground">
                  <span className="bg-background px-2 flex items-center gap-1"><Zap className="w-3 h-3" strokeWidth={1.5} /> Quick Demo Login</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => handleQuickLogin(acc.email, acc.password)}
                    disabled={submitting}
                    className={`py-2 px-1 rounded-md border text-xs font-semibold transition-all active:scale-95 ${acc.color}`}
                    data-testid={`quick-login-${acc.label.toLowerCase()}`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
