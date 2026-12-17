"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Sparkles, Briefcase, DollarSign, Clock } from "lucide-react";
import { CATEGORIES, Category, ListingKind } from "@/types/marketplace";
import { useMarketplace } from "@/context/MarketplaceContext";
import { useRouter } from "next/navigation";

interface PostListingModalProps {
  open: boolean;
  defaultKind?: ListingKind;
  onClose: () => void;
  onCreated?: (kind: ListingKind) => void;
}

export function PostListingModal({
  open,
  defaultKind = "offer",
  onClose,
  onCreated,
}: PostListingModalProps) {
  const { user, createListing } = useMarketplace();
  const router = useRouter();

  const [kindOverride, setKindOverride] = useState<ListingKind | null>(null);
  const kind = kindOverride ?? defaultKind;
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Web & Fullstack");
  const [minPrice, setMinPrice] = useState("300");
  const [maxPrice, setMaxPrice] = useState("750");
  const [deliveryDays, setDeliveryDays] = useState("7");
  const [skillsText, setSkillsText] = useState("Next.js, Three.js, Motion");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleClose = () => {
    setKindOverride(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user) {
      onClose();
      router.push("/auth");
      return;
    }

    const min = Number(minPrice);
    const max = Number(maxPrice);
    const days = Number(deliveryDays);

    if (!title.trim() || !description.trim()) {
      setError("Please fill in both a title and a description.");
      return;
    }
    if (Number.isNaN(min) || Number.isNaN(max) || min <= 0 || max < min) {
      setError("Please enter a valid price range where Max >= Min > 0.");
      return;
    }

    setSubmitting(true);
    try {
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await createListing({
        kind,
        title,
        description,
        category,
        minPrice: min,
        maxPrice: max,
        deliveryDays: Number.isNaN(days) || days < 1 ? 5 : days,
        skills: skills.length > 0 ? skills : [category],
      });

      setTitle("");
      setDescription("");
      handleClose();
      onCreated?.(kind);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish listing.");
    } finally {
      setSubmitting(false);
    }
  };

  const isOffer = kind === "offer";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-slate-950 p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                  Publish to SkillLoom
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Choose whether you are offering a service or requesting a task.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Section Toggle */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setKindOverride("offer")}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  isOffer
                    ? "border-emerald-400/60 bg-emerald-500/15 text-white shadow-lg shadow-emerald-500/10"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isOffer
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">I Can Do This</p>
                  <p className="text-xs text-slate-400">Post a Service Offer</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setKindOverride("request")}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  !isOffer
                    ? "border-amber-400/60 bg-amber-500/15 text-white shadow-lg shadow-amber-500/10"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    !isOffer
                      ? "bg-amber-400 text-slate-950"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Need This Done</p>
                  <p className="text-xs text-slate-400">Post a Task Request</p>
                </div>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  {isOffer ? "Service Title" : "Task Title"}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isOffer
                      ? "e.g., I will build a 3D animated Next.js website"
                      : "e.g., Need a Three.js interactive hero + Firebase login"
                  }
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                    Turnaround (Days)
                  </label>
                  <div className="relative mt-1.5">
                    <Clock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={deliveryDays}
                      onChange={(e) => setDeliveryDays(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-900 py-2.5 pl-9 pr-4 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  {isOffer
                    ? "Your Price Range (USD)"
                    : "Your Budget Range (USD)"}
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <div className="relative">
                    <DollarSign className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="number"
                      min={1}
                      required
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="Min"
                      className="w-full rounded-xl border border-white/15 bg-slate-900 py-2.5 pl-8 pr-4 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="relative">
                    <DollarSign className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="number"
                      min={1}
                      required
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="Max"
                      className="w-full rounded-xl border border-white/15 bg-slate-900 py-2.5 pl-8 pr-4 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  Skills / Stack (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Next.js, Firebase, Three.js, Motion"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  Scope & Details
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isOffer
                      ? "Explain what's included across your min-to-max price range, deliverables, and revisions..."
                      : "Describe the task, deliverables, and what affects your final budget..."
                  }
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting}
                  type="submit"
                  className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg transition cursor-pointer disabled:opacity-60 ${
                    isOffer
                      ? "bg-emerald-500 shadow-emerald-500/20 hover:bg-emerald-400"
                      : "bg-amber-400 shadow-amber-400/20 hover:bg-amber-300"
                  }`}
                >
                  {submitting
                    ? "Publishing..."
                    : user
                    ? isOffer
                      ? "Publish Service Offer"
                      : "Publish Task Request"
                    : "Sign In to Publish"}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
