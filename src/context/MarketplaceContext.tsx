"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import {
  Listing,
  ListingKind,
  Category,
  ChatThread,
  ChatMessage,
  UserProfile,
} from "@/types/marketplace";
import {
  DEMO_USERS,
  SEED_LISTINGS,
  SEED_THREADS,
  SEED_MESSAGES,
} from "@/lib/seed-data";

const STORAGE_KEYS = {
  user: "skillloom_demo_user_v1",
  listings: "skillloom_listings_v1",
  threads: "skillloom_threads_v1",
  messages: "skillloom_messages_v1",
};

interface NewListingInput {
  kind: ListingKind;
  title: string;
  description: string;
  category: Category;
  minPrice: number;
  maxPrice: number;
  deliveryDays: number;
  skills: string[];
}

interface MarketplaceContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  isFirebaseLive: boolean;
  listings: Listing[];
  threads: ChatThread[];
  messagesByThread: Record<string, ChatMessage[]>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (
    name: string,
    email: string,
    password: string,
    role: "freelancer" | "client" | "both",
    headline: string
  ) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signInDemo: (demoUid?: string) => void;
  signOut: () => Promise<void>;
  createListing: (input: NewListingInput) => Promise<Listing>;
  startNegotiation: (listing: Listing) => Promise<ChatThread>;
  subscribeThreadMessages: (threadId: string) => () => void;
  sendTextMessage: (threadId: string, text: string) => Promise<void>;
  sendPriceOffer: (
    threadId: string,
    amount: number,
    note?: string
  ) => Promise<void>;
  respondToOffer: (
    threadId: string,
    messageId: string,
    decision: "accepted" | "declined"
  ) => Promise<void>;
  markContractCompleted: (threadId: string) => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

const AVATAR_GRADIENTS = [
  "from-emerald-400 to-cyan-500",
  "from-amber-400 to-rose-500",
  "from-cyan-400 to-indigo-500",
  "from-violet-400 to-fuchsia-500",
];

function pickGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [threads, setThreads] = useState<ChatThread[]>(SEED_THREADS);
  const [messagesByThread, setMessagesByThread] =
    useState<Record<string, ChatMessage[]>>(SEED_MESSAGES);

  // Initialize Auth & Data (Firebase Live OR Local Demo Engine)
  useEffect(() => {
    if (isFirebaseConfigured && auth && db) {
      const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          const userRef = doc(db!, "users", fbUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setUser(snap.data() as UserProfile);
          } else {
            const profile: UserProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split("@")[0] || "Creator",
              email: fbUser.email || "",
              role: "both",
              headline: "SkillLoom Member",
              avatarColor: pickGradient(fbUser.uid),
              rating: 5.0,
              completedJobs: 0,
            };
            await setDoc(userRef, profile);
            setUser(profile);
          }
        } else {
          setUser(null);
        }
        setAuthLoading(false);
      });

      const listingsQuery = query(
        collection(db, "listings"),
        orderBy("createdAt", "desc")
      );
      const unsubListings = onSnapshot(listingsQuery, (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing);
        setListings(docs.length > 0 ? docs : SEED_LISTINGS);
      });

      return () => {
        unsubAuth();
        unsubListings();
      };
    }

    // Local Demo Engine hydration
    queueMicrotask(() => {
      try {
        const savedUser = localStorage.getItem(STORAGE_KEYS.user);
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          setUser(DEMO_USERS[0]);
          localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(DEMO_USERS[0]));
        }

        const savedListings = localStorage.getItem(STORAGE_KEYS.listings);
        if (savedListings) {
          setListings(JSON.parse(savedListings));
        } else {
          localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(SEED_LISTINGS));
        }

        const savedThreads = localStorage.getItem(STORAGE_KEYS.threads);
        if (savedThreads) {
          setThreads(JSON.parse(savedThreads));
        } else {
          localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(SEED_THREADS));
        }

        const savedMsgs = localStorage.getItem(STORAGE_KEYS.messages);
        if (savedMsgs) {
          setMessagesByThread(JSON.parse(savedMsgs));
        } else {
          localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(SEED_MESSAGES));
        }
      } catch {
        // Fallback to in-memory seed data
      }
      setAuthLoading(false);
    });
  }, []);

  // Subscribe to Firebase user's chat threads when live
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) return;
    const threadsQuery = query(
      collection(db, "chats"),
      where("participantIds", "array-contains", user.uid)
    );
    const unsub = onSnapshot(threadsQuery, (snap) => {
      const docs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }) as ChatThread)
        .sort((a, b) => b.lastMessageAt - a.lastMessageAt);
      setThreads(docs);
    });
    return () => unsub();
  }, [user]);

  const persistDemo = useCallback(
    (
      nextListings?: Listing[],
      nextThreads?: ChatThread[],
      nextMessages?: Record<string, ChatMessage[]>
    ) => {
      if (isFirebaseConfigured) return;
      try {
        if (nextListings) {
          localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(nextListings));
        }
        if (nextThreads) {
          localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(nextThreads));
        }
        if (nextMessages) {
          localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(nextMessages));
        }
      } catch {
        // Ignore quota errors
      }
    },
    []
  );

  const signInEmail = useCallback(async (email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, password);
      return;
    }
    const existingDemo = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    const profile: UserProfile = existingDemo ?? {
      uid: `local-${email.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      name: email.split("@")[0] || "Creator",
      email,
      role: "both",
      headline: "SkillLoom Member",
      avatarColor: pickGradient(email),
      rating: 5.0,
      completedJobs: 0,
      isDemo: true,
    };
    setUser(profile);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
  }, []);

  const signUpEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      role: "freelancer" | "client" | "both",
      headline: string
    ) => {
      if (isFirebaseConfigured && auth && db) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        const profile: UserProfile = {
          uid: cred.user.uid,
          name,
          email,
          role,
          headline: headline || "SkillLoom Member",
          avatarColor: pickGradient(cred.user.uid),
          rating: 5.0,
          completedJobs: 0,
        };
        await setDoc(doc(db, "users", cred.user.uid), profile);
        setUser(profile);
        return;
      }

      const profile: UserProfile = {
        uid: `local-${Date.now()}`,
        name,
        email,
        role,
        headline: headline || "SkillLoom Creator",
        avatarColor: pickGradient(name + email),
        rating: 5.0,
        completedJobs: 0,
        isDemo: true,
      };
      setUser(profile);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
    },
    []
  );

  const signInGoogle = useCallback(async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      await signInWithPopup(auth, googleProvider);
      return;
    }
    const demo = DEMO_USERS[0];
    setUser(demo);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(demo));
  }, []);

  const signInDemo = useCallback((demoUid?: string) => {
    const found =
      DEMO_USERS.find((u) => u.uid === demoUid) ?? DEMO_USERS[0];
    setUser(found);
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(found));
    } catch {
      // ignore
    }
  }, []);

  const signOut = useCallback(async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
      setUser(null);
      return;
    }
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.user);
    } catch {
      // ignore
    }
  }, []);

  const createListing = useCallback(
    async (input: NewListingInput): Promise<Listing> => {
      if (!user) throw new Error("Please sign in to post.");
      const baseData = {
        kind: input.kind,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        minPrice: Math.min(input.minPrice, input.maxPrice),
        maxPrice: Math.max(input.minPrice, input.maxPrice),
        deliveryDays: Math.max(1, input.deliveryDays),
        skills: input.skills,
        authorId: user.uid,
        authorName: user.name,
        authorHeadline: user.headline,
        authorRating: user.rating,
        authorAvatarColor: user.avatarColor,
        status: "open" as const,
        createdAt: Date.now(),
      };

      if (isFirebaseConfigured && db) {
        const ref = await addDoc(collection(db, "listings"), baseData);
        return { id: ref.id, ...baseData };
      }

      const created: Listing = {
        id: `${input.kind}-${Date.now()}`,
        ...baseData,
      };
      setListings((prev) => {
        const next = [created, ...prev];
        persistDemo(next);
        return next;
      });
      return created;
    },
    [user, persistDemo]
  );

  const subscribeThreadMessages = useCallback((threadId: string) => {
    if (!isFirebaseConfigured || !db) return () => {};
    const msgQuery = query(
      collection(db, "chats", threadId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(msgQuery, (snap) => {
      const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ChatMessage);
      setMessagesByThread((prev) => ({ ...prev, [threadId]: msgs }));
    });
    return () => unsub();
  }, []);

  const startNegotiation = useCallback(
    async (listing: Listing): Promise<ChatThread> => {
      if (!user) throw new Error("Please sign in to negotiate or hire.");

      const existing = threads.find(
        (t) =>
          t.listingId === listing.id &&
          t.participantIds.includes(user.uid) &&
          t.participantIds.includes(listing.authorId)
      );
      if (existing) return existing;

      const isOffer = listing.kind === "offer";
      const freelancerId = isOffer ? listing.authorId : user.uid;
      const freelancerName = isOffer ? listing.authorName : user.name;
      const clientId = isOffer ? user.uid : listing.authorId;
      const clientName = isOffer ? user.name : listing.authorName;

      const initialText = isOffer
        ? `Started a hire negotiation with ${listing.authorName} for "${listing.title}" ($${listing.minPrice}–$${listing.maxPrice}).`
        : `${user.name} opened a proposal chat for "${listing.title}" (Budget: $${listing.minPrice}–$${listing.maxPrice}).`;

      const nowMs = Date.now();
      const threadPayload = {
        listingId: listing.id,
        listingTitle: listing.title,
        listingKind: listing.kind,
        listingMinPrice: listing.minPrice,
        listingMaxPrice: listing.maxPrice,
        freelancerId,
        freelancerName,
        clientId,
        clientName,
        participantIds: Array.from(new Set([freelancerId, clientId])),
        status: "negotiating" as const,
        lastMessage: initialText,
        lastMessageAt: nowMs,
        createdAt: nowMs,
      };

      if (isFirebaseConfigured && db) {
        const threadRef = await addDoc(collection(db, "chats"), threadPayload);
        await addDoc(collection(db, "chats", threadRef.id, "messages"), {
          threadId: threadRef.id,
          senderId: user.uid,
          senderName: user.name,
          type: "system",
          text: initialText,
          createdAt: nowMs,
        });
        return { id: threadRef.id, ...threadPayload };
      }

      const threadId = `thread-${nowMs}`;
      const newThread: ChatThread = { id: threadId, ...threadPayload };
      const sysMsg: ChatMessage = {
        id: `msg-${nowMs}`,
        threadId,
        senderId: user.uid,
        senderName: user.name,
        type: "system",
        text: initialText,
        createdAt: nowMs,
      };

      setThreads((prev) => {
        const next = [newThread, ...prev];
        persistDemo(undefined, next);
        return next;
      });
      setMessagesByThread((prev) => {
        const next = { ...prev, [threadId]: [sysMsg] };
        persistDemo(undefined, undefined, next);
        return next;
      });

      return newThread;
    },
    [user, threads, persistDemo]
  );

  const appendMessage = useCallback(
    async (threadId: string, msg: Omit<ChatMessage, "id">, lastSummary: string) => {
      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, "chats", threadId, "messages"), msg);
        await updateDoc(doc(db, "chats", threadId), {
          lastMessage: lastSummary,
          lastMessageAt: msg.createdAt,
        });
        return;
      }

      const createdMsg: ChatMessage = {
        ...msg,
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };

      setMessagesByThread((prev) => {
        const next = {
          ...prev,
          [threadId]: [...(prev[threadId] || []), createdMsg],
        };
        persistDemo(undefined, undefined, next);
        return next;
      });

      setThreads((prev) => {
        const next = prev
          .map((t) =>
            t.id === threadId
              ? { ...t, lastMessage: lastSummary, lastMessageAt: msg.createdAt }
              : t
          )
          .sort((a, b) => b.lastMessageAt - a.lastMessageAt);
        persistDemo(undefined, next);
        return next;
      });
    },
    [persistDemo]
  );

  const sendTextMessage = useCallback(
    async (threadId: string, text: string) => {
      if (!user || !text.trim()) return;
      const clean = text.trim();
      await appendMessage(
        threadId,
        {
          threadId,
          senderId: user.uid,
          senderName: user.name,
          type: "text",
          text: clean,
          createdAt: Date.now(),
        },
        clean
      );
    },
    [user, appendMessage]
  );

  const sendPriceOffer = useCallback(
    async (threadId: string, amount: number, note?: string) => {
      if (!user || amount <= 0) return;
      const summary = `Proposed $${amount.toLocaleString()}${note ? ` — ${note}` : ""}`;
      await appendMessage(
        threadId,
        {
          threadId,
          senderId: user.uid,
          senderName: user.name,
          type: "price_offer",
          text: "Price Proposal",
          offerAmount: amount,
          offerNote: note?.trim() || undefined,
          offerStatus: "pending",
          createdAt: Date.now(),
        },
        summary
      );
    },
    [user, appendMessage]
  );

  const respondToOffer = useCallback(
    async (
      threadId: string,
      messageId: string,
      decision: "accepted" | "declined"
    ) => {
      if (!user) return;
      const msgs = messagesByThread[threadId] || [];
      const target = msgs.find((m) => m.id === messageId);
      const amount = target?.offerAmount;
      const nowMs = Date.now();

      if (isFirebaseConfigured && db) {
        await updateDoc(doc(db, "chats", threadId, "messages", messageId), {
          offerStatus: decision,
        });
        if (decision === "accepted" && amount) {
          await updateDoc(doc(db, "chats", threadId), {
            status: "hired",
            agreedPrice: amount,
            lastMessage: `Hired at $${amount.toLocaleString()}!`,
            lastMessageAt: nowMs,
          });
          await addDoc(collection(db, "chats", threadId, "messages"), {
            threadId,
            senderId: user.uid,
            senderName: user.name,
            type: "system",
            text: `${user.name} accepted the $${amount.toLocaleString()} offer. Contract is now HIRED!`,
            createdAt: nowMs + 1,
          });
        } else {
          await addDoc(collection(db, "chats", threadId, "messages"), {
            threadId,
            senderId: user.uid,
            senderName: user.name,
            type: "system",
            text: `${user.name} declined the $${amount?.toLocaleString() ?? ""} offer. Send a counter-offer to continue negotiating.`,
            createdAt: nowMs + 1,
          });
        }
        return;
      }

      const sysMsg: ChatMessage = {
        id: `msg-${nowMs}-sys`,
        threadId,
        senderId: user.uid,
        senderName: user.name,
        type: "system",
        text:
          decision === "accepted" && amount
            ? `${user.name} accepted the $${amount.toLocaleString()} offer. Contract is now HIRED!`
            : `${user.name} declined the $${amount?.toLocaleString() ?? ""} offer. Send a counter-offer to continue negotiating.`,
        createdAt: nowMs,
      };

      setMessagesByThread((prev) => {
        const updatedList = (prev[threadId] || []).map((m) =>
          m.id === messageId ? { ...m, offerStatus: decision } : m
        );
        const next = { ...prev, [threadId]: [...updatedList, sysMsg] };
        persistDemo(undefined, undefined, next);
        return next;
      });

      setThreads((prev) => {
        const next = prev.map((t) => {
          if (t.id !== threadId) return t;
          if (decision === "accepted" && amount) {
            return {
              ...t,
              status: "hired" as const,
              agreedPrice: amount,
              lastMessage: `Hired at $${amount.toLocaleString()}!`,
              lastMessageAt: nowMs,
            };
          }
          return {
            ...t,
            lastMessage: `Offer declined — negotiating`,
            lastMessageAt: nowMs,
          };
        });
        persistDemo(undefined, next);
        return next;
      });
    },
    [user, messagesByThread, persistDemo]
  );

  const markContractCompleted = useCallback(
    async (threadId: string) => {
      if (!user) return;
      const nowMs = Date.now();
      if (isFirebaseConfigured && db) {
        await updateDoc(doc(db, "chats", threadId), {
          status: "completed",
          lastMessage: "Contract marked as completed!",
          lastMessageAt: nowMs,
        });
        await addDoc(collection(db, "chats", threadId, "messages"), {
          threadId,
          senderId: user.uid,
          senderName: user.name,
          type: "system",
          text: `${user.name} marked this contract as COMPLETED.`,
          createdAt: nowMs,
        });
        return;
      }

      const sysMsg: ChatMessage = {
        id: `msg-${nowMs}-done`,
        threadId,
        senderId: user.uid,
        senderName: user.name,
        type: "system",
        text: `${user.name} marked this contract as COMPLETED.`,
        createdAt: nowMs,
      };

      setMessagesByThread((prev) => {
        const next = {
          ...prev,
          [threadId]: [...(prev[threadId] || []), sysMsg],
        };
        persistDemo(undefined, undefined, next);
        return next;
      });

      setThreads((prev) => {
        const next = prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                status: "completed" as const,
                lastMessage: "Contract marked as completed!",
                lastMessageAt: nowMs,
              }
            : t
        );
        persistDemo(undefined, next);
        return next;
      });
    },
    [user, persistDemo]
  );

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      user,
      authLoading,
      isFirebaseLive: isFirebaseConfigured,
      listings,
      threads,
      messagesByThread,
      signInEmail,
      signUpEmail,
      signInGoogle,
      signInDemo,
      signOut,
      createListing,
      startNegotiation,
      subscribeThreadMessages,
      sendTextMessage,
      sendPriceOffer,
      respondToOffer,
      markContractCompleted,
    }),
    [
      user,
      authLoading,
      listings,
      threads,
      messagesByThread,
      signInEmail,
      signUpEmail,
      signInGoogle,
      signInDemo,
      signOut,
      createListing,
      startNegotiation,
      subscribeThreadMessages,
      sendTextMessage,
      sendPriceOffer,
      respondToOffer,
      markContractCompleted,
    ]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}
