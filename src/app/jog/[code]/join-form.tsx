"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { joinedStep, wageSteps } from "@/components/claim-steps";
import { TextField, YesNoField } from "@/components/fields";
import { StepForm, type Step } from "@/components/step-form";
import { CHOOSE, readClaim, type FormErrors } from "@/lib/claim-form";
import { formatDate } from "@/lib/format";
import { errorMessage, joinGroup, previewGroup, type GroupPreview } from "@/lib/groups";
import { saveClaim } from "@/lib/saved-claim";

export function JoinForm({ code }: { code: string }) {
  const router = useRouter();
  const [group, setGroup] = useState<GroupPreview | null>(null);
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

  function validate(data: FormData): FormErrors {
    const { errors } = readClaim(data, closedOn);
    if (String(data.get("name") ?? "").trim().length < 2) errors.name = "নাম বা ডাকনাম লিখুন";
    if (!data.get("other")) errors.other = CHOOSE;
    if (!data.get("letter")) errors.letter = CHOOSE;
    return errors;
  }

  async function join(data: FormData): Promise<boolean> {
    setBusy(true);
    setProblem("");
    const forSomeoneElse = alreadyJoined || data.get("other") === "yes";
    const claim = readClaim(data, closedOn).input;
    try {
      await joinGroup(code, {
        name: String(data.get("name")).trim(),
        nameInLetter: data.get("letter") === "yes",
        forSomeoneElse,
        claim,
      });
      // Most people arrive by link and never open the calculator, so the home page learns their total here.
      if (!forSomeoneElse) saveClaim(claim);
      router.push(`/dol/${id}`);
      return true;
    } catch (error) {
      setProblem(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  const steps = (errors: FormErrors): Step[] => [
    ...(alreadyJoined
      ? []
      : [{
          field: "other",
          short: "কার তথ্য",
          question: <YesNoField name="other" legend="আপনি কি অন্য কারও হয়ে লিখছেন?" error={errors.other} />,
        }]),
    {
      field: "name",
      short: "নাম",
      question: (
        <TextField
          name="name"
          label="শ্রমিকের নাম বা ডাকনাম কী?"
          hint="সহকর্মীরা যেন চিনতে পারেন। ফোন বা NID নম্বর লিখবেন না।"
          maxLength={40}
          error={errors.name}
        />
      ),
    },
    joinedStep(errors),
    ...wageSteps(errors),
    {
      field: "letter",
      short: "দাবিপত্রে নাম",
      question: (
        <YesNoField
          name="letter"
          legend="দাবিপত্রে এই নাম দেওয়া যাবে?"
          hint="হ্যাঁ বললে সরকারি অফিসের চিঠিতে নাম, যোগ দেওয়ার তারিখ আর মজুরি থাকবে। না বললে শুধু ক্রমিক নম্বর আর মোট পাওনা থাকবে।"
          error={errors.letter}
        />
      ),
    },
  ];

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
      <StepForm title="দলে যোগ দিন" steps={steps} validate={validate} onDone={join} submitLabel={busy ? "যোগ হচ্ছে…" : "দলে যোগ দিন"} busy={busy}>
        <p className="soft">অ্যাপে বেতনের তথ্য দেখবেন শুধু আপনি, দলের প্রতিনিধি আর অ্যাডমিন।</p>
        {problem && <p className="error" role="alert">{problem}</p>}
      </StepForm>
    </>
  );
}
