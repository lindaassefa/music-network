"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "./account/AccountContext";
import * as accountClient from "./account/client";
import { displayName, roleLabel } from "./format";

export default function AccountBar() {
  const router = useRouter();
  const { currentUser, setCurrentUser, ready } = useAccountContext();

  const signOut = async () => {
    await accountClient.signout();
    setCurrentUser(null);
    router.push("/");
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center gap-2 px-4 py-3">
        {ready && currentUser ? (
          <>
            <Link href="/profile" className="mr-auto rounded-full px-3 py-2 text-sm text-ink hover:bg-[#ffe0f1]">
              {displayName(currentUser)}
              <span className="ml-2 text-stone-500">{roleLabel(currentUser.role)}</span>
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="rounded-full bg-pop px-4 py-2 text-sm font-medium text-white hover:bg-[#e05500]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
