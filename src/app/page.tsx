"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Sparkles,
  Briefcase,
  ArrowRight,
  MessageSquareText,
  Handshake,
  ShieldCheck,
  Plus,
} from "lucide-react";
import { HeroCanvas } from "@/components/HeroCanvas";
import { ListingCard } from "@/components/ListingCard";
import { PostListingModal } from "@/components/PostListingModal";
import { useMarketplace } from "@/context/MarketplaceContext";
import { Listing, ListingKind } from "@/types/marketplace";

export default function HomePage() {
  const router = useRouter();
  const { user, listings, threads, startNegotiation } = useMarketplace();

  const [heroMode, setHeroMode] = useState<ListingKind | "both">("both");
  const [postOpen, setPostOpen] = useState(false);
  const [postDefaultKind, setPostDefaultKind] = useState<ListingKind>("offer");

  const offers = listings.filter((l) => l.kind === "offer");
  const requests = listings.filter((l) => l.kind === "request");

  const openPostModal = (kind: ListingKind) => {
    setPostDefaultKind(kind);
    setPostOpen(true);
  };

  const handleNegotiate = async (listing: Listing) => {
    if (!user) {
      router.push("/auth");
      return;
    }
    const thread = await startNegotiation(listing);
    router.push(`/messages?thread=${thread.id}`);
  };

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute top-20 right-1/5 h-[480px] w-[480px] rounded-full bg-amber-500/10 blur-[130px]" />
      </div>

      {/* Hero Section with Three.js 3D Canvas */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Two-Sided Freelance Marketplace · Live Price Chat
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Offer your craft.{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
                Request any task.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Two dedicated boards in one platform: freelancers post{" "}
              <span className="font-semibold text-emerald-300">
                what they can do &amp; their price range
              </span>
              , while clients post{" "}
              <span className="font-semibold text-amber-300">
                tasks they need done &amp; their budget range
              </span>
              . Chat live to negotiate prices and hire in one click.
            </p>

            {/* Interactive 3D Mode Switcher */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-400 mr-1">
                3D Core Focus:
              </span>
              {(
                [
                  { id: "both", label: "Dual Exchange" },
                  { id: "offer", label: "Service Offers" },
                  { id: "request", label: "Task Requests" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setHeroMode(tab.id)}
                  className={`relative rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    heroMode === tab.id
                      ? "text-slate-950"
                      : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {heroMode === tab.id && (
                    <motion.span
                      layoutId="hero-mode-pill"
                      className={`absolute inset-0 rounded-full ${
                        tab.id === "offer"
                          ? "bg-emerald-400"
                          : tab.id === "request"
                          ? "bg-amber-400"
                          : "bg-cyan-400"
                      }`}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Primary Dual CTAs */}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/offers"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300"
              >
                <Sparkles className="h-4 w-4" />
                Explore &quot;I Can Do This&quot;
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/requests"
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-400/20 transition hover:bg-amber-300"
              >
                <Briefcase className="h-4 w-4" />
                Explore &quot;Need This Done&quot;
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* 3D WebGL Canvas Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative h-[380px] sm:h-[440px] w-full overflow-hidden rounded-3xl border border-white/15 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
              <HeroCanvas activeMode={heroMode} />

              {/* Floating Live Telemetry Overlay */}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-emerald-500/25 bg-slate-950/80 p-3 backdrop-blur-md">
                  <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                    Service Offers
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-white">
                    {offers.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-500/25 bg-slate-950/80 p-3 backdrop-blur-md">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                    Task Requests
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-white">
                    {requests.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-cyan-500/25 bg-slate-950/80 p-3 backdrop-blur-md">
                  <p className="text-[11px] uppercase tracking-wider text-cyan-300 font-semibold">
                    Active Chats
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-white">
                    {threads.length}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: SERVICE OFFERS ("I Can Do This") */}
      <section
        id="service-offers"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/20 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
              <Sparkles className="h-3.5 w-3.5" />
              Section 1 · Freelancer Services
            </span>
            <h2 className="mt-2.5 text-2xl font-bold text-white sm:text-3xl">
              &quot;I Can Do This Task&quot; — Ready-to-Hire Specialists
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Freelancers listing their skills and price ranges. Pick a
              specialist and negotiate final pricing in chat.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => openPostModal("offer")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Post Your Service
            </button>
            <Link
              href="/offers"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
            >
              View all ({offers.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {offers.slice(0, 3).map((listing, idx) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              index={idx}
              isOwnListing={user?.uid === listing.authorId}
              onNegotiate={handleNegotiate}
            />
          ))}
        </div>
      </section>

      {/* SECTION 2: TASK REQUESTS ("Need This Done") */}
      <section
        id="task-requests"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-amber-500/20 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 ring-1 ring-amber-500/30">
              <Briefcase className="h-3.5 w-3.5" />
              Section 2 · Client Task Requests
            </span>
            <h2 className="mt-2.5 text-2xl font-bold text-white sm:text-3xl">
              &quot;Need This Task Done&quot; — Open Client Budgets
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Clients asking for tasks to be built with transparent budget
              ranges. Send your pitch and agree on a price.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => openPostModal("request")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Request a Task
            </button>
            <Link
              href="/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200"
            >
              View all ({requests.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {requests.slice(0, 3).map((listing, idx) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              index={idx}
              isOwnListing={user?.uid === listing.authorId}
              onNegotiate={handleNegotiate}
            />
          ))}
        </div>
      </section>

      {/* How Hiring & Price Negotiation Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-white/10 bg-slate-900/50 p-7 sm:p-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Built for transparent price negotiation &amp; fast hiring
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Every listing starts with a realistic price range instead of rigid
              guesswork. Lock in exact terms directly in chat.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "1. Post Range or Budget",
                desc: "Freelancers publish what they can do with a min–max fee; clients post tasks with a min–max budget.",
                accent: "text-emerald-300 bg-emerald-500/15",
              },
              {
                icon: MessageSquareText,
                title: "2. Negotiate Live in Chat",
                desc: "Send text messages and interactive Custom Price Offer cards inside the real-time Firebase chat.",
                accent: "text-cyan-300 bg-cyan-500/15",
              },
              {
                icon: Handshake,
                title: "3. Accept Offer & Hire",
                desc: "Accepting a price proposal locks the agreed rate, marks the contract HIRED, and tracks it on your dashboard.",
                accent: "text-amber-300 bg-amber-500/15",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-white/10 bg-slate-950/70 p-5"
                >
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${step.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <PostListingModal
        open={postOpen}
        defaultKind={postDefaultKind}
        onClose={() => setPostOpen(false)}
        onCreated={(kind) =>
          router.push(kind === "offer" ? "/offers" : "/requests")
        }
      />
    </div>
  );
}
