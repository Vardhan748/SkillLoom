"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Send,
  DollarSign,
  CheckCircle2,
  XCircle,
  Handshake,
  MessageSquare,
  Sparkles,
  Briefcase,
  Award,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";

function MessagesWorkspace() {
  const searchParams = useSearchParams();
  const requestedThreadId = searchParams.get("thread");

  const {
    user,
    threads,
    messagesByThread,
    subscribeThreadMessages,
    sendTextMessage,
    sendPriceOffer,
    respondToOffer,
    markContractCompleted,
  } = useMarketplace();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerAmountOverride, setOfferAmountOverride] = useState<string | null>(null);
  const [offerNote, setOfferNote] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const effectiveThreadId =
    selectedThreadId ?? requestedThreadId ?? threads[0]?.id ?? null;

  const activeThread = useMemo(
    () => threads.find((t) => t.id === effectiveThreadId) ?? threads[0] ?? null,
    [threads, effectiveThreadId]
  );

  // Subscribe to Firebase messages if live
  useEffect(() => {
    if (!activeThread) return;
    return subscribeThreadMessages(activeThread.id);
  }, [activeThread, subscribeThreadMessages]);

  const defaultOfferAmount = activeThread
    ? String(
        Math.round(
          (activeThread.listingMinPrice + activeThread.listingMaxPrice) / 2
        )
      )
    : "";
  const offerAmount = offerAmountOverride ?? defaultOfferAmount;

  const activeMessages = useMemo(
    () => (activeThread ? messagesByThread[activeThread.id] || [] : []),
    [activeThread, messagesByThread]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-white/15 bg-slate-900/70 p-10">
          <MessageSquare className="mx-auto h-10 w-10 text-cyan-400" />
          <h1 className="mt-4 text-2xl font-bold text-white">
            Sign in to negotiate &amp; chat
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Access your real-time price discussions, counter-offers, and active
            hires.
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

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !textInput.trim()) return;
    const msg = textInput;
    setTextInput("");
    await sendTextMessage(activeThread.id, msg);
  };

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    const amt = Number(offerAmount);
    if (Number.isNaN(amt) || amt <= 0) return;
    await sendPriceOffer(activeThread.id, amt, offerNote);
    setOfferNote("");
    setShowOfferForm(false);
  };

  const getPeerName = (t: typeof activeThread) => {
    if (!t) return "";
    return t.freelancerId === user.uid ? t.clientName : t.freelancerName;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid h-[calc(100vh-140px)] min-h-[580px] grid-cols-1 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/70 backdrop-blur-xl lg:grid-cols-12">
        {/* Left Thread List */}
        <aside className="flex flex-col border-b border-white/10 bg-slate-950/60 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="border-b border-white/10 p-4">
            <h1 className="text-lg font-bold text-white">
              Price Negotiations &amp; Hires
            </h1>
            <p className="text-xs text-slate-400">
              Discuss scope, send custom quotes &amp; lock contracts.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {threads.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No conversations yet. Click &quot;Hire &amp; Chat&quot; or &quot;Pitch &amp;
                Price&quot; on any listing to start negotiating!
              </div>
            ) : (
              threads.map((thread) => {
                const selected = activeThread?.id === thread.id;
                const isOffer = thread.listingKind === "offer";
                const peer =
                  thread.freelancerId === user.uid
                    ? thread.clientName
                    : thread.freelancerName;

                return (
                  <button
                    key={thread.id}
                    onClick={() => {
                      setSelectedThreadId(thread.id);
                      setOfferAmountOverride(null);
                    }}
                    className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-cyan-400/50 bg-white/10"
                        : "border-transparent bg-white/[0.02] hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-white">
                        {peer}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          thread.status === "hired"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : thread.status === "completed"
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {thread.status === "hired" && thread.agreedPrice
                          ? `Hired $${thread.agreedPrice}`
                          : thread.status}
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-300">
                      {isOffer ? (
                        <Sparkles className="h-3 w-3 shrink-0 text-emerald-400" />
                      ) : (
                        <Briefcase className="h-3 w-3 shrink-0 text-amber-400" />
                      )}
                      <span className="truncate">{thread.listingTitle}</span>
                    </p>
                    <p className="mt-1 truncate text-[11px] text-slate-500">
                      {thread.lastMessage}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Active Chat & Negotiation */}
        <section className="flex flex-col lg:col-span-8 min-h-0">
          {!activeThread ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <Handshake className="h-12 w-12 text-slate-600" />
              <p className="mt-3 text-base font-semibold text-slate-300">
                Select or start a negotiation
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Browse Service Offers or Task Requests and click &quot;Hire &amp;
                Chat&quot; or &quot;Pitch &amp; Price&quot; to begin.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/40 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-base font-bold text-white">
                      {getPeerName(activeThread)}
                    </h2>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                      Range: ${activeThread.listingMinPrice.toLocaleString()}–$
                      {activeThread.listingMaxPrice.toLocaleString()}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-400">
                    {activeThread.listingTitle}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {activeThread.status === "hired" && (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                        <Handshake className="h-3.5 w-3.5" />
                        Hired at ${activeThread.agreedPrice?.toLocaleString()}
                      </span>
                      <button
                        onClick={() => markContractCompleted(activeThread.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer"
                      >
                        <Award className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    </>
                  )}
                  {activeThread.status === "completed" && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-300 ring-1 ring-cyan-500/30">
                      <Award className="h-3.5 w-3.5" />
                      Completed · ${activeThread.agreedPrice?.toLocaleString()}
                    </span>
                  )}
                  {activeThread.status === "negotiating" && (
                    <span className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">
                      Negotiating Price
                    </span>
                  )}
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <AnimatePresence initial={false}>
                  {activeMessages.map((msg) => {
                    const isMine = msg.senderId === user.uid;

                    if (msg.type === "system") {
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex justify-center"
                        >
                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-[11px] text-slate-400">
                            {msg.text}
                          </span>
                        </motion.div>
                      );
                    }

                    if (msg.type === "price_offer") {
                      const canRespond =
                        !isMine &&
                        msg.offerStatus === "pending" &&
                        activeThread.status === "negotiating";

                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, scale: 0.96, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          className={`flex ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`w-full max-w-sm rounded-2xl border p-4 shadow-lg ${
                              msg.offerStatus === "accepted"
                                ? "border-emerald-400/50 bg-emerald-950/50"
                                : msg.offerStatus === "declined"
                                ? "border-rose-500/30 bg-slate-900/80 opacity-75"
                                : "border-cyan-400/40 bg-slate-950/90"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                                {isMine
                                  ? "Your Price Offer"
                                  : `${msg.senderName}'s Price Offer`}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  msg.offerStatus === "accepted"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : msg.offerStatus === "declined"
                                    ? "bg-rose-500/20 text-rose-300"
                                    : "bg-amber-500/20 text-amber-300"
                                }`}
                              >
                                {msg.offerStatus}
                              </span>
                            </div>

                            <p className="mt-2 font-mono text-3xl font-extrabold text-white">
                              ${msg.offerAmount?.toLocaleString()}
                            </p>

                            {msg.offerNote && (
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                                {msg.offerNote}
                              </p>
                            )}

                            {canRespond && (
                              <div className="mt-4 flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    respondToOffer(
                                      activeThread.id,
                                      msg.id,
                                      "accepted"
                                    )
                                  }
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Accept &amp; Hire
                                </button>
                                <button
                                  onClick={() =>
                                    respondToOffer(
                                      activeThread.id,
                                      msg.id,
                                      "declined"
                                    )
                                  }
                                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Decline
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? "bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 font-medium"
                              : "border border-white/10 bg-slate-800/80 text-slate-100"
                          }`}
                        >
                          {!isMine && (
                            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              {msg.senderName}
                            </p>
                          )}
                          <p>{msg.text}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Price Offer Drawer + Composer */}
              <div className="border-t border-white/10 bg-slate-950/70 p-4">
                <AnimatePresence>
                  {showOfferForm && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleSendOffer}
                      className="mb-3 overflow-hidden rounded-2xl border border-cyan-400/30 bg-slate-900 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                          Send Custom Price Proposal
                        </p>
                        <div className="flex gap-1.5">
                          {[
                            activeThread.listingMinPrice,
                            Math.round(
                              (activeThread.listingMinPrice +
                                activeThread.listingMaxPrice) /
                                2
                            ),
                            activeThread.listingMaxPrice,
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setOfferAmountOverride(String(preset))}
                              className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:bg-white/10 cursor-pointer"
                            >
                              ${preset}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div className="relative">
                          <DollarSign className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                          <input
                            type="number"
                            min={1}
                            required
                            value={offerAmount}
                            onChange={(e) => setOfferAmountOverride(e.target.value)}
                            className="w-full rounded-xl border border-white/15 bg-slate-950 py-2 pl-8 pr-3 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                            placeholder="Amount"
                          />
                        </div>
                        <input
                          type="text"
                          value={offerNote}
                          onChange={(e) => setOfferNote(e.target.value)}
                          placeholder="Scope / delivery note (optional)"
                          className="sm:col-span-2 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                        />
                      </div>

                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowOfferForm(false)}
                          className="rounded-xl px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-cyan-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer"
                        >
                          Send ${offerAmount || "0"} Offer
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSendText} className="flex items-center gap-2">
                  {activeThread.status === "negotiating" && (
                    <button
                      type="button"
                      onClick={() => setShowOfferForm((v) => !v)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                        showOfferForm
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-white/15 bg-white/5 text-cyan-300 hover:bg-white/10"
                      }`}
                    >
                      <DollarSign className="h-4 w-4" />
                      <span className="hidden sm:inline">Propose Price</span>
                    </button>
                  )}

                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Discuss requirements, timeline, or counter-offer..."
                    className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </motion.button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-400">
          Loading real-time negotiations...
        </div>
      }
    >
      <MessagesWorkspace />
    </Suspense>
  );
}
