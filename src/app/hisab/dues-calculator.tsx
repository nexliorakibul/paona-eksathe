"use client";

import Link from "next/link";
import { useRef, useState, type RefObject } from "react";
import { joinedStep, wageSteps } from "@/components/claim-steps";
import { DuesList } from "@/components/dues-list";
import { DateField, YesNoField } from "@/components/fields";
import { ChevronIcon, PeopleIcon } from "@/components/icons";
import { MoneyCard } from "@/components/money-card";
import { StepForm, type Step } from "@/components/step-form";
import { CHOOSE, readClaim, type FormErrors } from "@/lib/claim-form";
import { calculateDeadlines, calculateDues, type Deadlines, type Dues } from "@/lib/dues";
import { formatDate, formatTaka } from "@/lib/format";
import { saveClaim } from "@/lib/saved-claim";

type Outcome = { kind: "epz" } | { kind: "dues"; dues: Dues; deadlines: Deadlines };

const steps = (errors: FormErrors): Step[] => [
  {
    field: "epz",
    short: "EPZ কি না",
    question: <YesNoField name="epz" legend="কারখানাটি কি EPZ-এর ভেতরে?" error={errors.epz} />,
  },
  joinedStep(errors),
  {
    field: "closedOn",
    short: "কারখানা বন্ধের তারিখ",
    question: <DateField name="closedOn" label="কারখানা কবে বন্ধ হয়েছে?" yearsBack={10} error={errors.closedOn} />,
  },
  ...wageSteps(errors),
];

function validate(data: FormData): FormErrors {
  const { errors } = readClaim(data);
  if (!data.get("epz")) errors.epz = CHOOSE;
  return errors;
}

export function DuesCalculator() {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  function showOutcome(next: Outcome) {
    setOutcome(next);
    // The heading exists only after React has rendered the result.
    requestAnimationFrame(() => {
      resultRef.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  function stopForEpz(field: string, data: FormData): boolean {
    if (field !== "epz" || data.get("epz") !== "yes") return false;
    showOutcome({ kind: "epz" });
    return true;
  }

  function finish(data: FormData) {
    const { input } = readClaim(data);
    saveClaim(input);
    showOutcome({
      kind: "dues",
      dues: calculateDues(input),
      deadlines: calculateDeadlines(input.closedOn, input.unpaidMonths),
    });
  }

  return (
    <>
      <StepForm
        title="আমার পাওনার হিসাব"
        steps={steps}
        validate={validate}
        onAnswer={stopForEpz}
        onDone={finish}
        submitLabel="হিসাব দেখুন"
        hidden={outcome !== null}
      >
        <p className="soft">যা লিখেছেন তা আপনার ফোনেই থাকবে, কোথাও পাঠানো হবে না।</p>
      </StepForm>

      {outcome?.kind === "epz" && (
        <div className="card narrow stack">
          <h2 className="title" ref={resultRef} tabIndex={-1}>EPZ-এর জন্য আলাদা আইন</h2>
          <p>
            EPZ-এর কারখানায় বাংলাদেশ ইপিজেড শ্রম আইন চলে। এখানে হিসাব দেখালে ভুল হতে পারে।
            আপনার EPZ-এর BEPZA অফিসে যোগাযোগ করুন।
          </p>
          <button className="button" type="button" onClick={() => setOutcome(null)}>উত্তর বদলান</button>
        </div>
      )}
      {outcome?.kind === "dues" && (
        <Result {...outcome} headingRef={resultRef} onEdit={() => setOutcome(null)} />
      )}
    </>
  );
}

type ResultProps = {
  dues: Dues;
  deadlines: Deadlines;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onEdit: () => void;
};

function Result({ dues, deadlines, headingRef, onEdit }: ResultProps) {
  return (
    <div className="split">
      <div>
        <MoneyCard
          headingRef={headingRef}
          label="আপনার আনুমানিক পাওনা, কমপক্ষে"
          amount={formatTaka(dues.retrenchment.totalPaisa)}
          note="কাজ না থাকায় ছাঁটাই ধরলে, ধারা ২০"
        >
          <Link className="button light" href="/dol"><PeopleIcon /> সহকর্মীদের সঙ্গে দাবি</Link>
          <button className="button clear" type="button" onClick={onEdit}>উত্তর বদলান</button>
        </MoneyCard>
      <div className="stack">
        <DuesList dues={dues.retrenchment} years={dues.completedYears} section="ধারা ২০" notice="১ মাস" />
        {dues.termination ? (
          <>
            <details className="more">
              <summary>
                <span className="main">
                  ধারা ২৬ খাটলে <span className="soft">মালিক নোটিশ ছাড়া চাকরির অবসান করলে</span>
                </span>
                <span className="end">{formatTaka(dues.termination.totalPaisa)}</span>
                <ChevronIcon />
              </summary>
              <DuesList dues={dues.termination} years={dues.completedYears} section="ধারা ২৬" notice="১২০ দিন" />
            </details>
            <p>কোন ধারা খাটবে তা এই হিসাব ঠিক করে না, তাই দুটিই দেখানো হলো।</p>
          </>
        ) : (
          <p>স্থায়ী শ্রমিক না হলে ধারা ২৬-এর নিয়ম আলাদা। শ্রমিক সংগঠনের পরামর্শ নিন।</p>
        )}
        {dues.completedYears === 0 && <p>এক বছর পূর্ণ না হওয়ায় ক্ষতিপূরণ ধরা হয়নি।</p>}
        {dues.gratuityMayBeHigher && (
          <p>কারখানায় গ্র্যাচুইটি চালু থাকলে আপনার ক্ষতিপূরণ এর চেয়ে বেশি হতে পারে।</p>
        )}
        <p>জমা ছুটি, বোনাস ও প্রভিডেন্ট ফান্ডের টাকা এখানে ধরা হয়নি। সেগুলো আলাদা চাইবেন।</p>
      </div>

      </div>
      <aside>
      <section className="stack">
        <h2>আপনার সময়সীমা</h2>
        <dl className="list">
          <div>
            <dt>মালিককে লিখিত অভিযোগ <span className="soft">রেজিস্ট্রি ডাকে, ধারা ৩৩</span></dt>
            <dd>{formatDate(deadlines.complaintBy)}</dd>
          </div>
          <div>
            <dt>মালিক সব পাওনা দেবেন <span className="soft">প্রায়, সরকারি ছুটিতে পেছাবে। ধারা ৩০</span></dt>
            <dd>{formatDate(deadlines.employerPaysBy)}</dd>
          </div>
          <div>
            <dt>শ্রম আদালতে যাওয়া <span className="soft">এর আগেই, বাকি বেতনের জন্য। ধারা ১৩২</span></dt>
            <dd>{formatDate(deadlines.wageClaimBy)}</dd>
          </div>
        </dl>
        <p>বিনা খরচে শ্রমিক হেল্পলাইন: <a href="tel:16357">১৬৩৫৭</a></p>
      </section>
      </aside>
    </div>
  );
}
