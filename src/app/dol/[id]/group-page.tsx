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

      <section className="slip total-slip" aria-labelledby="total-title">
        <h2 id="total-title">যাচাই করা {toBanglaDigits(group.verifiedCount)} জনের পাওনা</h2>
        {group.verifiedCount === 0 ? (
          <p>সহকর্মীরা নিশ্চিত করলে এখানে মোট টাকা উঠবে।</p>
        ) : group.verifiedTotal ? (
          <>
            <p className="amount">{formatTaka(group.verifiedTotal.section20)}</p>
            <p>
              এটি কমপক্ষে, ধারা ২০ ধরে। ধারা ২৬ খাটলে {formatTaka(group.verifiedTotal.section26)}।
            </p>
          </>
        ) : (
          <p>অন্তত ৫ জন যাচাই হলে মোট টাকা দেখা যাবে, যাতে একজনের বেতন বোঝা না যায়।</p>
        )}
        {waiting > 0 && <p className="soft">আরও {toBanglaDigits(waiting)} জনের যাচাই বাকি, তাঁদের টাকা এতে নেই।</p>}
      </section>

      <section className="stack">
        <h2>সহকর্মীদের ডাকুন</h2>
        <div className="actions">
          <button className="button primary" type="button" onClick={() => copyLink(group.joinCode)}>
            লিংক কপি করুন
          </button>
          <Link className="button" href={`/jog/${group.joinCode}`}>
            {group.canConfirm ? "অন্য কারও তথ্য লিখুন" : "নিজের তথ্য দিন"}
          </Link>
        </div>
        <p role="status">{copied}</p>
        <p>মালিককে লিখিত অভিযোগ পাঠান {formatDate(complaintBy)}-এর মধ্যে, রেজিস্ট্রি ডাকে। <span className="soft">ধারা ৩৩</span></p>
      </section>

      {group.canSeeLetter && (
        <section className="stack">
          <h2>দাবিপত্র</h2>
          {group.verifiedCount > 0 ? (
            <>
              <p>যাচাই করা {toBanglaDigits(group.verifiedCount)} জনের পাওনা নিয়ে সরকারি অফিসে দেওয়ার চিঠি তৈরি আছে।</p>
              <div className="actions">
                <Link className="button" href={`/dol/${group.id}/dabipotro`}>দাবিপত্র দেখুন</Link>
              </div>
            </>
          ) : (
            <p>অন্তত একজনের তথ্য যাচাই হলে এখানে দাবিপত্র তৈরি হবে।</p>
          )}
        </section>
      )}

      <section className="stack">
        <h2>দলে আছেন {toBanglaDigits(group.memberCount)} জন</h2>
        {group.memberCount === 0 ? (
          <p>এখনো কেউ তথ্য দেননি। আপনারটা দিয়ে শুরু করুন।</p>
        ) : (
          <p>যাঁকে নিজে চেনেন, শুধু তাঁকে নিশ্চিত করুন। {toBanglaDigits(CONFIRMATIONS_NEEDED)} জন নিশ্চিত করলে যাচাই হয়।</p>
        )}
        <ul className="rows">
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
  return (
    <li>
      <div>
        <strong>{member.name}</strong>
        <p className="soft">{toBanglaDigits(member.joinedYear)} সাল থেকে</p>
        <p className={verified ? "verified" : "soft"}>
          {verified
            ? "যাচাই করা"
            : `${toBanglaDigits(CONFIRMATIONS_NEEDED)} জনের মধ্যে ${toBanglaDigits(member.confirmations)} জন নিশ্চিত করেছেন`}
        </p>
        {member.excluded && <p className="error">অ্যাডমিন এই তথ্য মোট হিসাব ও দাবিপত্র থেকে বাদ রেখেছেন।</p>}
        {member.dues && <p>কমপক্ষে {formatTaka(member.dues.section20)}</p>}
      </div>
      {member.isMine ? (
        <button className="button small" type="button" onClick={onDelete} aria-label={`${member.name}-এর তথ্য মুছুন`}>
          মুছুন
        </button>
      ) : member.confirmedByMe ? (
        <span className="soft">আপনি নিশ্চিত করেছেন</span>
      ) : (
        canConfirm && (
          <button className="button small" type="button" onClick={onConfirm} aria-label={`${member.name}-কে চিনি, নিশ্চিত করি`}>
            আমি চিনি
          </button>
        )
      )}
    </li>
  );
}
