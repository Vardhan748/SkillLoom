export type ListingKind = "offer" | "request";

export type Category =
  | "Web & Fullstack"
  | "3D & Motion"
  | "UI/UX Design"
  | "AI & Automation"
  | "Mobile Apps"
  | "Video & Content";

export const CATEGORIES: Category[] = [
  "Web & Fullstack",
  "3D & Motion",
  "UI/UX Design",
  "AI & Automation",
  "Mobile Apps",
  "Video & Content",
];

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: "freelancer" | "client" | "both";
  headline: string;
  avatarColor: string;
  rating: number;
  completedJobs: number;
  isDemo?: boolean;
}

export interface Listing {
  id: string;
  kind: ListingKind;
  title: string;
  description: string;
  category: Category;
  minPrice: number;
  maxPrice: number;
  deliveryDays: number;
  skills: string[];
  authorId: string;
  authorName: string;
  authorHeadline: string;
  authorRating: number;
  authorAvatarColor: string;
  status: "open" | "in_progress" | "completed";
  createdAt: number;
}

export type ContractStatus = "negotiating" | "hired" | "completed" | "declined";

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingKind: ListingKind;
  listingMinPrice: number;
  listingMaxPrice: number;
  freelancerId: string;
  freelancerName: string;
  clientId: string;
  clientName: string;
  participantIds: string[];
  status: ContractStatus;
  agreedPrice?: number;
  lastMessage: string;
  lastMessageAt: number;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  type: "text" | "price_offer" | "system";
  text: string;
  offerAmount?: number;
  offerNote?: string;
  offerStatus?: "pending" | "accepted" | "declined";
  createdAt: number;
}
