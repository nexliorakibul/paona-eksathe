"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Amount, LawLine, PartRows, Strip } from "@/components/claim";
import { Fold } from "@/components/fold";
import { ChevronIcon, NextIcon, PeopleIcon } from "@/components/icons";
import { LimitLengths } from "@/components/limits";
import { MoneyInput, Stepper } from "@/components/number-fields";
import { Shell } from "@/components/shell";
import { validate, type DuesInput } from "@/lib/dues";
import { parseNumber } from "@/lib/format";
import type { NextStep, Progress } from "@/lib/journey";
import { claimParts } from "@/lib/parts";
import { claimPath } from "@/lib/path";
import { rememberTyped } from "@/lib/typed-at-home";

const EXAMPLE = { basic: "৮,০০০", gross: "১৪,০০০", years: "৩", unpaid: "২" };

const STEPS = [
  { title: "নিজের হিসাব দেখুন", text: "যোগ দেওয়ার তারিখ, বেতন আর কত মাস বাকি, এসব লিখলেই পাওনা দেখা যাবে।" },
  { title: "সহকর্মীদের ডাকুন", text: "একজন দল খুলে লিংক পাঠাবেন, বাকিরা যোগ দেবেন।" },
  { title: "দুজন চিনলে যাচাই", text: "দুজন সহকর্মী চিনলে একজনের তথ্য যাচাই হয়।" },
  { title: "দাবিপত্র প্রিন্ট করুন", text: "যাচাই করা সবার পাওনা এক চিঠিতে উঠবে। সই করে সরকারি অফিসে জমা দিন।" },
];

/** A first estimate from whole years. The full calculator asks for dates instead. */
function estimate({ basic, gross, years, unpaid }: typeof EXAMPLE) {
  const service = parseNumber(years);
  if (!Number.isInteger(service) || service > 50) return null;
  const input: DuesInput = {
    joinedOn: `${2026 - service}-01-01`,
    closedOn: "2026-01-01",
    basicPaisa: Math.round(parseNumber(basic) * 100),
    grossPaisa: Math.round(parseNumber(gross) * 100),
    unpaidMonths: parseNumber(unpaid),
    isPermanent: true,
  };
  return validate(input).length === 0 ? claimParts(input) : null;
}

type Props = {
  group: Progress | null;
  /** What someone who is in a group already should do next. */
  groupStep: NextStep | null;
  questions: ReactNode;
};

/** Home before this phone has a calculation of its own: change a number and see the claim change. */
export function FirstVisit({ group, groupStep, questions }: Props) {
  const [values, setValues] = useState(EXAMPLE);
  const set = (name: keyof typeof EXAMPLE) => (value: string) => {
    setValues((now) => ({ ...now, [name]: value }));
    rememberTyped(name, value === EXAMPLE[name] ? "" : value);
  };
  const result = estimate(values);
  const isExample = Object.entries(EXAMPLE).every(([name, value]) => values[name as keyof typeof EXAMPLE] === value);

  return (
    <Shell at="home" path={claimPath(null, group)} hasDock>
      <section className="claim is-try if-no-claim">
        <div className="claim-intro">
          <h1>কারখানা বন্ধ হলে আপনার কত পাওনা</h1>
          <p>শ্রম আইন ধরে হিসাব করুন। লগইন, নাম বা ফোন নম্বর লাগে না।</p>
        </div>
        <div className="claim-money" aria-live="polite">
          <h2 className="claim-label">{isExample && "উদাহরণ: "}আনুমানিক পাওনা, কমপক্ষে</h2>
          {result ? (
            <>
              <Amount paisa={result.section20.totalPaisa} />
              <LawLine section26={result.section26?.totalPaisa ?? null} />
              <Strip claim={result.section20} />
              <PartRows parts={result.section20.parts} />
            </>
          ) : (
            <>
              <p className="amount is-empty">সংখ্যা দেখে নিন</p>
              <p className="claim-law">সব ঘরে সংখ্যা লিখুন। মূল বেতন মোট বেতনের চেয়ে বেশি হবে না।</p>
            </>
          )}
        </div>
        <div className="try">
          <h2>সংখ্যা বদলে দেখুন</h2>
          <p className="soft small">এগুলো উদাহরণ। মুছে নিজেরটা লিখুন।</p>
          <div className="fields">
            <div className="field">
              <label htmlFor="quick-basic">মাসের মূল বেতন</label>
              <MoneyInput id="quick-basic" unit="টাকা" value={values.basic} onChange={set("basic")} />
            </div>
            <div className="field">
              <label htmlFor="quick-gross">মাসের মোট বেতন</label>
              <MoneyInput id="quick-gross" unit="টাকা" value={values.gross} onChange={set("gross")} />
            </div>
            <div className="field">
              <label htmlFor="quick-years">চাকরি, পূর্ণ বছর</label>
              <Stepper id="quick-years" label="চাকরির বছর" max={50} value={values.years} onChange={set("years")} />
            </div>
            <div className="field">
              <label htmlFor="quick-unpaid">বেতন বাকি, মাস</label>
              <Stepper id="quick-unpaid" label="বাকি মাস" max={60} value={values.unpaid} onChange={set("unpaid")} />
            </div>
          </div>
        </div>
        <div className="next">
          <div className="dock">
            <Link className="btn btn-next" href="/hisab">নিজের হিসাব শুরু করি <NextIcon /></Link>
          </div>
          <Link className="row-link" href={groupStep?.href ?? "/dol"}>
            <PeopleIcon />
            <span>
              <b>{groupStep?.title ?? "সবাই মিলে দাবি"}</b>
              <small>{groupStep?.text ?? "দল খুলুন, বা লিংক পেলে যোগ দিন"}</small>
            </span>
            <ChevronIcon />
          </Link>
        </div>
      </section>
      <div className="sheet if-no-claim">
        <div className="sheet-main">
          <Fold title="চার ধাপে দাবি" className="how">
            <ol className="how-steps">
              {STEPS.map(({ title, text }, index) => (
                <li key={title} className={index === 0 ? "is-now" : undefined}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </Fold>
          <Fold title="কারখানা বন্ধের পর সময়সীমা">
            <LimitLengths />
          </Fold>
        </div>
        <div className="sheet-side">{questions}</div>
      </div>
    </Shell>
  );
}
