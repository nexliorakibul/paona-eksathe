"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { myAccount, signOut, type Account } from "@/lib/groups";
import { openAfresh } from "@/lib/open-afresh";

/** Shown only to password accounts. Signing out would cost a worker their entry. */
export function SignedIn({ onAdminPage = false }: { onAdminPage?: boolean }) {
  const [account, setAccount] = useState<Account>(null);

  useEffect(() => {
    // The page itself reports connection problems.
    myAccount().then(setAccount, () => {});
  }, []);

  async function leave() {
    await signOut();
    openAfresh("/login");
  }

  if (!account) return null;
  return (
    <p className="signed">
      {account.isDemo ? "ডেমো অ্যাকাউন্টে আছেন" : "অ্যাকাউন্টে ঢুকেছেন"}
      {account.isAdmin && !onAdminPage && <Link className="link" href="/admin">অ্যাডমিন পাতা</Link>}
      <button className="link" type="button" onClick={leave}>বের হোন</button>
    </p>
  );
}
