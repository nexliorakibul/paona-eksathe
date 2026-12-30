"use client";

import { useRef, useState, type FormEvent } from "react";
import { DuesSlip } from "@/components/dues-slip";
import {
  calculateDeadlines,
  calculateDues,
  validate,
  type Deadlines,
  type Dues,
  type DuesError,
} from "@/lib/dues";
import { formatDate, parseNumber, toBanglaDigits } from "@/lib/format";

type Field = "epz" | "joinedOn" | "closedOn" | "basic" | "gross" | "unpaid" | "permanent";
type Errors = Partial<Record<Field, string>>;
type Outcome = { kind: "epz" } | { kind: "dues"; dues: Dues; deadlines: Deadlines };

const MESSAGES: Record<DuesError, [Field, string]> = {
  joined_required: ["joinedOn", "যোগ দেওয়ার তারিখ দিন"],
  closed_required: ["closedOn", "কারখানা বন্ধ হওয়ার তারিখ দিন"],
  closed_before_joined: ["closedOn", "বন্ধ হওয়ার তারিখ যোগ দেওয়ার পরে হতে হবে"],
  service_too_long: ["joinedOn", "চাকরি ৫০ বছরের বেশি দেখাচ্ছে, তারিখটি দেখে নিন"],
  basic_required: ["basic", "মূল বেতন সংখ্যায় লিখুন, যেমন ৮০০০"],
  gross_required: ["gross", "মোট বেতন সংখ্যায় লিখুন, যেমন ১৪০০০"],
  basic_above_gross: ["basic", "মূল বেতন মোট বেতনের চেয়ে বেশি হতে পারে না"],
  unpaid_invalid: ["unpaid", "কত মাস বাকি, সংখ্যায় লিখুন। বাকি না থাকলে ০"],
};

const FIELD_ORDER: Field[] = [
  "epz", "joinedOn", "closedOn", "basic", "gross", "unpaid", "permanent",
];

export function DuesCalculator() {
  const [errors, setErrors] = useState<Errors>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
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
    const data = new FormData(event.currentTarget);
    const text = (field: Field) => String(data.get(field) ?? "");

    if (text("epz") === "yes") return showOutcome({ kind: "epz" });

    const input = {
      joinedOn: text("joinedOn"),
      closedOn: text("closedOn"),
      basicPaisa: Math.round(parseNumber(text("basic")) * 100),
      grossPaisa: Math.round(parseNumber(text("gross")) * 100),
      unpaidMonths: parseNumber(text("unpaid")),
      isPermanent: text("permanent") === "yes",
    };

    const found: Errors = {};
    if (!text("epz")) found.epz = "হ্যাঁ বা না বেছে নিন";
    if (!text("permanent")) found.permanent = "হ্যাঁ বা না বেছে নিন";
    for (const error of validate(input)) {
      const [field, message] = MESSAGES[error];
      found[field] ??= message;
    }

    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      setErrors(found);
      setOutcome(null);
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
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
        ref={formRef}
        className="form"
        noValidate
        onSubmit={handleSubmit}
        onChange={() => setOutcome(null)}
      >
        <Choice name="epz" legend="কারখানাটি কি EPZ-এর ভেতরে?" error={errors.epz} />
        <div className="pair">
          <Text name="joinedOn" type="date" label="কবে যোগ দিয়েছিলেন?" error={errors.joinedOn} />
          <Text name="closedOn" type="date" label="কারখানা কবে বন্ধ হয়েছে?" error={errors.closedOn} />
        </div>
        <div className="pair">
          <Text
            name="basic"
            label="মাসের মূল বেতন (টাকা)"
            hint="বেতনের স্লিপে “মূল” বা “Basic” লেখা থাকে। মহার্ঘ ভাতা থাকলে যোগ করুন।"
            error={errors.basic}
          />
          <Text
            name="gross"
            label="মাসের মোট বেতন (টাকা)"
            hint="বাড়িভাড়া, চিকিৎসা সব মিলিয়ে। ওভারটাইম বাদে।"
            error={errors.gross}
          />
        </div>
        <Text
          name="unpaid"
          label="কত মাসের বেতন বাকি?"
          hint="আধা মাস হলে ০.৫ লিখুন। বাকি না থাকলে ০।"
          error={errors.unpaid}
        />
        <Choice name="permanent" legend="আপনি কি স্থায়ী শ্রমিক ছিলেন?" error={errors.permanent} />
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

type FieldProps = { name: Field; error?: string };

function Text({ name, label, hint, error, type = "text" }: FieldProps & {
  label: string;
  hint?: string;
  type?: "text" | "date";
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && <p className="soft" id={`${name}-hint`}>{hint}</p>}
      <input
        id={name}
        name={name}
        type={type}
        inputMode={type === "text" ? "decimal" : undefined}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}

function Choice({ name, legend, error }: FieldProps & { legend: string }) {
  return (
    <fieldset className="field" aria-describedby={error ? `${name}-error` : undefined}>
      <legend>{legend}</legend>
      <div className="keys">
        <label><input type="radio" name={name} value="yes" /> হ্যাঁ</label>
        <label><input type="radio" name={name} value="no" /> না</label>
      </div>
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </fieldset>
  );
}
