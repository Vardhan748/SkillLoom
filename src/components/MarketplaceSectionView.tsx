"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Search,
  Plus,
  Sparkles,
  Briefcase,
  SlidersHorizontal,
} from "lucide-react";
import { CATEGORIES, Category, Listing, ListingKind } from "@/types/marketplace";
import { useMarketplace } from "@/context/MarketplaceContext";
import { ListingCard } from "@/components/ListingCard";
import { PostListingModal } from "@/components/PostListingModal";

interface MarketplaceSectionViewProps {
  kind: ListingKind;
}

export function MarketplaceSectionView({ kind }: MarketplaceSectionViewProps) {
  const router = useRouter();
  const { user, listings, startNegotiation } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">(
    "All"
  );
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">(
    "newest"
  );
  const [maxPriceLimit, setMaxPriceLimit] = useState<number>(3000);
  const [postOpen, setPostOpen] = useState(false);

  const isOffer = kind === "offer";

  const filtered = useMemo(() => {
    return listings
      .filter((item) => item.kind === kind)
      .filter((item) =>
        selectedCategory === "All" ? true : item.category === selectedCategory
      )
      .filter((item) => item.minPrice <= maxPriceLimit)
      .filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.authorName.toLowerCase().includes(q) ||
          item.skills.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.minPrice - b.minPrice;
        if (sortBy === "price_desc") return b.maxPrice - a.maxPrice;
        return b.createdAt - a.createdAt;
      });
  }, [listings, kind, selectedCategory, maxPriceLimit, searchQuery, sortBy]);

  const handleNegotiate = async (listing: Listing) => {
    if (!user) {
      router.push("/auth");
      return;
    }
    const thread = await startNegotiation(listing);
    router.push(`/messages?thread=${thread.id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 ${
          isOffer
            ? "border-emerald-500/25 bg-gradient-to-br from-emerald-950/50 via-slate-900/90 to-slate-950"
            : "border-amber-500/25 bg-gradient-to-br from-amber-950/40 via-slate-900/90 to-slate-950"
        }`}
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                isOffer
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
              }`}
            >
              {isOffer ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Section 1 · Talent Service Offers
                </>
              ) : (
                <>
                  <Briefcase className="h-3.5 w-3.5" />
                  Section 2 · Client Task Requests
                </>
              )}
            </span>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {isOffer
                ? '"I Can Do This Task" — Hire Specialists'
                : '"Need This Task Done" — Pitch Clients'}
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {isOffer
                ? "Browse freelancers advertising what they can deliver and their price range. Start a live chat to negotiate scope, lock a price, and hire."
                : "Browse clients asking for tasks to be completed with their budget range. Pitch your approach and negotiate the final price in real time."}
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setPostOpen(true)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-950 shadow-xl cursor-pointer ${
              isOffer
                ? "bg-emerald-400 shadow-emerald-500/20 hover:bg-emerald-300"
                : "bg-amber-400 shadow-amber-400/20 hover:bg-amber-300"
            }`}
          >
            <Plus className="h-4 w-4" />
            {isOffer ? "Post What You Can Do" : "Post a Task Request"}
          </motion.button>
        </div>
      </motion.div>

      {/* Filters Bar */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isOffer
                  ? "Search services, skills (Three.js, Next.js, Firebase)..."
                  : "Search client task requests or skills..."
              }
              className="w-full rounded-2xl border border-white/15 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {/* Price Limit & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-slate-900/80 px-3.5 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-xs text-slate-400">
                Max Min-Price:{" "}
                <strong className="font-mono text-white">
                  ${maxPriceLimit.toLocaleString()}
                </strong>
              </span>
              <input
                type="range"
                min={200}
                max={3000}
                step={50}
                value={maxPriceLimit}
                onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
                className="w-24 accent-cyan-400 cursor-pointer"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "newest" | "price_asc" | "price_desc"
                )
              }
              className="rounded-2xl border border-white/15 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Sort: Lowest Price</option>
              <option value="price_desc">Sort: Highest Price</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "text-slate-950"
                    : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`cat-pill-${kind}`}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className={`absolute inset-0 rounded-full ${
                      isOffer ? "bg-emerald-400" : "bg-amber-400"
                    }`}
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-slate-900/40 p-12 text-center">
            <p className="text-base font-medium text-slate-300">
              No {isOffer ? "service offers" : "task requests"} match those
              filters.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try widening your price limit or post a new listing right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((listing, idx) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                index={idx}
                isOwnListing={user?.uid === listing.authorId}
                onNegotiate={handleNegotiate}
              />
            ))}
          </div>
        )}
      </div>

      <PostListingModal
        open={postOpen}
        defaultKind={kind}
        onClose={() => setPostOpen(false)}
      />
    </div>
  );
}
