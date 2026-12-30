"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { TextField, WageFields, YesNoField } from "@/components/fields";
import { CHOOSE, focusFirstError, readClaim, type FormErrors } from "@/lib/claim-form";
import { formatDate } from "@/lib/format";
import { errorMessage, joinGroup, previewGroup, type GroupPreview } from "@/lib/groups";

export function JoinForm({ code }: { code: string }) {
  const router = useRouter();
  const [group, setGroup] = useState<GroupPreview | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    previewGroup(code).then(
      (found) => (found ? setGroup(found) : setProblem(errorMessage(new Error("group_not_found")))),
      (error) => setProblem(errorMessage(error)),
    );
  }, [code]);

  if (!group) {
    return (
      <div className="intro">
        <h1>দলে যোগ দিন</h1>
        <p className="lead" role="status">{problem || "দলের তথ্য আনা হচ্ছে…"}</p>
      </div>
    );
  }
  const { id, closedOn, alreadyJoined } = group;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const { input, errors: found } = readClaim(data, closedOn);
    if (name.length < 2) found.name = "নাম বা ডাকনাম লিখুন";
    if (!alreadyJoined && !data.get("other")) found.other = CHOOSE;
    if (!data.get("letter")) found.letter = CHOOSE;
    setErrors(found);
    if (focusFirstError(form, found)) return;

    setBusy(true);
    setProblem("");
    try {
      await joinGroup(code, {
        name,
        forSomeoneElse: alreadyJoined || data.get("other") === "yes",
        nameInLetter: data.get("letter") === "yes",
        claim: input,
      });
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
      <div className="intro">
        <h1>{group.factoryName}</h1>
        <p className="lead">{group.area}। বন্ধ হয়েছে {formatDate(closedOn)}।</p>
        {alreadyJoined && (
          <p>
            আপনার নিজের তথ্য দেওয়া আছে। এখানে অন্য কারও তথ্য লিখতে পারেন, অথবা{" "}
            <Link href={`/dol/${id}`}>দলের পাতায় যান</Link>।
          </p>
        )}
      </div>
      <form className="form" noValidate onSubmit={handleSubmit}>
        {!alreadyJoined && (
          <YesNoField name="other" legend="আপনি কি অন্য কারও হয়ে লিখছেন?" error={errors.other} />
        )}
        <TextField
          name="name"
          label="শ্রমিকের নাম বা ডাকনাম"
          hint="সহকর্মীরা যেন চিনতে পারেন। ফোন বা NID নম্বর লিখবেন না।"
          maxLength={40}
          error={errors.name}
        />
        <TextField name="joinedOn" type="date" label="কবে যোগ দিয়েছিলেন?" error={errors.joinedOn} />
        <WageFields errors={errors} />
        <YesNoField name="permanent" legend="স্থায়ী শ্রমিক ছিলেন?" error={errors.permanent} />
        <YesNoField
          name="letter"
          legend="দাবিপত্রে এই নাম দেওয়া যাবে?"
          hint="হ্যাঁ বললে সরকারি অফিসের চিঠিতে নাম, যোগ দেওয়ার তারিখ আর মজুরি থাকবে। না বললে শুধু ক্রমিক নম্বর আর মোট পাওনা থাকবে।"
          error={errors.letter}
        />
        <p className="soft">অ্যাপে বেতনের তথ্য দেখবেন শুধু আপনি, দলের প্রতিনিধি আর অ্যাডমিন।</p>
        {problem && <p className="error" role="alert">{problem}</p>}
        <button className="button primary" type="submit" disabled={busy}>
          {busy ? "যোগ হচ্ছে…" : "দলে যোগ দিন"}
        </button>
      </form>
    </>
  );
}
