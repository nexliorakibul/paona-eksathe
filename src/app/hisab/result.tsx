"use client";

import type { ReactNode } from "react";
import { Amount, Strip } from "@/components/claim";
import { NearestLimit, OtherLimits } from "@/components/limits";
import { NextStepUp } from "@/components/next-up";
import { Shell } from "@/components/shell";
import { calculateDues, type DuesInput } from "@/lib/dues";
import { formatAmount, formatTaka } from "@/lib/format";
import type { GroupView } from "@/lib/groups";
import { selfIn, type NextStep } from "@/lib/journey";
import { claimParts, type ClaimParts, type Part } from "@/lib/parts";
import { claimPath } from "@/lib/path";

type Props = {
  claim: DuesInput;
  group: GroupView | null;
  step: NextStep;
  onEdit: () => void;
};

export function Result({ claim, group, step, onEdit }: Props) {
  const dues = calculateDues(claim);
  const { section20, section26 } = claimParts(claim);
  // A change here stays on this phone. The group keeps what was sent when joining.
  const inGroup = group && selfIn(group)?.dues?.section20;

  return (
    <Shell at="claim" path={claimPath(section20.totalPaisa, group)} hasDock>
      <div className="claim">
        <section className="claim-money">
          <div className="head">
            <h1 className="claim-label" tabIndex={-1}>আপনার আনুমানিক পাওনা, কমপক্ষে</h1>
            <button className="link" type="button" onClick={onEdit}>উত্তর বদলান</button>
          </div>
          <Amount paisa={section20.totalPaisa} />
          {!group?.isDemo && inGroup != null && inGroup !== section20.totalPaisa && (
            <p className="note">
              দলে আপনার আগের হিসাবই আছে, {formatTaka(inGroup)}। বদলাতে হলে দলের পাতায় নিজের তথ্য মুছে আবার যোগ দিন। তখন দুজনকে আবার নিশ্চিত করতে হবে।
            </p>
          )}
          <div className="scale">
            <LawStrip title="ধারা ২০: কাজ না থাকায় ছাঁটাই ধরলে" claim={section20} scale={section26 ?? section20} />
            {section26 && (
              <LawStrip title="ধারা ২৬: মালিক নোটিশ ছাড়া চাকরির অবসান করলে" claim={section26} scale={section26} />
            )}
          </div>
        </section>
        <NearestLimit closedOn={claim.closedOn} unpaidMonths={claim.unpaidMonths} />
        <NextStepUp step={step} />
      </div>
      <div className="sheet">
        <div className="sheet-main">
          <LawTable section20={section20} section26={section26} />
          <section>
            <h2>এই হিসাবে যা নেই</h2>
            <ul className="notes">
              {dues.completedYears === 0 && (
                <li>এক বছর পূর্ণ হয়নি, তাই ক্ষতিপূরণ ধরা হয়নি। তবে বন্ধের আগের ১২ মাসে ২৪০ দিন কাজ করে থাকলে আইনে এক বছর ধরা হয় (ধারা ১৪), তখন ক্ষতিপূরণ চাইতে পারেন।</li>
              )}
              {!dues.termination && <li>স্থায়ী শ্রমিক না হলে ধারা ২৬-এর নিয়ম আলাদা। শ্রমিক সংগঠনের পরামর্শ নিন।</li>}
              <li>মালিক আগে লিখিত নোটিশ দিয়ে থাকলে নোটিশের বদলে টাকা কমবে বা থাকবে না।</li>
              {dues.termination && (
                <li>বেতন মাসিক না হলে (পিস রেট বা দৈনিক) নোটিশের টাকা ধারা ২৬ ধরে ১২০ নয়, ৬০ দিনের।</li>
              )}
              <li>জমা ছুটি, ওভারটাইম, বোনাস ও প্রভিডেন্ট ফান্ডের টাকা এখানে ধরা হয়নি। সেগুলো আলাদা চাইবেন।</li>
              {dues.gratuityMayBeHigher && (
                <li>কারখানায় গ্র্যাচুইটি চালু থাকলে আপনার ক্ষতিপূরণ এর চেয়ে বেশি হতে পারে।</li>
              )}
            </ul>
          </section>
        </div>
        <div className="sheet-side">
          <section>
            <h2>অন্য সময়সীমা</h2>
            <OtherLimits closedOn={claim.closedOn} unpaidMonths={claim.unpaidMonths} />
          </section>
        </div>
      </div>
    </Shell>
  );
}

function LawStrip({ title, claim, scale }: { title: string; claim: ClaimParts; scale: ClaimParts }) {
  return (
    <div>
      <p>{title} <b>{formatTaka(claim.totalPaisa)}</b></p>
      <Strip claim={claim} scalePaisa={scale.totalPaisa} />
    </div>
  );
}

/** Both sections side by side with equal weight: the app does not know which one applies. */
function LawTable({ section20, section26 }: { section20: ClaimParts; section26: ClaimParts | null }) {
  // Section 26 has every part that section 20 has, and sometimes one more.
  const rows = (section26 ?? section20).parts;
  const inSection20 = ({ kind }: Part) => section20.parts.find((part) => part.kind === kind);
  const how = (part: Part): ReactNode => {
    const other = inSection20(part);
    if (!section26 || other?.length === part.length) return part.sum;
    return other ? `ধারা ২০-এ ${other.length}, ধারা ২৬-এ ${part.length}` : `ধারা ২৬-এ ${part.length}`;
  };
  return (
    <section>
      <h2>{section26 ? "দুই ধারার হিসাব" : "ধারা ২০-এর হিসাব"}</h2>
      {section26 && <p className="soft">কোন ধারা খাটবে তা এই হিসাব ঠিক করে না, তাই দুটিই দেখানো হলো। অঙ্ক দুটি বিকল্প, যোগ করার নয়।</p>}
      <table className="sums">
        <thead>
          <tr>
            <th scope="col">কীসের টাকা</th>
            <th scope="col">ধারা ২০</th>
            {section26 && <th scope="col">ধারা ২৬</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((part) => (
            <tr key={part.kind}>
              <th scope="row">
                <i className={`key is-${part.kind}`} aria-hidden="true" />{part.name}
                <small>{how(part)}{part.kind === "unpaid" && `, ${part.law}`}</small>
              </th>
              <td>{formatAmount(inSection20(part)?.paisa ?? 0)}</td>
              {section26 && <td>{formatAmount(part.paisa)}</td>}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">মোট, কমপক্ষে</th>
            <td>{formatAmount(section20.totalPaisa)}</td>
            {section26 && <td>{formatAmount(section26.totalPaisa)}</td>}
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
