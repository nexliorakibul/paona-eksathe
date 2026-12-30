"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DemoNote } from "@/components/demo-note";
import { Stat } from "@/components/stat";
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
      <div className="page-head">
        <div>
          {group.isDemo && <DemoNote />}
          <h1>{group.factoryName}</h1>
          <p className="lead">{group.area}। বন্ধ হয়েছে {formatDate(group.closedOn)}।</p>
        </div>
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
      </div>
      <p role="status">{copied}</p>
      {problem && <p className="error" role="alert">{problem}</p>}

      <dl className="stats">
        {group.verifiedTotal && group.verifiedCount > 0 ? (
          <>
            <Stat
              label={`যাচাই করা ${toBanglaDigits(group.verifiedCount)} জনের পাওনা`}
              value={formatTaka(group.verifiedTotal.section20)}
              note="কমপক্ষে, ধারা ২০ ধরে"
            />
            <Stat label="ধারা ২৬ খাটলে" value={formatTaka(group.verifiedTotal.section26)} note="আগেরটির বদলে, যোগ করে নয়" />
          </>
        ) : (
          <Stat
            label="মোট পাওনা"
            value="এখনো ওঠেনি"
            note={
              group.verifiedCount === 0
                ? "সহকর্মীরা নিশ্চিত করলে এখানে মোট টাকা উঠবে।"
                : "অন্তত ৫ জন যাচাই হলে দেখা যাবে, যাতে একজনের বেতন বোঝা না যায়।"
            }
          />
        )}
        <Stat
          label="যাচাই হয়েছে"
          value={`${toBanglaDigits(group.memberCount)} জনের মধ্যে ${toBanglaDigits(group.verifiedCount)}`}
          note={waiting > 0 ? `আরও ${toBanglaDigits(waiting)} জন বাকি, তাঁদের টাকা মোটে নেই` : undefined}
        />
        <Stat label="মালিককে অভিযোগের শেষ দিন" value={formatDate(complaintBy)} note="রেজিস্ট্রি ডাকে, ধারা ৩৩" />
      </dl>

      <section className="stack">
        <h2>দলে আছেন {toBanglaDigits(group.memberCount)} জন</h2>
        {group.memberCount === 0 ? (
          <p>এখনো কেউ তথ্য দেননি। আপনারটা দিয়ে শুরু করুন।</p>
        ) : (
          <p>যাঁকে নিজে চেনেন, শুধু তাঁকে নিশ্চিত করুন। {toBanglaDigits(CONFIRMATIONS_NEEDED)} জন নিশ্চিত করলে যাচাই হয়।</p>
        )}
        <ul className="list people">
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
  const waitingFor = CONFIRMATIONS_NEEDED - member.confirmations;
  return (
    <li>
      <span className="badge" aria-hidden="true">{firstLetter(member.name)}</span>
      <div className="main">
        {member.name} <span className="soft">{toBanglaDigits(member.joinedYear)} সাল থেকে</span>
      </div>
      <div className="state">
        <span className={verified ? "chip ok" : "chip wait"}>
          {verified ? "যাচাই করা" : `আরও ${toBanglaDigits(waitingFor)} জন লাগবে`}
        </span>
        {member.confirmedByMe && <span className="soft">আপনি নিশ্চিত করেছেন</span>}
        {member.excluded && <span className="note error">অ্যাডমিন মোট হিসাব ও দাবিপত্র থেকে বাদ রেখেছেন</span>}
      </div>
      <span className="end">{member.dues && formatTaka(member.dues.section20)}</span>
      <div className="act">
        {member.isMine ? (
          <button className="button small" type="button" onClick={onDelete} aria-label={`${member.name}-এর তথ্য মুছুন`}>
            মুছুন
          </button>
        ) : (
          canConfirm && !member.confirmedByMe && (
            <button className="button small" type="button" onClick={onConfirm} aria-label={`${member.name}-কে চিনি, নিশ্চিত করি`}>
              আমি চিনি
            </button>
          )
        )}
      </div>
    </li>
  );
}

/** "রিনা" gives "রি": a Bangla letter keeps its vowel sign. */
function firstLetter(name: string): string {
  const [first] = new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(name);
  return first.segment;
}
