"use client";

import Link from "next/link";
import { CalculatorIcon, CalendarIcon } from "@/components/icons";
import { MoneyCard } from "@/components/money-card";
import { QuickDues } from "@/components/quick-dues";
import { calculateDeadlines, calculateDues } from "@/lib/dues";
import { daysUntil, formatDate, formatTaka, toBanglaDigits } from "@/lib/format";
import { clearClaim, useSavedClaim } from "@/lib/saved-claim";

/** The visitor's own total if this phone has one, otherwise an example to play with. */
export function MyDues() {
  const claim = useSavedClaim();
  if (!claim) return <QuickDues />;

  const { retrenchment, termination } = calculateDues(claim);
  return (
    <MoneyCard
      label="আমার আনুমানিক পাওনা, কমপক্ষে"
      amount={formatTaka(retrenchment.totalPaisa)}
      note={termination ? `ধারা ২০ ধরে। ধারা ২৬ খাটলে ${formatTaka(termination.totalPaisa)}` : "ধারা ২০ ধরে"}
    >
      <Link className="button light" href="/hisab"><CalculatorIcon /> আবার হিসাব</Link>
      <button className="button clear" type="button" onClick={clearClaim}>এই ফোন থেকে মুছুন</button>
    </MoneyCard>
  );
}

function remaining(date: string): string {
  const days = daysUntil(date);
  if (days < 0) return "পার হয়েছে";
  return days === 0 ? "আজ শেষ দিন" : `${toBanglaDigits(days)} দিন বাকি`;
}

const LIMITS = [
  { key: "complaintBy", title: "মালিককে লিখিত অভিযোগ", note: "রেজিস্ট্রি ডাকে, ধারা ৩৩", length: "৩০ দিন" },
  { key: "employerPaysBy", title: "মালিক সব পাওনা দেবেন", note: "ধারা ৩০", length: "৩০ কর্মদিবস" },
  { key: "wageClaimBy", title: "শ্রম আদালতে যাওয়া", note: "বাকি বেতনের জন্য, ধারা ১৩২", length: "১২ মাস" },
] as const;

/** Real dates once the closing date is known, otherwise how long each limit is. */
export function MyDeadlines() {
  const claim = useSavedClaim();
  const dates = claim && calculateDeadlines(claim.closedOn, claim.unpaidMonths);
  return (
    <section className="card" id="somoy">
      <h2>{dates ? "আমার সময়সীমা" : "কারখানা বন্ধের পর সময়সীমা"}</h2>
      <ul className="entries">
        {LIMITS.map(({ key, title, note, length }) => (
          <li key={key}>
            <span className="badge"><CalendarIcon /></span>
            <span className="main">{title} <span className="soft">{note}</span></span>
            <span className="end">
              {dates ? formatDate(dates[key]) : length}
              {dates && <span className="soft">{remaining(dates[key])}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
