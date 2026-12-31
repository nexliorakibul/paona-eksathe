"use client";

import { useEffect, useState } from "react";
import { Result } from "@/app/hisab/result";
import { CLOSED_FOR_GOOD, EPZ, JOINED_ON, RunningSum, WAGES } from "@/components/claim-questions";
import { Message } from "@/components/message";
import { AskedQuestions, QuestionForm, useAskBeforeLeaving, useQuestions, type Question } from "@/components/question-form";
import { Shell } from "@/components/shell";
import { CHOOSE, claimAnswers, readClaim, type Answers, type FormErrors } from "@/lib/claim-form";
import type { DuesInput } from "@/lib/dues";
import { nextStep } from "@/lib/journey";
import { useMyGroups } from "@/lib/my-groups";
import { askingPath } from "@/lib/path";
import { saveClaim, useSavedClaim } from "@/lib/saved-claim";
import { forgetTyped, typedAtHome } from "@/lib/typed-at-home";

const QUESTIONS: Question[] = [
  EPZ,
  JOINED_ON,
  {
    field: "closedOn",
    short: "কারখানা বন্ধ",
    title: "কারখানা কবে বন্ধ হয়েছে?",
    hint: CLOSED_FOR_GOOD,
    kind: "date",
    yearsBack: 10,
  },
  ...WAGES,
];

function validate(answers: Answers): FormErrors {
  const { errors } = readClaim(answers);
  if (!answers.epz) errors.epz = CHOOSE;
  return errors;
}

/** The questions, the result and the page about EPZ take turns. Each starts at its title, for a screen reader too. */
function startAtTitle() {
  window.scrollTo(0, 0);
  // React shows the new view first. Next.js can keep earlier pages in the document, so only a visible title counts.
  requestAnimationFrame(() => {
    const titles = document.querySelectorAll<HTMLElement>("main h1");
    [...titles].find((title) => title.offsetParent)?.focus({ preventScroll: true });
  });
}

/** The result if this phone has a calculation, otherwise the questions. */
export function Calculator() {
  const claim = useSavedClaim();
  const { group, waitingStep } = useMyGroups();
  const [isEditing, setIsEditing] = useState(false);
  // Next.js keeps this page alive after someone leaves it. The next visit shows the result, not a half-made change.
  useEffect(() => () => setIsEditing(false), []);

  function finish(answers: Answers) {
    saveClaim(readClaim(answers).input);
    forgetTyped();
    setIsEditing(false);
    startAtTitle();
  }

  if (claim && !isEditing) {
    return (
      <Result
        claim={claim}
        group={group}
        step={waitingStep ?? nextStep(true, group)}
        onEdit={() => { setIsEditing(true); startAtTitle(); }}
      />
    );
  }
  return <Questions key={claim ? "edit" : "new"} claim={claim} onDone={finish} />;
}

function Questions({ claim, onDone }: { claim: DuesInput | null; onDone: (answers: Answers) => void }) {
  const [isEpz, setIsEpz] = useState(false);
  function showEpz(isShown: boolean) {
    setIsEpz(isShown);
    startAtTitle();
  }
  const asking = useQuestions({
    questions: QUESTIONS,
    start: claim ? claimAnswers(claim) : undefined,
    // Someone changing an answer starts at the first one that is about them.
    startAt: claim ? 1 : 0,
    validate,
    suggest: typedAtHome,
    onAnswer: (field, answers) => {
      if (field !== "epz" || answers.epz !== "yes") return undefined;
      showEpz(true);
      return "stop";
    },
    onDone,
  });
  useAskBeforeLeaving(!claim && asking.at > 0);
  const path = askingPath(asking.answered, asking.at);

  if (isEpz) {
    return (
      <Shell at="claim" path={path}>
        <Message
          title="ইপিজেডের জন্য আলাদা আইন"
          action={<button className="btn btn-line" type="button" onClick={() => showEpz(false)}>উত্তর বদলান</button>}
        >
          ইপিজেডের কারখানায় বাংলাদেশ ইপিজেড শ্রম আইন চলে। এখানে হিসাব দেখালে ভুল হতে পারে।
          আপনার ইপিজেডের বেপজা (BEPZA) অফিসে যোগাযোগ করুন।
        </Message>
      </Shell>
    );
  }
  return (
    <Shell at="claim" path={path} inPath={<AskedQuestions asking={asking} />} asking>
      <div className="if-no-claim">
        <QuestionForm
          asking={asking}
          submitLabel="হিসাব দেখুন"
          privacy="যা লিখেছেন তা আপনার ফোনেই থাকবে, কোথাও পাঠানো হবে না।"
          aside={<RunningSum answers={asking.answers} />}
        />
      </div>
    </Shell>
  );
}
