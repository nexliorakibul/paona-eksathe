"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Amount, LawLine, PartRows, Strip } from "@/components/claim";
import { Fold } from "@/components/fold";
import { DeleteIcon } from "@/components/icons";
import { NearestLimit, OtherLimits } from "@/components/limits";
import { NextStepUp } from "@/components/next-up";
import { Shell } from "@/components/shell";
import { calculateDues, type DuesInput } from "@/lib/dues";
import { formatDate, formatDecimal, formatTaka, toBanglaDigits } from "@/lib/format";
import type { NextStep, Progress } from "@/lib/journey";
import { claimParts } from "@/lib/parts";
import { claimPath } from "@/lib/path";

type Props = {
  claim: DuesInput;
  group: Progress | null;
  step: NextStep;
  onDelete: () => void;
  questions: ReactNode;
};

/** Home once this phone has a calculation: how much, by when, and what to do next. */
export function MyClaim({ claim, group, step, onDelete, questions }: Props) {
  const { section20, section26 } = claimParts(claim);
  const years = calculateDues(claim).completedYears;
  const facts = [
    ["যোগ দিয়েছেন", formatDate(claim.joinedOn)],
    ["কারখানা বন্ধ", formatDate(claim.closedOn)],
    ["চাকরি", `${years > 0 ? `পূর্ণ ${toBanglaDigits(years)} বছর` : "এক বছরের কম"}, ${claim.isPermanent ? "স্থায়ী" : "অস্থায়ী"}`],
    ["মূল বেতন", formatTaka(claim.basicPaisa)],
    ["মোট বেতন", formatTaka(claim.grossPaisa)],
    ["বেতন বাকি", `${formatDecimal(claim.unpaidMonths)} মাস`],
  ];

  return (
    <Shell at="home" path={claimPath(section20.totalPaisa, group)} hasDock>
      <div className="claim">
        <section className="claim-money">
          <h1 className="claim-label">আপনার আনুমানিক পাওনা, কমপক্ষে</h1>
          <Amount paisa={section20.totalPaisa} />
          <LawLine section26={section26?.totalPaisa ?? null} />
          <Strip claim={section20} />
          <PartRows parts={section20.parts} />
        </section>
        <NearestLimit closedOn={claim.closedOn} unpaidMonths={claim.unpaidMonths} />
        <NextStepUp step={step} />
      </div>
      <div className="sheet">
        <div className="sheet-main">
          <Fold title="অন্য সময়সীমা">
            <OtherLimits closedOn={claim.closedOn} unpaidMonths={claim.unpaidMonths} />
          </Fold>
          <Fold title="যা ধরে হিসাব">
            <dl className="panel facts">
              {facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className="facts-actions">
              <Link className="btn btn-line" href="/hisab">পুরো হিসাব দেখি</Link>
              <button className="btn btn-plain" type="button" onClick={onDelete}><DeleteIcon /> এই ফোন থেকে মুছুন</button>
            </div>
            <p className="soft small">এখানে মুছলে শুধু এই ফোনের হিসাব মোছে। দলে তথ্য দিয়ে থাকলে তা মুছতে দলের পাতায় যান।</p>
          </Fold>
        </div>
        <div className="sheet-side">{questions}</div>
      </div>
    </Shell>
  );
}
