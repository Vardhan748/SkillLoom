import type { Metadata } from "next";
import "./globals.css";
import { MarketplaceProvider } from "@/context/MarketplaceContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "SkillLoom — Two-Sided Freelance & Task Marketplace",
  description:
    "Post services you can deliver with a price range, or request tasks you need done with a budget range. Negotiate prices in real time and hire seamlessly.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-[#06080f] text-slate-100 selection:bg-cyan-400 selection:text-slate-950">
        <MarketplaceProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-white/10 bg-slate-950/60 py-8 text-center text-xs text-slate-500">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p>
                SkillLoom — Built with Next.js, MotionJS, Three.js & Firebase
              </p>
              <p>
                Dual Marketplace: Service Offers (&quot;I Can Do This&quot;) &amp; Task
                Requests (&quot;Need This Done&quot;)
              </p>
            </div>
          </footer>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
