"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Plus,
  MessageSquare,
  LayoutDashboard,
  Sparkles,
  Briefcase,
  Compass,
  LogOut,
  Repeat,
  Menu,
  X,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { PostListingModal } from "@/components/PostListingModal";
import { DEMO_USERS } from "@/lib/seed-data";
import { ListingKind } from "@/types/marketplace";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isFirebaseLive, threads, signInDemo, signOut } =
    useMarketplace();

  const [postOpen, setPostOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Explore", icon: Compass, dot: "" },
    {
      href: "/offers",
      label: "Service Offers",
      icon: Sparkles,
      dot: "bg-emerald-400",
    },
    {
      href: "/requests",
      label: "Task Requests",
      icon: Briefcase,
      dot: "bg-amber-400",
    },
    {
      href: "/messages",
      label: "Price Chat",
      icon: MessageSquare,
      badge: threads.length,
      dot: "",
    },
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      dot: "",
    },
  ];

  const handleCreated = (kind: ListingKind) => {
    router.push(kind === "offer" ? "/offers" : "/requests");
  };

  const toggleDemoAccount = () => {
    const nextDemo =
      user?.uid === DEMO_USERS[0].uid ? DEMO_USERS[1].uid : DEMO_USERS[0].uid;
    signInDemo(nextDemo);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-amber-400 text-slate-950 font-black text-base shadow-lg shadow-cyan-500/20">
              SL
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                SkillLoom
              </span>
              <span
                className={`ml-2 hidden sm:inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  isFirebaseLive
                    ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30"
                }`}
              >
                {isFirebaseLive ? "Firebase Live" : "Demo Mode"}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? "text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/15"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.dot ? (
                      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                    ) : (
                      <Icon className="h-3.5 w-3.5" />
                    )}
                    {item.label}
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="rounded-full bg-cyan-500/25 px-1.5 py-0.2 text-[10px] font-bold text-cyan-300">
                        {item.badge}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setPostOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Post Offer / Task</span>
              <span className="sm:hidden">Post</span>
            </motion.button>

            {!isFirebaseLive && user && (
              <button
                onClick={toggleDemoAccount}
                title="Switch between Demo Freelancer (Aria) and Demo Client (Marcus) to test both sides of price negotiation"
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <Repeat className="h-3.5 w-3.5 text-cyan-400" />
                <span>{user.name.split(" ")[0]}</span>
              </button>
            )}

            {user ? (
              <div className="hidden sm:flex items-center gap-2 pl-1">
                <Link
                  href="/dashboard"
                  className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${user.avatarColor} text-xs font-bold text-slate-950`}
                  title={`${user.name} (${user.email})`}
                >
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </Link>
                <button
                  onClick={() => signOut()}
                  className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 lg:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-slate-950 px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-white/10 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="rounded-full bg-cyan-500/25 px-2 py-0.5 text-xs text-cyan-300">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
              {!isFirebaseLive && user && (
                <button
                  onClick={toggleDemoAccount}
                  className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300"
                >
                  <Repeat className="h-3.5 w-3.5 text-cyan-400" />
                  Switch Demo User (Current: {user.name})
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <PostListingModal
        open={postOpen}
        defaultKind={pathname === "/requests" ? "request" : "offer"}
        onClose={() => setPostOpen(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
