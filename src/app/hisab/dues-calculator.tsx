"use client";

import { useRef, useState, type FormEvent } from "react";
import { DuesSlip } from "@/components/dues-slip";
import { TextField, WageFields, YesNoField } from "@/components/fields";
import { CHOOSE, focusFirstError, readClaim, type FormErrors } from "@/lib/claim-form";
import { calculateDeadlines, calculateDues, type Deadlines, type Dues } from "@/lib/dues";
import { formatDate, toBanglaDigits } from "@/lib/format";

type Outcome = { kind: "epz" } | { kind: "dues"; dues: Dues; deadlines: Deadlines };

export function DuesCalculator() {
  const [errors, setErrors] = useState<FormErrors>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  function showOutcome(next: Outcome) {
    setErrors({});
    setOutcome(next);
    // The heading exists only after React has rendered the result.
    requestAnimationFrame(() => {
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView({ block: "start" });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("epz") === "yes") return showOutcome({ kind: "epz" });

    const { input, errors: found } = readClaim(data);
    if (!data.get("epz")) found.epz = CHOOSE;
    if (focusFirstError(form, found)) {
      setErrors(found);
      setOutcome(null);
      return;
    }

    showOutcome({
      kind: "dues",
      dues: calculateDues(input),
      deadlines: calculateDeadlines(input.closedOn, input.unpaidMonths),
    });
  }

  return (
    <>
      {/* An old result must not sit beside changed answers. */}
      <form
        className="form"
        noValidate
        onSubmit={handleSubmit}
        onChange={() => setOutcome(null)}
      >
        <YesNoField name="epz" legend="কারখানাটি কি EPZ-এর ভেতরে?" error={errors.epz} />
        <div className="pair">
          <TextField name="joinedOn" type="date" label="কবে যোগ দিয়েছিলেন?" error={errors.joinedOn} />
          <TextField name="closedOn" type="date" label="কারখানা কবে বন্ধ হয়েছে?" error={errors.closedOn} />
        </div>
        <WageFields errors={errors} />
        <YesNoField name="permanent" legend="আপনি কি স্থায়ী শ্রমিক ছিলেন?" error={errors.permanent} />
        <button className="button primary" type="submit">হিসাব করুন</button>
      </form>

      {outcome && (
        <section className="block result" aria-labelledby="result-title">
          <h2 id="result-title" ref={resultRef} tabIndex={-1}>
            {outcome.kind === "epz" ? "EPZ-এর জন্য আলাদা আইন" : "আপনার আনুমানিক পাওনা"}
          </h2>
          {outcome.kind === "epz" ? (
            <p>
              EPZ-এর কারখানায় বাংলাদেশ ইপিজেড শ্রম আইন চলে। এখানে হিসাব দেখালে ভুল হতে পারে।
              আপনার EPZ-এর BEPZA অফিসে যোগাযোগ করুন।
            </p>
          ) : (
            <Result dues={outcome.dues} deadlines={outcome.deadlines} />
          )}
        </section>
      )}
    </>
  );
}

function Result({ dues, deadlines }: { dues: Dues; deadlines: Deadlines }) {
  return (
    <>
      <p>
        পূর্ণ চাকরি {toBanglaDigits(dues.completedYears)} বছর ধরা হয়েছে।
        {dues.completedYears === 0 &&
          " এক বছর পূর্ণ না হওয়ায় ক্ষতিপূরণ ধরা হয়নি।"}
        {dues.termination &&
          " কোন ধারা খাটবে তা এই হিসাব ঠিক করে না, তাই দুটিই দেখানো হলো।"}
      </p>
      <div className="slips">
        <DuesSlip
          title="ছাঁটাই ধরলে"
          note="কাজ না থাকায় চাকরি শেষ হলে।"
          section="ধারা ২০"
          noticeLabel="নোটিশের বদলে ১ মাস"
          dues={dues.retrenchment}
        />
        {dues.termination && (
          <DuesSlip
            title="মালিক চাকরির অবসান করলে"
            note="আগে নোটিশ না পেয়ে থাকলে।"
            section="ধারা ২৬"
            noticeLabel="নোটিশের বদলে ১২০ দিন"
            dues={dues.termination}
          />
        )}
      </div>
      {!dues.termination && (
        <p>স্থায়ী শ্রমিক না হলে ধারা ২৬-এর নিয়ম আলাদা। শ্রমিক সংগঠনের পরামর্শ নিন।</p>
      )}
      {dues.gratuityMayBeHigher && (
        <p>কারখানায় গ্র্যাচুইটি চালু থাকলে আপনার ক্ষতিপূরণ এর চেয়ে বেশি হতে পারে।</p>
      )}
      <p>জমা ছুটি, বোনাস ও প্রভিডেন্ট ফান্ডের টাকা এখানে ধরা হয়নি। সেগুলো আলাদা চাইবেন।</p>

      <h3>তারিখগুলো মনে রাখুন</h3>
      <dl className="dates">
        <div>
          <dt>{formatDate(deadlines.complaintBy)}</dt>
          <dd>এর মধ্যে মালিককে রেজিস্ট্রি ডাকে লিখিত অভিযোগ দিন। <span className="soft">ধারা ৩৩</span></dd>
        </div>
        <div>
          <dt>{formatDate(deadlines.employerPaysBy)}</dt>
          <dd>প্রায় এই তারিখের মধ্যে মালিককে সব পাওনা দিতে হবে। সরকারি ছুটি থাকলে কিছুটা পেছাবে। <span className="soft">ধারা ৩০</span></dd>
        </div>
        <div>
          <dt>{formatDate(deadlines.wageClaimBy)}</dt>
          <dd>এর আগেই বাকি বেতনের জন্য শ্রম আদালতে যাওয়া নিরাপদ। <span className="soft">ধারা ১৩২</span></dd>
        </div>
      </dl>
      <p>বিনা খরচে শ্রমিক হেল্পলাইন: <a href="tel:16357">১৬৩৫৭</a></p>
    </>
  );
}
