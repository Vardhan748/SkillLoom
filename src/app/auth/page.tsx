"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Mail, Lock, User, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { HeroCanvas } from "@/components/HeroCanvas";
import { DEMO_USERS } from "@/lib/seed-data";

export default function AuthPage() {
  const router = useRouter();
  const {
    user,
    isFirebaseLive,
    signInEmail,
    signUpEmail,
    signInGoogle,
    signInDemo,
  } = useMarketplace();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"freelancer" | "client" | "both">("both");
  const [headline, setHeadline] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signin") {
        await signInEmail(email, password);
      } else {
        await signUpEmail(name, email, password, role, headline);
      }
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      await signInGoogle();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 shadow-2xl backdrop-blur-xl lg:grid-cols-12">
        {/* Left Visual 3D Panel */}
        <div className="relative hidden flex-col justify-between border-r border-white/10 bg-slate-950/70 p-8 lg:col-span-5 lg:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 ring-1 ring-cyan-500/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isFirebaseLive
                ? "Firebase Authentication Active"
                : "Demo Mode + Firebase Ready"}
            </span>
            <h2 className="mt-4 text-2xl font-bold text-white">
              One account to hire, pitch &amp; negotiate prices.
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Switch seamlessly between offering your skills (&quot;I Can Do This&quot;)
              and posting tasks you need done (&quot;Need This Done&quot;).
            </p>
          </div>

          <div className="my-4 h-64 w-full">
            <HeroCanvas activeMode="both" />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-slate-400">
            {isFirebaseLive ? (
              <p>
                Connected to your live Firebase project for Authentication and
                Firestore real-time chat.
              </p>
            ) : (
              <p>
                Running in instant <strong className="text-cyan-300">Demo Mode</strong>{" "}
                locally. Add your Firebase keys to <code className="text-slate-200">.env.local</code>{" "}
                anytime to switch to production Firebase Auth &amp; Firestore.
              </p>
            )}
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          {user && (
            <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
              <span>
                Currently signed in as <strong>{user.name}</strong> ({user.email})
              </span>
              <button
                onClick={() => router.push("/dashboard")}
                className="font-semibold underline hover:text-white cursor-pointer"
              >
                Go to Dashboard
              </button>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="inline-flex rounded-2xl border border-white/10 bg-slate-950 p-1">
            {(["signin", "signup"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setMode(tab);
                  setError("");
                }}
                className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === tab ? "text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                {mode === tab && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    className="absolute inset-0 rounded-xl bg-cyan-400"
                  />
                )}
                <span className="relative z-10">
                  {tab === "signin" ? "Sign In" : "Create Account"}
                </span>
              </button>
            ))}
          </div>

          <h1 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
            {mode === "signin" ? "Welcome back" : "Join SkillLoom"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {mode === "signin"
              ? "Sign in with Firebase Auth to access your listings, hires, and price chats."
              : "Create your profile to post services, request tasks, and negotiate deals."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-slate-400">
                      Full Name
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full rounded-xl border border-white/15 bg-slate-950 py-2.5 pl-9 pr-4 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400">
                      Primary Focus
                    </label>
                    <select
                      value={role}
                      onChange={(e) =>
                        setRole(
                          e.target.value as "freelancer" | "client" | "both"
                        )
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="both">Both (Offer &amp; Request)</option>
                      <option value="freelancer">Freelancer (Offer Skills)</option>
                      <option value="client">Client (Request Tasks)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g., Fullstack Next.js Engineer & 3D Designer"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-medium text-slate-400">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 py-2.5 pl-9 pr-4 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 py-2.5 pl-9 pr-4 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 cursor-pointer disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : mode === "signin"
                ? "Sign In"
                : "Create Account"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
            <span className="h-px flex-1 bg-white/10" />
            OR
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-cyan-400" />
            Continue with Google (Firebase)
          </button>

          {!isFirebaseLive && (
            <div className="mt-6 rounded-2xl border border-cyan-500/25 bg-cyan-500/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Instant Demo Accounts
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Test hiring and price negotiation from either side immediately:
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {DEMO_USERS.map((du) => (
                  <button
                    key={du.uid}
                    type="button"
                    onClick={() => {
                      signInDemo(du.uid);
                      router.push("/messages");
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-950/80 p-2.5 text-left hover:border-cyan-400/50 cursor-pointer"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${du.avatarColor} text-xs font-bold text-slate-950`}
                    >
                      {du.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {du.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {du.uid.includes("freelancer")
                          ? "Demo Freelancer"
                          : "Demo Client"}
                      </p>
                    </div>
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
