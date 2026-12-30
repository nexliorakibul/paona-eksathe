"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { DateField, TextField, YesNoField } from "@/components/fields";
import { ChevronIcon } from "@/components/icons";
import { SignOutBar } from "@/components/sign-out-bar";
import { CHOOSE, dateError, focusFirstError, readDate, type FormErrors } from "@/lib/claim-form";
import { formatDate } from "@/lib/format";
import { createGroup, errorMessage, listGroups, type GroupSummary } from "@/lib/groups";

export function Groups() {
  const router = useRouter();
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listGroups().then(setGroups, (error) => setProblem(errorMessage(error)));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (field: string) => String(data.get(field) ?? "").trim();
    const group = { factoryName: text("factoryName"), area: text("area"), closedOn: readDate(data, "closedOn") };

    const found: FormErrors = {};
    if (!data.get("epz")) found.epz = CHOOSE;
    if (data.get("epz") === "yes") {
      found.epz = "EPZ-এর জন্য আলাদা আইন, এই হিসাব সেখানে খাটবে না। আপনার BEPZA অফিসে যোগাযোগ করুন।";
    }
    if (group.factoryName.length < 2) found.factoryName = "কারখানার নাম লিখুন";
    if (group.area.length < 2) found.area = "এলাকার নাম লিখুন, যেমন গাজীপুর";
    found.closedOn = dateError(group.closedOn, "কারখানা বন্ধ হওয়ার তারিখ দিন");
    setErrors(found);
    if (focusFirstError(form, found)) return;

    setBusy(true);
    setProblem("");
    try {
      const id = await createGroup(group);
      // Next.js keeps this page alive in the background, so clear it for the next visit.
      form.reset();
      router.push(`/dol/${id}`);
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SignOutBar />
      <div className={groups.length > 0 ? "split" : "narrow"}>
      {groups.length > 0 && (
        <section className="stack">
          <h2>আমার দল</h2>
          <div className="list">
            {groups.map((group) => (
              <Link className="go" key={group.id} href={`/dol/${group.id}`}>
                <span className="main">
                  {group.factoryName} <span className="soft">{group.area}, বন্ধ {formatDate(group.closedOn)}</span>
                </span>
                <ChevronIcon />
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="stack">
        <h2>নতুন দল খুলুন</h2>
        <div className="card">
        <form className="form" noValidate onSubmit={handleSubmit}>
          <YesNoField name="epz" legend="কারখানাটি কি EPZ-এর ভেতরে?" error={errors.epz} />
          <TextField name="factoryName" label="কারখানার নাম" maxLength={80} error={errors.factoryName} />
          <TextField name="area" label="কোন এলাকায়?" maxLength={60} error={errors.area} />
          <DateField name="closedOn" label="কারখানা কবে বন্ধ হয়েছে?" yearsBack={10} error={errors.closedOn} />
          {problem && <p className="error" role="alert">{problem}</p>}
          <button className="button primary" type="submit" disabled={busy}>
            {busy ? "খোলা হচ্ছে…" : "দল খুলুন"}
          </button>
        </form>
        </div>
      </section>
      </div>
    </>
  );
}
