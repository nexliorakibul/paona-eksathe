"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState, type FormEvent } from "react";
import { CLOSED_FOR_GOOD } from "@/components/claim-questions";
import { DateField, TextField, YesNoField, focusFirstWrong, readDate } from "@/components/fields";
import { ChevronIcon, DownIcon, PeopleIcon } from "@/components/icons";
import { PageHead, Shell } from "@/components/shell";
import { SignedIn } from "@/components/signed-in";
import { CHOOSE, type FormErrors } from "@/lib/claim-form";
import { isDate } from "@/lib/dues";
import { formatDate } from "@/lib/format";
import { createGroup, errorMessage } from "@/lib/groups";
import { useMyGroups } from "@/lib/my-groups";
import { useSavedClaim } from "@/lib/saved-claim";
import { useClaimPath } from "@/lib/use-claim-path";

export function Groups() {
  const { groups, group: newest, problem, retry } = useMyGroups();
  const path = useClaimPath(newest);
  const hasGroups = groups !== null && groups.length > 0;
  const [visit, setVisit] = useState(1);
  // Next.js keeps this page alive in the background, so the next visit starts with an empty form.
  const newGroup = <NewGroup key={visit} onOpened={() => setVisit((number) => number + 1)} />;
  return (
    <Shell at="group" path={path}>
      <div className="sheet is-top">
        <PageHead title={hasGroups ? "আমার দল" : "সবাই মিলে দাবি"}>
          <p>একজন দল খুলবেন, বাকিরা লিংক থেকে যোগ দেবেন। লিংক ছাড়া কেউ দলের পাতা দেখতে পাবেন না।</p>
          <SignedIn />
        </PageHead>
        <div className="sheet-main">
          {problem !== undefined && (
            <section>
              <p className="error" role="alert">{errorMessage(problem)}</p>
              {groups === null && <button className="btn btn-line" type="button" onClick={retry}>আবার চেষ্টা করুন</button>}
            </section>
          )}
          {groups === null && problem === undefined && <p className="soft is-loading" role="status">আপনার দল খোঁজা হচ্ছে…</p>}
          {hasGroups && (
            <nav className="rows" aria-label="আমার দল">
              {groups.map((group) => (
                <Link className="row-link" key={group.id} href={`/dol/${group.id}`}>
                  <PeopleIcon />
                  <span><b>{group.factoryName}</b> <small>{group.area}, বন্ধ {formatDate(group.closedOn)}</small></span>
                  <ChevronIcon />
                </Link>
              ))}
            </nav>
          )}
          {hasGroups ? (
            <details className="as-panel">
              <summary>আরেকটি দল খুলুন <DownIcon /></summary>
              {newGroup}
            </details>
          ) : groups && (
            <section className="if-no-groups">
              <h2>নতুন দল খুলুন</h2>
              {newGroup}
            </section>
          )}
        </div>
        <div className="sheet-side">
          <section>
            <h2>লিংক পেয়েছেন?</h2>
            <p className="soft">এখানে কিছু লিখতে হবে না। লিংকটি খুললেই সেই দলে যোগ দিতে পারবেন।</p>
          </section>
          <section>
            <h2>দল খোলার পর</h2>
            <ol className="stages">
              <li><h3>লিংক পাঠান</h3><p>WhatsApp বা Messenger-এ, শুধু চেনা সহকর্মীদের।</p></li>
              <li><h3>একে অপরকে নিশ্চিত করুন</h3><p>দুজন চিনলে একজনের তথ্য যাচাই হয়।</p></li>
              <li><h3>দাবিপত্র প্রিন্ট করুন</h3><p>যিনি দল খোলেন, তিনিই প্রতিনিধি। চিঠি তিনি প্রিন্ট করেন।</p></li>
            </ol>
          </section>
          {groups?.length === 0 && (
            <section className="if-no-groups">
              <h2>আগে দেখে নিতে চান?</h2>
              <p className="soft">বানানো তথ্যের একটি দল আর তার দাবিপত্র আছে। <Link href="/login">ডেমো দেখুন</Link></p>
            </section>
          )}
        </div>
      </div>
    </Shell>
  );
}

function NewGroup({ onOpened }: { onOpened: () => void }) {
  const router = useRouter();
  const claim = useSavedClaim();
  const [errors, setErrors] = useState<FormErrors>({});
  const [problem, setProblem] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (field: string) => String(data.get(field) ?? "").trim();
    const group = { factoryName: text("factoryName"), area: text("area"), closedOn: readDate(data, "closedOn") };

    const found: FormErrors = {};
    if (!data.get("epz")) found.epz = CHOOSE;
    if (data.get("epz") === "yes") {
      found.epz = "ইপিজেডের জন্য আলাদা আইন, এই হিসাব সেখানে খাটবে না। বেপজা (BEPZA) অফিসে যোগাযোগ করুন।";
    }
    if (group.factoryName.length < 2) found.factoryName = "কারখানার নাম লিখুন";
    if (group.area.length < 2) found.area = "এলাকার নাম লিখুন, যেমন গাজীপুর";
    if (!group.closedOn) found.closedOn = "তারিখ, মাস আর সাল তিনটিই বেছে নিন";
    else if (!isDate(group.closedOn)) found.closedOn = "এই মাসে এই তারিখ নেই, দেখে নিন";
    setErrors(found);
    if (Object.keys(found).length > 0) return focusFirstWrong(form);

    setIsBusy(true);
    setProblem("");
    try {
      const id = await createGroup(group);
      // Together, so the emptied form is not seen while the group page is on its way.
      startTransition(() => {
        router.push(`/dol/${id}`);
        onOpened();
      });
    } catch (error) {
      setProblem(errorMessage(error));
      setIsBusy(false);
    }
  }

  return (
    // The saved calculation already knows two of the answers. The key fills them in once it has been read.
    <form className="form" key={claim?.closedOn} noValidate onSubmit={handleSubmit}>
      <YesNoField name="epz" label="কারখানাটি কি ইপিজেডের (EPZ) ভেতরে?" value={claim ? "no" : undefined} error={errors.epz} />
      <TextField name="factoryName" label="কারখানার নাম" maxLength={80} error={errors.factoryName} />
      <TextField name="area" label="কোন এলাকায়?" hint="জেলা বা থানা, যেমন গাজীপুর" maxLength={60} error={errors.area} />
      <DateField name="closedOn" label="কারখানা কবে বন্ধ হয়েছে?" hint={CLOSED_FOR_GOOD} value={claim?.closedOn} yearsBack={10} error={errors.closedOn} />
      {problem && <p className="error" role="alert">{problem}</p>}
      <button className="btn btn-next" type="submit" disabled={isBusy}>{isBusy ? "খোলা হচ্ছে…" : "দল খুলুন"}</button>
    </form>
  );
}
