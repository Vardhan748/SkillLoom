"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Sparkles,
  Briefcase,
  Handshake,
  MessageSquare,
  Plus,
  ArrowRight,
  Award,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { ListingCard } from "@/components/ListingCard";
import { PostListingModal } from "@/components/PostListingModal";
import { ListingKind } from "@/types/marketplace";

export default function DashboardPage() {
  const router = useRouter();
  const { user, listings, threads, startNegotiation } = useMarketplace();
  const [postOpen, setPostOpen] = useState(false);
  const [postKind, setPostKind] = useState<ListingKind>("offer");

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-white/15 bg-slate-900/70 p-10">
          <h1 className="text-2xl font-bold text-white">
            Sign in to view your Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage your posted Service Offers, Task Requests, and active hires.
          </p>
          <Link
            href="/auth"
            className="mt-6 inline-flex items-center rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-300"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const myOffers = listings.filter(
    (l) => l.authorId === user.uid && l.kind === "offer"
  );
  const myRequests = listings.filter(
    (l) => l.authorId === user.uid && l.kind === "request"
  );
  const hiredCount = threads.filter((t) => t.status === "hired").length;
  const completedCount = threads.filter((t) => t.status === "completed").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      {/* Profile & Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-6 rounded-3xl border border-white/15 bg-slate-900/70 p-6 sm:p-8 md:flex-row md:items-center"
      >
        <div className="flex items-center gap-4">
          <div
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${user.avatarColor} text-xl font-extrabold text-slate-950 shadow-lg`}
          >
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-sm text-slate-400">{user.headline}</p>
            <p className="mt-0.5 text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              setPostKind("offer");
              setPostOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Post Service Offer
          </button>
          <button
            onClick={() => {
              setPostKind("request");
              setPostOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Post Task Request
          </button>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "My Service Offers",
            value: myOffers.length,
            icon: Sparkles,
            color: "text-emerald-300",
          },
          {
            label: "My Task Requests",
            value: myRequests.length,
            icon: Briefcase,
            color: "text-amber-300",
          },
          {
            label: "Active Hires",
            value: hiredCount,
            icon: Handshake,
            color: "text-cyan-300",
          },
          {
            label: "Completed Contracts",
            value: completedCount,
            icon: Award,
            color: "text-purple-300",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-5"
            >
              <Icon className={`h-5 w-5 ${stat.color}`} />
              <p className="mt-3 font-mono text-2xl font-bold text-white">
                {stat.value}
              </p>
              <p className="text-xs text-slate-400">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Active Contracts & Negotiations */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Active Hires &amp; Price Negotiations
          </h2>
          <Link
            href="/messages"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            Open Chat Workspace <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {threads.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-500">
              No active negotiations yet.
            </div>
          ) : (
            threads.map((thread) => (
              <Link
                key={thread.id}
                href={`/messages?thread=${thread.id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4 transition hover:border-cyan-400/40"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        thread.status === "hired"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : thread.status === "completed"
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {thread.status}
                    </span>
                    {thread.agreedPrice && (
                      <span className="font-mono text-xs font-bold text-emerald-300">
                        ${thread.agreedPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-white">
                    {thread.listingTitle}
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    With{" "}
                    {thread.freelancerId === user.uid
                      ? thread.clientName
                      : thread.freelancerName}{" "}
                    · {thread.lastMessage}
                  </p>
                </div>
                <MessageSquare className="h-5 w-5 shrink-0 text-cyan-400" />
              </Link>
            ))
          )}
        </div>
      </section>

      {/* My Service Offers */}
      <section>
        <h2 className="text-xl font-bold text-white">
          My &quot;I Can Do This&quot; Service Offers
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {myOffers.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-500">
              You haven&apos;t posted any Service Offers yet.
            </div>
          ) : (
            myOffers.map((item, idx) => (
              <ListingCard
                key={item.id}
                listing={item}
                index={idx}
                isOwnListing
                onNegotiate={async (l) => {
                  const t = await startNegotiation(l);
                  router.push(`/messages?thread=${t.id}`);
                }}
              />
            ))
          )}
        </div>
      </section>

      {/* My Task Requests */}
      <section>
        <h2 className="text-xl font-bold text-white">
          My &quot;Need This Done&quot; Task Requests
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {myRequests.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-500">
              You haven&apos;t posted any Task Requests yet.
            </div>
          ) : (
            myRequests.map((item, idx) => (
              <ListingCard
                key={item.id}
                listing={item}
                index={idx}
                isOwnListing
                onNegotiate={async (l) => {
                  const t = await startNegotiation(l);
                  router.push(`/messages?thread=${t.id}`);
                }}
              />
            ))
          )}
        </div>
      </section>

      <PostListingModal
        open={postOpen}
        defaultKind={postKind}
        onClose={() => setPostOpen(false)}
      />
    </div>
  );
}
