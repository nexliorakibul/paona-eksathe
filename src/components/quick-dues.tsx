"use client";

import Link from "next/link";
import { useState } from "react";
import { CalculatorIcon } from "@/components/icons";
import { MoneyCard } from "@/components/money-card";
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

/** Shown until this phone has a calculation of its own. */
export function QuickDues() {
  const [values, setValues] = useState<Record<string, string>>({
    basic: "৮,০০০", gross: "১৪,০০০", years: "৩", unpaid: "২",
  });
  const dues = estimate(values);

  return (
    <>
      <MoneyCard
        label="দ্রুত হিসাব, কমপক্ষে পাওনা"
        amount={dues ? formatTaka(dues.retrenchment.totalPaisa) : "সংখ্যা দেখে নিন"}
        note={
          dues?.termination
            ? `ধারা ২০ ধরে। ধারা ২৬ খাটলে ${formatTaka(dues.termination.totalPaisa)}`
            : "মূল বেতন মোট বেতনের চেয়ে বেশি হবে না।"
        }
      >
        <Link className="button light" href="/hisab"><CalculatorIcon /> নিজের পুরো হিসাব</Link>
      </MoneyCard>
      <section className="card">
        <h2>সংখ্যা বদলে দেখুন</h2>
        <p className="soft">এগুলো উদাহরণ। মুছে নিজেরটা লিখুন।</p>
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
      </section>
    </>
  );
}
