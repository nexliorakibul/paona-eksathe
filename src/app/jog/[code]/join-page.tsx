"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useState } from "react";
import { Help, JOINED_ON, RunningSum, WAGES } from "@/components/claim-questions";
import { Message } from "@/components/message";
import { Problem } from "@/components/problem";
import { AskedQuestions, QuestionForm, useAskBeforeLeaving, useQuestions, type Question } from "@/components/question-form";
import { Shell } from "@/components/shell";
import { CHOOSE, claimAnswers, readClaim, type Answers, type FormErrors } from "@/lib/claim-form";
import { formatDate } from "@/lib/format";
import { errorMessage, joinGroup, previewGroup, type GroupPreview } from "@/lib/groups";
import { askingPath } from "@/lib/path";
import { saveClaim, useSavedClaim } from "@/lib/saved-claim";

const WHO_SEES = (
  <Help title="কে কী দেখবেন">
    সহকর্মীরা দেখবেন নাম আর কোন সাল থেকে চাকরি। দলে বেতন আর পাওনা দেখবেন শুধু আপনি, প্রতিনিধি আর অ্যাডমিন।
  </Help>
);

const FOR_WHOM: Question = {
  field: "own",
  short: "নিজের তথ্য",
  title: "নিজের তথ্য দিচ্ছেন?",
  hint: "যাঁর ফোন নেই, তাঁকে জিজ্ঞেস করে তাঁর তথ্য লিখে দিতে পারেন। তখন “না” বলুন।",
  kind: "yes-no",
  helper: WHO_SEES,
};

const QUESTIONS: Question[] = [
  {
    field: "name",
    short: "নাম",
    title: "শ্রমিকের নাম বা ডাকনাম কী?",
    hint: "সহকর্মীরা যেন চিনতে পারেন। দাবিপত্রে নাম দিতে চাইলে আইডি কার্ডের নাম লিখুন। ফোন বা NID নম্বর লিখবেন না।",
    kind: "text",
    maxLength: 40,
    helper: WHO_SEES,
  },
  JOINED_ON,
  ...WAGES,
  {
    field: "letter",
    short: "দাবিপত্রে নাম",
    title: "দাবিপত্রে এই নাম দেওয়া যাবে?",
    hint: "হ্যাঁ বললে সরকারি অফিসের চিঠিতে নাম, যোগ দেওয়ার তারিখ আর বেতনের হিসাব থাকবে। মীমাংসার সময় মালিকও তা দেখতে পারেন। না বললে শুধু ক্রমিক নম্বর আর মোট পাওনা থাকবে।",
    kind: "yes-no",
  },
];

/** For someone whose own answers are in the group already, so nobody enters herself twice. */
const ABOUT_COWORKER = QUESTIONS.map((question) => (
  question.field === "name" ? { ...question, title: "সহকর্মীর নাম বা ডাকনাম কী?" } : question
));

/** The frame is already the one of the questions, so nothing jumps when they arrive. */
export function JoinLoading() {
  return (
    <Shell at="group" path={askingPath(Array(QUESTIONS.length + 1).fill(false), 0)} asking>
      <Message title="দলে যোগ দিন" isLoading>দলের তথ্য আনা হচ্ছে…</Message>
    </Shell>
  );
}

export function JoinPage({ code }: { code: string }) {
  const [group, setGroup] = useState<GroupPreview | null>(null);
  const [problem, setProblem] = useState<Error>();

  const load = useCallback(
    () => previewGroup(code).then(
      (found) => {
        setGroup(found);
        setProblem(undefined);
      },
      setProblem,
    ),
    [code],
  );
  useEffect(() => void load(), [load]);

  if (!group && problem) {
    return (
      <Shell at="group">
        <Problem title="দলটি খোলা গেল না" error={problem} onRetry={() => { setProblem(undefined); void load(); }}>
          <Link className="btn btn-line" href="/dol">আমার দল দেখি</Link>
        </Problem>
      </Shell>
    );
  }
  if (!group) return <JoinLoading />;
  return (
    <JoinQuestions
      key={String(group.alreadyJoined)}
      code={code}
      group={group}
      // Next.js keeps this page alive. The next visit starts empty and asks again whether this phone has joined.
      onJoined={() => setGroup(null)}
    />
  );
}

function JoinQuestions({ code, group, onJoined }: { code: string; group: GroupPreview; onJoined: () => void }) {
  const { id, factoryName, area, closedOn, alreadyJoined } = group;
  const router = useRouter();
  const claim = useSavedClaim();
  const [problem, setProblem] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  function validate(answers: Answers): FormErrors {
    const { errors } = readClaim(answers, closedOn);
    if ((answers.name ?? "").trim().length < 2) errors.name = "নাম বা ডাকনাম লিখুন";
    if (!answers.own) errors.own = CHOOSE;
    if (!answers.letter) errors.letter = CHOOSE;
    return errors;
  }

  /** The saved calculation fills in someone's own answers, but never those of a co-worker. */
  function fillIn(field: string, answers: Answers): Answers | undefined {
    if (field !== "own" || answers.filledFor === answers.own) return undefined;
    const saved = answers.own === "yes" && claim ? claimAnswers(claim) : {};
    return { ...saved, own: answers.own, filledFor: answers.own };
  }

  async function join(answers: Answers) {
    const forSomeoneElse = alreadyJoined || answers.own === "no";
    const { input } = readClaim(answers, closedOn);
    setIsBusy(true);
    setProblem("");
    try {
      await joinGroup(code, {
        name: answers.name.trim(),
        nameInLetter: answers.letter === "yes",
        forSomeoneElse,
        claim: input,
      });
    } catch (error) {
      // An earlier try may have arrived although its answer got lost. Then her entry is in the group already.
      if (!(error instanceof Error && error.message === "already_joined")) {
        setProblem(errorMessage(error));
        setIsBusy(false);
        return;
      }
    }
    // Most people arrive by link and never open the calculator, so the home page learns their total here.
    if (!forSomeoneElse) saveClaim(input);
    // Together, so the emptied questions are not seen while the group page is on its way.
    startTransition(() => {
      router.push(`/dol/${id}`);
      onJoined();
    });
  }

  const asking = useQuestions({
    questions: alreadyJoined ? ABOUT_COWORKER : [FOR_WHOM, ...QUESTIONS],
    start: alreadyJoined ? { own: "no" } : undefined,
    validate,
    onAnswer: fillIn,
    onDone: join,
  });
  // Most people come from a link, so the Back key would close the page and lose what they typed.
  useAskBeforeLeaving(asking.at > 0 && !isBusy);

  // Someone who has calculated already is now at the second step, the group.
  const path = askingPath(asking.answered, asking.at, claim ? 1 : 0);

  return (
    <Shell at="group" path={path} inPath={<AskedQuestions asking={asking} />} asking>
      <QuestionForm
        asking={asking}
        submitLabel={isBusy ? "যোগ হচ্ছে…" : alreadyJoined ? "সহকর্মীকে যোগ করুন" : "দলে যোগ দিন"}
        isBusy={isBusy}
        exit={alreadyJoined ? { href: `/dol/${id}`, label: "দলের পাতা" } : undefined}
        intro={<><small>{alreadyJoined ? "আপনার নিজের তথ্য এই দলে দেওয়া আছে। এখন সহকর্মীর তথ্য দিচ্ছেন।" : "যে দলে যোগ দিচ্ছেন"}</small> <b>{factoryName}</b> <small>{area}। বন্ধ হয়েছে {formatDate(closedOn)}।</small></>}
        privacy="দলে বেতনের তথ্য দেখবেন শুধু আপনি, প্রতিনিধি আর অ্যাডমিন।"
        aside={<RunningSum answers={asking.answers} closedOn={closedOn} />}
      >
        {problem && <p className="error" role="alert">{problem}</p>}
      </QuestionForm>
    </Shell>
  );
}
