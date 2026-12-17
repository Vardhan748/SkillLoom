# SkillLoom — Two-Sided Freelancing Marketplace

Built with **Next.js (App Router, TypeScript, Tailwind CSS)**, **Motion (`motion/react`)**, **Three.js**, and **Firebase (Auth + Firestore)**.

## Key Features
1. **Two Distinct Marketplace Sections**:
   - **Service Offers (`/offers` — "I Can Do This")**: Freelancers publish tasks they can deliver with a min–max price range and turnaround days.
   - **Task Requests (`/requests` — "Need This Done")**: Clients publish tasks they need built with a min–max budget range and turnaround deadline.
2. **Interactive 3D & Motion UI**:
   - **Three.js WebGL Hero (`src/components/HeroCanvas.tsx`)**: Pointer-reactive faceted core, dual orbital rings, and dynamic palette morphing between Offer mode (emerald/cyan) and Request mode (amber/rose).
   - **Motion (`motion/react`)**: Spring-animated shared `layoutId` pills, modal transitions, staggered card entrances, and live chat message animations.
3. **Firebase Auth & Real-Time Price-Negotiation Chat (`/messages`)**:
   - Supports Email/Password + Google Sign-In via Firebase Auth, and real-time Firestore chat threads (`chats/{threadId}/messages`).
   - Send structured **Price Offer Cards** inside chat (`Propose Price`) where the peer can click **Accept & Hire** or **Decline**, locking in the agreed rate and updating contract status (`Negotiating` → `Hired` → `Completed`).
   - Works immediately out of the box in **Demo Mode** (`localStorage` + 1-click Freelancer/Client account switcher) and switches automatically to **Firebase Live** once `.env.local` is populated.

## Firebase Setup
1. Copy `.env.example` to `.env.local` and fill in your Firebase Web App credentials (`NEXT_PUBLIC_FIREBASE_*`).
2. Enable **Email/Password** and **Google** providers in Firebase Authentication.
3. Create a **Cloud Firestore** database and deploy `firestore.rules`.
4. Run locally:
   ```bash
   npm run dev
   ```
