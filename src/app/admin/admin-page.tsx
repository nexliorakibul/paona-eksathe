"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Amount, LawLine } from "@/components/claim";
import { Message } from "@/components/message";
import { Notice, useNotice } from "@/components/notice";
import { Problem } from "@/components/problem";
import { Shell } from "@/components/shell";
import { SignedIn } from "@/components/signed-in";
import { calculateDeadlines } from "@/lib/dues";
import { daysUntil, formatAmount, formatDate, formatTaka, toBanglaDigits } from "@/lib/format";
import { errorMessage, isRefusal, setExcluded, viewAdmin, type AdminView, type FlagReason } from "@/lib/groups";
import { daysLeftText } from "@/lib/limits";

const REASONS: Record<FlagReason, string> = {
  long_unpaid: "১২ মাসের বেশি বেতন বাকি লেখা",
  high_wage: "বেতন দলের মাঝামাঝি বেতনের ৩ গুণের বেশি",
  duplicate: "একই নাম ও যোগদানের তারিখ একাধিকবার",
  many_by_one: "একজন ৫টির বেশি তথ্য লিখেছেন",
};

type Flagged = AdminView["flagged"][number];

/** Two greens in turn, the same in the strip and in the table. */
const areaColour = (index: number) => (index % 2 === 0 ? "is-unpaid" : "is-compensation");

/** Someone just left out stays in place. Otherwise a second click would land on the next person. */
function inSameOrder(before: Flagged[], next: Flagged[]): Flagged[] {
  const place = ({ id }: Flagged) => before.findIndex((entry) => entry.id === id);
  return [...next].sort((a, b) => place(a) - place(b));
}

export function AdminPage() {
  const [view, setView] = useState<AdminView | null>(null);
  const [problem, setProblem] = useState<Error>();
  const [notice, setNotice] = useNotice();

  const refresh = useCallback(
    () => viewAdmin().then(
      (next) => setView((now) => (now ? { ...next, flagged: inSameOrder(now.flagged, next.flagged) } : next)),
      setProblem,
    ),
    [],
  );
  useEffect(() => void refresh(), [refresh]);

  async function change(entry: Flagged, excluded: boolean) {
    try {
      await setExcluded(entry.id, excluded);
      await refresh();
      setNotice({
        text: `${entry.name}: ${excluded ? "হিসাব থেকে বাদ" : "হিসাবে ফিরেছে"}`,
        undo: () => void change(entry, !excluded),
      });
    } catch (error) {
      setNotice({ text: errorMessage(error), isError: true });
    }
  }

  if (!view) {
    return (
      <Shell>
        {problem ? (
          <Problem title="অ্যাডমিন" error={problem} onRetry={() => { setProblem(undefined); void refresh(); }}>
            <Link className={isRefusal(problem) ? "btn btn-next" : "btn btn-line"} href="/login">অ্যাডমিন হিসেবে প্রবেশ করুন</Link>
          </Problem>
        ) : (
          <Message title="অ্যাডমিন" isLoading>তথ্য আনা হচ্ছে…</Message>
        )}
      </Shell>
    );
  }

  const { totals, areas, groups, flagged } = view;
  const figures = [
    ["দল", `${toBanglaDigits(totals.groups)}টি`],
    ["শ্রমিক", `${toBanglaDigits(totals.members)} জন`],
    ["যাচাই করা", `${toBanglaDigits(totals.verified)} জন`],
  ];
  return (
    <Shell isDemo={groups.length > 0 && groups.every((group) => group.isDemo)}>
      <div className="claim is-admin">
        <div className="head"><h1>অ্যাডমিন</h1><SignedIn onAdminPage /></div>
        <section className="claim-money">
          <h2 className="claim-label">সব দলের যাচাই করা আনুমানিক পাওনা, কমপক্ষে</h2>
          <Amount paisa={totals.section20} />
          <LawLine section26={totals.section26} />
          <div className="areas" aria-hidden="true">
            {areas.map(({ area, section20 }, index) => section20 > 0 && (
              <div key={area} className={areaColour(index)} style={{ flexGrow: section20 }}>
                <span><b>{area}</b> {formatAmount(section20)}</span>
              </div>
            ))}
          </div>
        </section>
        <dl className="figures">
          {figures.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <div className="sheet is-one">
        <section>
          <h2>যে তথ্য আবার দেখা দরকার</h2>
          <p className="soft">
            {flagged.length === 0
              ? "এখন এমন কোনো তথ্য নেই।"
              : "এগুলো ভুল না-ও হতে পারে। প্রতিনিধির সঙ্গে কথা বলে তবেই বাদ দিন। বাদ দিলেও তথ্য মোছে না, ফিরিয়ে আনা যায়।"}
          </p>
          <ul className="review">
            {flagged.map((entry) => (
              <li key={entry.id} className={entry.excluded ? "is-out" : undefined}>
                <div>
                  <h3>{entry.name}</h3>
                  <Link href={`/dol/${entry.groupId}`}>{entry.factoryName}</Link>
                </div>
                <p className="review-sum"><small>কমপক্ষে</small> <b>{formatTaka(entry.section20)}</b></p>
                <div className="review-why">
                  {entry.reasons.map((reason) => <p key={reason}>{REASONS[reason]}</p>)}
                  {entry.excluded && <p className="error">হিসাব থেকে বাদ আছে</p>}
                </div>
                <button
                  className="btn btn-line"
                  type="button"
                  aria-label={`${entry.excluded ? "হিসাবে ফিরিয়ে আনুন" : "হিসাব থেকে বাদ দিন"}, ${entry.name}`}
                  onClick={() => change(entry, !entry.excluded)}
                >
                  {entry.excluded ? "হিসাবে ফিরিয়ে আনুন" : "হিসাব থেকে বাদ দিন"}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>সব দল</h2>
          <table className="table is-groups">
            <thead>
              <tr>
                <th scope="col">দল</th>
                <th scope="col" className="when-shut">কারখানা বন্ধ</th>
                <th scope="col">যাচাই</th>
                <th scope="col">মালিককে অভিযোগ</th>
                <th scope="col">কমপক্ষে পাওনা</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <tr key={group.id}>
                  <th scope="row"><Link href={`/dol/${group.id}`}>{group.factoryName}</Link> <small>{group.area}</small></th>
                  <td className="when-shut">{formatDate(group.closedOn)}</td>
                  <td>{toBanglaDigits(group.members)} জনে {toBanglaDigits(group.verified)} জন</td>
                  <ComplaintDay closedOn={group.closedOn} />
                  <td>{formatTaka(group.section20)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2>এলাকা ধরে</h2>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">এলাকা</th>
                <th scope="col">দল</th>
                <th scope="col">যাচাই করা</th>
                <th scope="col">কমপক্ষে পাওনা</th>
              </tr>
            </thead>
            <tbody>
              {areas.map((row, index) => (
                <tr key={row.area}>
                  <th scope="row"><i className={`key ${areaColour(index)}`} aria-hidden="true" />{row.area}</th>
                  <td>{toBanglaDigits(row.groups)}টি</td>
                  <td>{toBanglaDigits(row.verified)} জন</td>
                  <td>{formatTaka(row.section20)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/** The first limit that runs out, so an NGO can see which group to help first. */
function ComplaintDay({ closedOn }: { closedOn: string }) {
  const { complaintBy } = calculateDeadlines(closedOn, 0);
  const daysLeft = daysUntil(complaintBy);
  return (
    <td className="when-due">
      <span className={daysLeft < 0 ? "is-over" : daysLeft <= 10 ? "is-near" : undefined}>{daysLeftText(daysLeft)}</span>{" "}
      <small>{formatDate(complaintBy)}</small>
    </td>
  );
}
