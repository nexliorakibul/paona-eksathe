"use client";

import Link from "next/link";
import { useState } from "react";
import { DuesList } from "@/components/dues-list";
import { calculateDues, validate, type DuesInput } from "@/lib/dues";
import { formatTaka, parseNumber } from "@/lib/format";

const FIELDS = [
  { name: "basic", label: "মাসের মূল বেতন", unit: "টাকা" },
  { name: "gross", label: "মাসের মোট বেতন", unit: "টাকা" },
  { name: "years", label: "চাকরি পূর্ণ", unit: "বছর" },
  { name: "unpaid", label: "বেতন বাকি", unit: "মাস" },
] as const;

/** A first estimate from whole years. The full calculator asks for dates instead. */
function estimate(values: Record<string, string>) {
  const years = parseNumber(values.years);
  if (!Number.isInteger(years) || years > 50) return null;
  const input: DuesInput = {
    joinedOn: `${2026 - years}-01-01`,
    closedOn: "2026-01-01",
    basicPaisa: Math.round(parseNumber(values.basic) * 100),
    grossPaisa: Math.round(parseNumber(values.gross) * 100),
    unpaidMonths: parseNumber(values.unpaid),
    isPermanent: true,
  };
  return validate(input).length === 0 ? calculateDues(input) : null;
}

export function QuickDues() {
  const [values, setValues] = useState<Record<string, string>>({
    basic: "৮,০০০", gross: "১৪,০০০", years: "৩", unpaid: "২",
  });
  const dues = estimate(values);

  return (
    <div className="quick">
      <div>
        <h2>দ্রুত হিসাব</h2>
        <p className="soft">নিচের সংখ্যাগুলো উদাহরণ। মুছে নিজেরটা লিখুন।</p>
      </div>
      <div className="quick-fields">
        {FIELDS.map(({ name, label, unit }) => (
          <div key={name}>
            <label htmlFor={`quick-${name}`}>{label}</label>
            <div className="unit-input">
              <input
                id={`quick-${name}`}
                inputMode="decimal"
                autoComplete="off"
                value={values[name]}
                onChange={(event) => setValues({ ...values, [name]: event.target.value })}
              />
              <span>{unit}</span>
            </div>
          </div>
        ))}
      </div>
      <div aria-live="polite">
        {dues ? (
          <>
            <DuesList dues={dues.retrenchment} years={dues.completedYears} section="ধারা ২০" notice="১ মাস" />
            <p className="quick-total">
              <span>কমপক্ষে পাওনা</span> <strong>{formatTaka(dues.retrenchment.totalPaisa)}</strong>
            </p>
            {dues.termination && (
              <p className="soft">স্থায়ী শ্রমিকের বেলায় ধারা ২৬ খাটলে {formatTaka(dues.termination.totalPaisa)}</p>
            )}
          </>
        ) : (
          <p className="quick-empty">চারটি ঘরেই সংখ্যা লিখুন। মূল বেতন মোট বেতনের চেয়ে বেশি হবে না।</p>
        )}
      </div>
      <Link className="button primary" href="/hisab">তারিখ দিয়ে পুরো হিসাব</Link>
    </div>
  );
}
