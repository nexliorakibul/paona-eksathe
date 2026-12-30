"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DemoNote } from "@/components/demo-note";
import { MoneyCard } from "@/components/money-card";
import { SignOutBar } from "@/components/sign-out-bar";
import { Stat } from "@/components/stat";
import { formatAmount, formatDate, formatTaka, toBanglaDigits } from "@/lib/format";
import { errorMessage, setExcluded, viewAdmin, type AdminView, type FlagReason } from "@/lib/groups";

const REASONS: Record<FlagReason, string> = {
  long_unpaid: "১২ মাসের বেশি বেতন বাকি লেখা",
  high_wage: "বেতন দলের মাঝামাঝি বেতনের ৩ গুণের বেশি",
  duplicate: "একই নাম ও যোগদানের তারিখ একাধিকবার",
  many_by_one: "একজন ৫টির বেশি তথ্য লিখেছেন",
};

export function AdminPage() {
  const [view, setView] = useState<AdminView | null>(null);
  const [problem, setProblem] = useState("");

  const refresh = useCallback(
    () => viewAdmin().then(setView, (error) => setProblem(errorMessage(error))),
    [],
  );
  useEffect(() => void refresh(), [refresh]);

  async function toggle(id: string, excluded: boolean) {
    setProblem("");
    try {
      await setExcluded(id, excluded);
      await refresh();
    } catch (error) {
      setProblem(errorMessage(error));
    }
  }

  if (!view) {
    return (
      <div className="intro stack">
        <h1>অ্যাডমিন</h1>
        <p className="lead" role="status">{problem || "তথ্য আনা হচ্ছে…"}</p>
        {problem && <p><Link href="/login">অ্যাডমিন হিসেবে প্রবেশ করুন</Link></p>}
      </div>
    );
  }

  const { totals, areas, groups, flagged } = view;
  return (
    <>
      <div className="page-head">
        <div>
        {groups.length > 0 && groups.every((group) => group.isDemo) && <DemoNote />}
        <h1>অ্যাডমিন</h1>
        </div>
        <SignOutBar onAdminPage />
      </div>
      {problem && <p className="error" role="alert">{problem}</p>}

      <MoneyCard
        label="সব দলের যাচাই করা পাওনা"
        amount={formatTaka(totals.section20)}
        note={`কমপক্ষে, ধারা ২০ ধরে। ধারা ২৬ খাটলে ${formatTaka(totals.section26)}`}
      />

      <dl className="stats">
        <Stat label="দল" value={`${toBanglaDigits(totals.groups)}টি`} />
        <Stat
          label="শ্রমিক"
          value={`${toBanglaDigits(totals.members)} জন`}
          note={`${toBanglaDigits(totals.verified)} জন যাচাই করা`}
        />
      </dl>

      <section className="stack">
        <h2>যে তথ্য আবার দেখা দরকার</h2>
        <p>এগুলো ভুল না-ও হতে পারে। প্রতিনিধির সঙ্গে কথা বলে তবেই বাদ দিন। বাদ দিলেও তথ্য মোছে না, ফিরিয়ে আনা যায়।</p>
        {flagged.length === 0 && <p>এখন এমন কোনো তথ্য নেই।</p>}
        <ul className="list">
          {flagged.map((entry) => (
            <li key={entry.id}>
              <div className="main">
                {entry.name}
                <p className="note"><Link href={`/dol/${entry.groupId}`}>{entry.factoryName}</Link></p>
                {entry.reasons.map((reason) => <p className="note" key={reason}>{REASONS[reason]}</p>)}
                <p className="soft">কমপক্ষে {formatTaka(entry.section20)}</p>
                {entry.excluded && <p className="note error">হিসাব থেকে বাদ আছে</p>}
              </div>
              <button
                className="button small"
                type="button"
                onClick={() => toggle(entry.id, !entry.excluded)}
                aria-label={`${entry.name}: ${entry.excluded ? "হিসাবে ফিরিয়ে আনুন" : "হিসাব থেকে বাদ দিন"}`}
              >
                {entry.excluded ? "ফিরিয়ে আনুন" : "হিসাব থেকে বাদ দিন"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="split">
      <section className="stack">
        <h2>সব দল</h2>
        <ul className="list">
          {groups.map((group) => (
            <li key={group.id}>
              <div className="main">
                <Link href={`/dol/${group.id}`}>{group.factoryName}</Link>
                <span className="soft">{group.area}, বন্ধ {formatDate(group.closedOn)}</span>
                <span className="soft">
                  {toBanglaDigits(group.members)} জনের মধ্যে {toBanglaDigits(group.verified)} জন যাচাই করা
                </span>
              </div>
              <span className="end">{formatTaka(group.section20)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="stack">
        <h2>এলাকা ধরে</h2>
        <div className="scroll" role="region" aria-label="এলাকা ধরে মোট" tabIndex={0}>
          <table className="plain">
            <thead>
              <tr>
                <th scope="col">এলাকা</th>
                <th scope="col" className="number">দল</th>
                <th scope="col" className="number">যাচাই করা</th>
                <th scope="col" className="number">টাকা</th>
              </tr>
            </thead>
            <tbody>
              {areas.map((row) => (
                <tr key={row.area}>
                  <th scope="row">{row.area}</th>
                  <td className="number">{toBanglaDigits(row.groups)}</td>
                  <td className="number">{toBanglaDigits(row.verified)}</td>
                  <td className="number">{formatAmount(row.section20)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </div>
    </>
  );
}
