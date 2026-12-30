"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Letter } from "@/components/letter";
import { today } from "@/lib/format";
import { errorMessage, viewLetter, type LetterView } from "@/lib/groups";

export function LetterPage({ id }: { id: string }) {
  const [letter, setLetter] = useState<LetterView | null>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    viewLetter(id).then(setLetter, (error) => setProblem(errorMessage(error)));
  }, [id]);

  const back = <Link href={`/dol/${id}`}>দলের পাতায় ফিরুন</Link>;

  if (!letter?.verified) {
    return (
      <div className="intro stack">
        <h1>দাবিপত্র</h1>
        <p className="lead" role="status">
          {problem || (letter ? "এখনো কারও তথ্য যাচাই হয়নি। যাচাই হলে দাবিপত্র তৈরি হবে।" : "দাবিপত্র তৈরি হচ্ছে…")}
        </p>
        <p>{back}</p>
      </div>
    );
  }

  return (
    <>
      <div className="intro stack no-print">
        <h1>দাবিপত্র</h1>
        <ol className="steps">
          <li>প্রিন্ট করুন। প্রিন্টার না থাকলে PDF সেভ করে কম্পিউটারের দোকানে নিন।</li>
          <li>ফাঁকা ঘরে হাতে নাম, ঠিকানা ও মোবাইল নম্বর লিখুন। তালিকায় যাঁদের নাম আছে, তাঁরা সই বা টিপসই দিন।</li>
          <li>শ্রমিক সংগঠন বা আইনজীবীকে দেখিয়ে জমা দিন। এক কপি নিজের কাছে রাখুন।</li>
        </ol>
        <div className="actions">
          <button className="button primary" type="button" onClick={() => window.print()}>
            প্রিন্ট করুন
          </button>
        </div>
        <p>এই চিঠি সরকারি অফিসের জন্য। মালিককে ধারা ৩৩-এর লিখিত অভিযোগ আলাদা করে পাঠাতে হয়।</p>
        <p>{back}</p>
      </div>
      <Letter letter={letter} total={letter.verified} date={today()} />
    </>
  );
}
