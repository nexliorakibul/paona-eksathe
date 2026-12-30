"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { myAccount, signOut, type Account } from "@/lib/groups";

/** Shown only to password accounts. Signing out would cost a worker their entry. */
export function SignOutBar({ onAdminPage = false }: { onAdminPage?: boolean }) {
  const [account, setAccount] = useState<Account>(null);

  useEffect(() => {
    // The page itself reports connection problems.
    myAccount().then(setAccount, () => {});
  }, []);

  async function leave() {
    await signOut();
    // A full page load, so nothing this account could see stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }

  if (!account) return null;
  return (
    <div className="bar-note">
      <span>{account.isDemo ? "ডেমো অ্যাকাউন্টে আছেন।" : "অ্যাকাউন্টে ঢুকেছেন।"}</span>
      {account.isAdmin && !onAdminPage && <Link href="/admin">অ্যাডমিন পাতা</Link>}
      <button className="button small" type="button" onClick={leave}>
        বের হন
      </button>
    </div>
  );
}
