"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DemoNote } from "@/components/demo-note";
import { calculateDeadlines } from "@/lib/dues";
import { formatDate, formatTaka, toBanglaDigits } from "@/lib/format";
import {
  CONFIRMATIONS_NEEDED,
  confirmMember,
  deleteEntry,
  errorMessage,
  viewGroup,
  type GroupView,
  type Member,
} from "@/lib/groups";

const REFRESH_MS = 5_000;

export function GroupPage({ id }: { id: string }) {
  const [group, setGroup] = useState<GroupView | null>(null);
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState("");

  const refresh = useCallback(
    () =>
      viewGroup(id).then(
        (next) => {
          setGroup(next);
          setProblem("");
        },
        (error) => setProblem(errorMessage(error)),
      ),
    [id],
  );

  // Co-workers join from their own phones, so the page keeps itself up to date.
  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  if (!group) {
    return (
      <div className="intro">
        <h1>দলের পাতা</h1>
        <p className="lead" role="status">{problem || "দলের তথ্য আনা হচ্ছে…"}</p>
      </div>
    );
  }

  async function act(action: Promise<unknown>) {
    try {
      await action;
      await refresh();
    } catch (error) {
      setProblem(errorMessage(error));
    }
  }

  async function copyLink(code: string) {
    const link = `${window.location.origin}/jog/${code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied("লিংক কপি হয়েছে। এখন WhatsApp-এ পাঠান।");
    } catch {
      setCopied(link);
    }
  }

  const waiting = group.members.filter(
    (member) => !member.excluded && member.confirmations < CONFIRMATIONS_NEEDED,
  ).length;
  const { complaintBy } = calculateDeadlines(group.closedOn, 0);

  return (
    <>
      <div className="intro">
        {group.isDemo && <DemoNote />}
        <h1>{group.factoryName}</h1>
        <p className="lead">{group.area}। বন্ধ হয়েছে {formatDate(group.closedOn)}।</p>
      </div>
      {problem && <p className="error" role="alert">{problem}</p>}

      <section className="sum" aria-labelledby="total-title">
        <h2 id="total-title">যাচাই করা {toBanglaDigits(group.verifiedCount)} জনের পাওনা</h2>
        {group.verifiedCount === 0 ? (
          <p>সহকর্মীরা নিশ্চিত করলে এখানে মোট টাকা উঠবে।</p>
        ) : group.verifiedTotal ? (
          <>
            <p className="amount">{formatTaka(group.verifiedTotal.section20)}</p>
            <p>
              কমপক্ষে, ধারা ২০ ধরে। ধারা ২৬ খাটলে {formatTaka(group.verifiedTotal.section26)}।
            </p>
          </>
        ) : (
          <p>অন্তত ৫ জন যাচাই হলে মোট টাকা দেখা যাবে, যাতে একজনের বেতন বোঝা না যায়।</p>
        )}
        {waiting > 0 && <p className="soft">আরও {toBanglaDigits(waiting)} জনের যাচাই বাকি, তাঁদের টাকা এতে নেই।</p>}
      </section>

      <section className="stack">
        <h2 className="visually-hidden">যা করতে পারেন</h2>
        <div className="actions">
          <button className="button primary" type="button" onClick={() => copyLink(group.joinCode)}>
            লিংক কপি
          </button>
          {group.canSeeLetter && group.verifiedCount > 0 && (
            <Link className="button" href={`/dol/${group.id}/dabipotro`}>দাবিপত্র দেখুন</Link>
          )}
          <Link className="button" href={`/jog/${group.joinCode}`}>
            {group.canConfirm ? "অন্য কারও তথ্য লিখুন" : "নিজের তথ্য দিন"}
          </Link>
        </div>
        <p role="status">{copied}</p>
        {group.canSeeLetter && group.verifiedCount === 0 && <p>অন্তত একজনের তথ্য যাচাই হলে দাবিপত্র তৈরি হবে।</p>}
        <p>মালিককে লিখিত অভিযোগ পাঠান {formatDate(complaintBy)}-এর মধ্যে, রেজিস্ট্রি ডাকে। <span className="soft">ধারা ৩৩</span></p>
      </section>

      <section className="stack">
        <h2>দলে আছেন {toBanglaDigits(group.memberCount)} জন</h2>
        {group.memberCount === 0 ? (
          <p>এখনো কেউ তথ্য দেননি। আপনারটা দিয়ে শুরু করুন।</p>
        ) : (
          <p>যাঁকে নিজে চেনেন, শুধু তাঁকে নিশ্চিত করুন। {toBanglaDigits(CONFIRMATIONS_NEEDED)} জন নিশ্চিত করলে যাচাই হয়।</p>
        )}
        <ul className="list">
          {group.members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              canConfirm={group.canConfirm}
              onConfirm={() => act(confirmMember(member.id))}
              onDelete={() => {
                if (window.confirm(`${member.name}-এর তথ্য মুছে ফেলবেন? এটি ফেরানো যাবে না।`)) {
                  void act(deleteEntry(member.id));
                }
              }}
            />
          ))}
        </ul>
      </section>
    </>
  );
}

function MemberRow({ member, canConfirm, onConfirm, onDelete }: {
  member: Member;
  canConfirm: boolean;
  onConfirm: () => void;
  onDelete: () => void;
}) {
  const verified = member.confirmations >= CONFIRMATIONS_NEEDED;
  const hasButton = member.isMine || (canConfirm && !member.confirmedByMe);
  const waitingFor = CONFIRMATIONS_NEEDED - member.confirmations;
  return (
    <li>
      <span className="badge" aria-hidden="true">{firstLetter(member.name)}</span>
      <div className="main">
        {member.name}
        <span className={verified ? "note verified" : "note waiting"}>
          {verified ? "যাচাই করা" : `আরও ${toBanglaDigits(waitingFor)} জন নিশ্চিত করলে যাচাই হবে`}
        </span>
        <span className="soft">
          {toBanglaDigits(member.joinedYear)} সাল থেকে
          {member.dues && hasButton && `, কমপক্ষে ${formatTaka(member.dues.section20)}`}
        </span>
        {member.excluded && <span className="note error">অ্যাডমিন এই তথ্য মোট হিসাব ও দাবিপত্র থেকে বাদ রেখেছেন।</span>}
        {member.confirmedByMe && <span className="soft">আপনি নিশ্চিত করেছেন</span>}
      </div>
      {member.isMine ? (
        <button className="button small" type="button" onClick={onDelete} aria-label={`${member.name}-এর তথ্য মুছুন`}>
          মুছুন
        </button>
      ) : hasButton ? (
        <button className="button small" type="button" onClick={onConfirm} aria-label={`${member.name}-কে চিনি, নিশ্চিত করি`}>
          আমি চিনি
        </button>
      ) : (
        member.dues && <span className="end">{formatTaka(member.dues.section20)}</span>
      )}
    </li>
  );
}

/** "রিনা" gives "রি": a Bangla letter keeps its vowel sign. */
function firstLetter(name: string): string {
  const [first] = new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(name);
  return first.segment;
}
