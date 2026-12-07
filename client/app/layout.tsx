import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import Link from "next/link";
import { AccountProvider } from "./(music-network)/account/AccountContext";
import Session from "./(music-network)/account/Session";
import AccountBar from "./(music-network)/AccountBar";
import Navigation from "./(music-network)/Navigation";
import PrivacyBanner from "./(music-network)/PrivacyBanner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "music-network",
  description: "A professional network for artists, producers, and music industry professionals.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-paper pb-20 text-ink">
        <AccountProvider>
          <Session />
          <Navigation />
          <PrivacyBanner />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
          <footer className="mt-8 border-t border-line bg-white/70 px-4 py-5 text-sm text-stone-600">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
              <p className="font-display text-base text-pop">music-network</p>
              <div className="flex gap-4">
                <Link href="/" className="hover:text-ink">
                  Home
                </Link>
                <Link href="/privacy" className="hover:text-ink">
                  Privacy
                </Link>
              </div>
            </div>
          </footer>
          <AccountBar />
        </AccountProvider>
      </body>
    </html>
  );
}
