"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "music-network-privacy-accepted";

export default function PrivacyBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem(KEY)) setVisible(true);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem(KEY, "yes");
    setVisible(false);
  };

  return (
    <div className="border-b border-[#ffb3d9] bg-[#fff0f6] px-4 py-3 text-sm text-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <p>
          music-network keeps your account, portfolio, and applications. Email and phone stay on your
          own profile.{" "}
          <Link href="/privacy" className="underline">
            Read the privacy policy
          </Link>
          .
        </p>
        <button type="button" onClick={dismiss} className="rounded-full border border-line bg-white px-3 py-1.5">
          Got it
        </button>
      </div>
    </div>
  );
}
