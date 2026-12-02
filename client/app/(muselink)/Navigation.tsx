"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccountContext } from "./account/AccountContext";

const item = "rounded-full px-3 py-1.5 text-sm transition";

export default function Navigation() {
  const pathname = usePathname();
  const { currentUser } = useAccountContext();

  const links = [
    { href: "/", label: "Home" },
    { href: "/search", label: "Search" },
    { href: "/discover", label: "Discover" },
    { href: "/opportunities", label: "Opportunities" },
  ];
  if (currentUser?.role === "PRODUCER") {
    links.push({ href: "/opportunities/new", label: "New opportunity" });
  }
  if (currentUser?.role === "INDUSTRY") {
    links.push({ href: "/opportunities/new", label: "Post opportunity" });
  }
  if (currentUser) {
    links.push({ href: "/applications", label: "Applications" });
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 py-3">
        <Link href="/" className="mr-1 shrink-0 font-display text-2xl tracking-tight text-pop">
          MuseLink
        </Link>
        <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className={`${item} ${pathname === link.href ? "bg-accent text-white" : "text-ink hover:bg-[#ffe0f1]"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
