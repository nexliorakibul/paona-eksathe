"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BackIcon, PrintIcon } from "@/components/icons";
import { Letter } from "@/components/letter";
import { Message } from "@/components/message";
import { Problem } from "@/components/problem";
import { Shell } from "@/components/shell";
import { today, toBanglaDigits } from "@/lib/format";
import { viewGroup, viewLetter, type GroupView, type LetterView } from "@/lib/groups";
import { useClaimPath } from "@/lib/use-claim-path";

export function LetterPage({ id }: { id: string }) {
  const [letter, setLetter] = useState<LetterView | null>(null);
  const [group, setGroup] = useState<GroupView | null>(null);
  const [problem, setProblem] = useState<Error>();
  const path = useClaimPath(group);

  const load = useCallback(() => {
    viewLetter(id).then(setLetter, setProblem);
    // Only the path at the top needs the group, so the letter does not wait for it.
    viewGroup(id).then(setGroup, () => {});
  }, [id]);
  useEffect(() => {
    load();
    // Next.js keeps this page alive. The next visit must not print an old letter.
    return () => { setLetter(null); setProblem(undefined); };
  }, [load]);

  if (!letter?.verified) {
    const toGroup = <Link className="btn btn-line" href={`/dol/${id}`}>দলের পাতা দেখি</Link>;
    return (
      <Shell at="group" path={path}>
        {problem ? (
          <Problem title="দাবিপত্র" error={problem} onRetry={() => { setProblem(undefined); load(); }}>{toGroup}</Problem>
        ) : letter ? (
          <Message title="দাবিপত্র" action={toGroup}>এখনো কারও তথ্য যাচাই হয়নি। যাচাই হলে দাবিপত্র তৈরি হবে।</Message>
        ) : (
          <Message title="দাবিপত্র" isLoading>দাবিপত্র তৈরি হচ্ছে…</Message>
        )}
      </Shell>
    );
  }

  return (
    <Shell at="group" path={path} isDemo={letter.isDemo} hasDock>
      <div className="sheet is-top is-one">
        <div className="page-head">
          <Link className="back" href={`/dol/${id}`}><BackIcon /> দলের পাতা</Link>
          <h1>দাবিপত্র, যাচাই করা {toBanglaDigits(letter.verified.count)} জনের</h1>
          <p>
            এই চিঠি কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরে জমা দিতে হয়। মালিককে ধারা ৩৩-এর লিখিত অভিযোগ
            প্রত্যেকে আলাদা পাঠাবেন।
          </p>
        </div>
        <section className="before-print">
          <h2>জমা দেওয়ার আগে</h2>
          <ol className="stages">
            <li><h3>প্রিন্ট করুন</h3><p>প্রিন্টার না থাকলে PDF সেভ করে কম্পিউটারের দোকানে নিন।</p></li>
            <li><h3>হাতে লিখে সই দিন</h3><p>ফাঁকা ঘরে নাম, ঠিকানা ও মোবাইল নম্বর লিখুন। তালিকায় যাঁদের নাম আছে, তাঁরা সই বা টিপসই দিন।</p></li>
            <li><h3>দেখিয়ে জমা দিন</h3><p>আগে শ্রমিক সংগঠন বা আইনজীবীকে দেখান। এক কপি নিজের কাছে রাখুন।</p></li>
          </ol>
          <div className="dock">
            <button className="btn btn-next" type="button" onClick={() => window.print()}><PrintIcon /> প্রিন্ট করুন</button>
          </div>
        </section>
        <div className="tray"><Letter letter={letter} total={letter.verified} date={today()} /></div>
      </div>
    </Shell>
  );
}
