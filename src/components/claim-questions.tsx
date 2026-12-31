import type { ReactNode } from "react";
import { Strip } from "@/components/claim";
import type { Question } from "@/components/question-form";
import { readClaim, type Answers } from "@/lib/claim-form";
import { formatAmount } from "@/lib/format";
import { claimParts } from "@/lib/parts";

const PAYSLIP = [
  { key: "basic", name: "মূল", english: "Basic" },
  { key: "allowance", name: "মহার্ঘ ভাতা", english: "DA" },
  { key: "rent", name: "বাড়িভাড়া", english: "House Rent" },
  { key: "medical", name: "চিকিৎসা", english: "Medical" },
  { key: "gross", name: "মোট", english: "Gross" },
];

/** The lines of a payslip, with a note at the ones this question needs. `main` is the number to copy. */
function Payslip({ main, notes }: { main: string; notes: Record<string, string> }) {
  return (
    <section>
      <h2>বেতনের স্লিপে যেখানে দেখবেন</h2>
      <dl className="slip">
        {PAYSLIP.map(({ key, name, english }, index) => (
          <div key={key} className={key === main ? "is-it" : notes[key] && "is-plus"}>
            <dt>{name} <span lang="en">({english})</span></dt>
            <dd>{notes[key] ?? <i aria-hidden="true" style={{ width: `${68 - (index % 3) * 12}px` }} />}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Help({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2>{title}</h2><p>{children}</p></section>;
}

/** Every sum here is for a job that has ended. */
export const CLOSED_FOR_GOOD = "একেবারে বন্ধ হওয়ার তারিখ দিন। সাময়িক বন্ধ বা লে\u2011অফে নিয়ম আলাদা।";

export const JOINED_ON: Question = {
  field: "joinedOn",
  short: "যোগ দিয়েছেন",
  title: "কবে কাজে যোগ দিয়েছিলেন?",
  hint: "নিয়োগপত্র বা আইডি কার্ডে লেখা থাকতে পারে। মাস মনে না থাকলে ডিসেম্বর, তারিখ মনে না থাকলে মাসের শেষ তারিখ বেছে নিন। তাতে হিসাব বেশি দেখাবে না।",
  kind: "date",
  yearsBack: 50,
};

/** The wage questions, shared by the calculator and the group form. */
export const WAGES: Question[] = [
  {
    field: "basic",
    short: "মূল বেতন",
    title: "মাসের মূল বেতন কত টাকা?",
    hint: "বেতনের স্লিপে “মূল” বা “Basic” লেখা থাকে। মহার্ঘ ভাতা থাকলে যোগ করুন।",
    kind: "money",
    helper: <Payslip main="basic" notes={{ basic: "এই সংখ্যাটি", allowance: "থাকলে যোগ করুন" }} />,
  },
  {
    field: "gross",
    short: "মোট বেতন",
    title: "মাসের মোট বেতন কত টাকা?",
    hint: "বাড়িভাড়া, চিকিৎসা সব মিলিয়ে। ওভারটাইম বাদে।",
    kind: "money",
    helper: <Payslip main="gross" notes={{ gross: "এই সংখ্যাটি" }} />,
  },
  {
    field: "unpaid",
    short: "বেতন বাকি",
    title: "কত মাসের বেতন বাকি?",
    hint: "আধা মাস হলে ০.৫ লিখুন। বাকি না থাকলে ০।",
    kind: "months",
  },
  {
    field: "permanent",
    short: "স্থায়ী",
    title: "স্থায়ী শ্রমিক ছিলেন?",
    kind: "yes-no",
    helper: (
      <Help title="স্থায়ী কারা">
        কাজে ঢোকার ৩ মাস (কখনো ৬ মাস) পার হলে সাধারণত স্থায়ী ধরা হয়, আলাদা চিঠি না পেলেও।
        নিয়োগপত্রে লেখা থাকতে পারে।
      </Help>
    ),
  },
];

export const EPZ: Question = {
  field: "epz",
  short: "ইপিজেডের ভেতরে",
  title: "কারখানাটি কি ইপিজেডের (EPZ) ভেতরে?",
  hint: "ইপিজেডের কারখানায় আলাদা শ্রম আইন চলে।",
  kind: "yes-no",
  helper: (
    <Help title="ইপিজেড কোনগুলো">
      যেমন ঢাকা (সাভার), আদমজী (নারায়ণগঞ্জ), চট্টগ্রাম, কর্ণফুলী, কুমিল্লা, মোংলা, ঈশ্বরদী আর উত্তরা (নীলফামারী)।
      কারখানার ঠিকানায় EPZ লেখা থাকলে হ্যাঁ বলুন।
    </Help>
  ),
};

/** What the answers so far already add up to. It grows with every answer. */
export function RunningSum({ answers, closedOn }: { answers: Answers; closedOn?: string }) {
  const { input, errors } = readClaim(answers, closedOn);
  const knowsYears = !errors.joinedOn && !errors.closedOn;
  if (!knowsYears) return null;

  const { section20 } = claimParts({
    ...input,
    basicPaisa: input.basicPaisa || 0,
    grossPaisa: input.grossPaisa || 0,
    unpaidMonths: errors.unpaid ? 0 : input.unpaidMonths,
  });
  const sumOf = (kind: string) => section20.parts.find((part) => part.kind === kind)?.paisa;
  const afterBasic = errors.basic ? "মূল বেতন লিখলে" : "এক বছর পূর্ণ হয়নি";
  const rows = [
    { kind: "unpaid", name: "বাকি বেতন", later: errors.gross || errors.unpaid ? "মোট বেতন আর বাকি মাস লিখলে" : "বাকি নেই" },
    { kind: "compensation", name: "চাকরির ক্ষতিপূরণ", later: afterBasic },
    { kind: "notice", name: "নোটিশের বদলে টাকা", later: afterBasic },
  ];
  return (
    <section className="so-far">
      <h2>এ পর্যন্ত হিসাব</h2>
      <p className="so-far-sum">{formatAmount(section20.totalPaisa)} <small>টাকা, কমপক্ষে। ধারা ২০ ধরে</small></p>
      <Strip claim={section20} />
      <dl>
        {rows.map(({ kind, name, later }) => {
          const paisa = sumOf(kind);
          return (
            <div key={kind}>
              <dt><i className={`key is-${kind}`} aria-hidden="true" /> {name}</dt>
              <dd className={paisa ? "part-sum" : "soft small"}>{paisa ? formatAmount(paisa) : later}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
