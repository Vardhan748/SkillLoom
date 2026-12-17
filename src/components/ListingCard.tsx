"use client";

import { motion } from "motion/react";
import {
  Clock,
  MessageSquareText,
  Sparkles,
  Star,
  Briefcase,
  Handshake,
} from "lucide-react";
import { Listing } from "@/types/marketplace";

interface ListingCardProps {
  listing: Listing;
  index?: number;
  isOwnListing?: boolean;
  onNegotiate: (listing: Listing) => void;
}

export function ListingCard({
  listing,
  index = 0,
  isOwnListing = false,
  onNegotiate,
}: ListingCardProps) {
  const isOffer = listing.kind === "offer";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.05, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4 }}
      className={`group relative flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-colors ${
        isOffer
          ? "border-emerald-500/20 bg-slate-900/75 hover:border-emerald-400/45"
          : "border-amber-500/20 bg-slate-900/75 hover:border-amber-400/45"
      }`}
    >
      {/* Top Glow Bar */}
      <div
        className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent ${
          isOffer ? "via-emerald-400/60" : "via-amber-400/60"
        } to-transparent opacity-70`}
      />

      <div>
        {/* Section & Category Badges */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ${
              isOffer
                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
            }`}
          >
            {isOffer ? (
              <>
                <Sparkles className="h-3 w-3" />I Can Do This
              </>
            ) : (
              <>
                <Briefcase className="h-3 w-3" />
                Need This Done
              </>
            )}
          </span>

          <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
            {listing.category}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-lg font-semibold leading-snug text-white group-hover:text-slate-50">
          {listing.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
          {listing.description}
        </p>

        {/* Skills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {listing.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-xs text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Price Range + Author + CTA */}
      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              {isOffer ? "Service Price Range" : "Client Budget Range"}
            </p>
            <p
              className={`mt-0.5 font-mono text-xl font-bold tracking-tight ${
                isOffer ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              ${listing.minPrice.toLocaleString()} – $
              {listing.maxPrice.toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>{listing.deliveryDays}d turnaround</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${listing.authorAvatarColor} text-xs font-bold text-slate-950 shadow-md`}
            >
              {listing.authorName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {listing.authorName}
              </p>
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span>{listing.authorRating.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {isOwnListing ? (
            <span className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300">
              Your Post
            </span>
          ) : (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => onNegotiate(listing)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isOffer
                  ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
                  : "bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/20 hover:bg-amber-300"
              }`}
            >
              {isOffer ? (
                <>
                  <Handshake className="h-3.5 w-3.5" />
                  Hire & Chat
                </>
              ) : (
                <>
                  <MessageSquareText className="h-3.5 w-3.5" />
                  Pitch & Price
                </>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
