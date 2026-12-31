"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { DateTiles } from "@/components/date-tiles";
import { BackIcon, CheckIcon, LockIcon, NextIcon } from "@/components/icons";
import { MoneyInput, Stepper } from "@/components/number-fields";
import type { Answers, FormErrors } from "@/lib/claim-form";
import { formatDate, parseNumber } from "@/lib/format";
import { inWords } from "@/lib/words";

export type Question = {
  /** The name of the answer, so an error can be traced to its question. */
  field: string;
  /** The question in two or three words, for lists. */
  short: string;
  title: string;
  hint?: string;
  kind: "yes-no" | "date" | "money" | "months" | "text";
  yearsBack?: number;
  maxLength?: number;
  /** Helps to find the answer. Beside the question on a wide screen, below it on a phone. */
  helper?: ReactNode;
};

type Options = {
  questions: Question[];
  start?: Answers;
  startAt?: number;
  validate: (answers: Answers) => FormErrors;
  /** What is already known about a question. It stands in the field when the question opens. */
  suggest?: (field: string) => string | undefined;
  /** Runs after each answer. It can change the other answers, or stop the questions early. */
  onAnswer?: (field: string, answers: Answers) => Answers | "stop" | undefined;
  onDone: (answers: Answers) => void;
};

/** Asks one question at a time and remembers every answer, so each can be opened again. */
export function useQuestions({ questions, start = {}, startAt = 0, validate, suggest, onAnswer, onDone }: Options) {
  const [answers, setAnswers] = useState(start);
  const [at, setAt] = useState(startAt);
  const [problem, setProblem] = useState<{ text?: string; clash: number }>();
  const answeredIn = (errors: FormErrors) => questions.map(({ field }) => !errors[field]);
  const answered = answeredIn(validate(answers));

  function open(index: number) {
    const { field } = questions[index];
    const known = suggest?.(field);
    setProblem(undefined);
    setAt(index);
    if (known) setAnswers((now) => (now[field] ? now : { ...now, [field]: known }));
  }

  function next() {
    const changed = onAnswer?.(questions[at].field, answers);
    if (changed === "stop") return;
    if (changed) setAnswers(changed);
    const current = changed ?? answers;
    const errors = validate(current);
    const isRight = answeredIn(errors);

    const wrong = isRight.slice(0, at + 1).indexOf(false);
    if (wrong >= 0) {
      const { field } = questions[wrong];
      // Two answers can clash, and either can be the mistake: without one of them the error is gone.
      // Then the question stays open and offers the other answer.
      const takesPart = questions.map((question, index) => (
        index === wrong || !validate({ ...current, [question.field]: "" })[field]
      ));
      const here = takesPart[at] ? at : wrong;
      setAt(here);
      setProblem({ text: errors[field], clash: takesPart.findIndex((isPart, index) => isPart && index !== here) });
      return;
    }
    // Someone who came back to change one answer goes straight on to what is still missing.
    const missing = isRight.indexOf(false);
    if (missing >= 0) open(missing);
    else onDone(current);
  }

  return {
    questions,
    answers,
    answered,
    at,
    error: problem?.text,
    /** The answer that the open one clashes with, or -1. */
    clash: problem?.clash ?? -1,
    open,
    next,
    back: at > 0 ? () => open(at - 1) : undefined,
    setAnswer: (field: string, value: string) => {
      setProblem(undefined);
      setAnswers((now) => ({ ...now, [field]: value }));
    },
    isLast: answered.every((isDone, index) => isDone || index === at),
  };
}

export type Asking = ReturnType<typeof useQuestions>;

/** The answers are only in memory. The browser asks before a reload or the Back key throws them away. */
export function useAskBeforeLeaving(isUnderWay: boolean) {
  useEffect(() => {
    if (!isUnderWay) return;
    const ask = (event: BeforeUnloadEvent) => {
      // A call to the helpline does not leave the page.
      if (!document.activeElement?.matches('a[href^="tel:"]')) event.preventDefault();
    };
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [isUnderWay]);
}

function sayAnswer({ kind }: Question, answer: string): string {
  switch (kind) {
    case "yes-no": return answer === "yes" ? "হ্যাঁ" : "না";
    case "date": return formatDate(answer);
    case "money": return `${answer} টাকা`;
    case "months": return `${answer} মাস`;
    default: return answer;
  }
}

function GivenAnswer({ asking, index }: { asking: Asking; index: number }) {
  const question = asking.questions[index];
  return (
    <div>
      <dt>{question.short}</dt>
      <dd>{sayAnswer(question, asking.answers[question.field])}</dd>
      <dd>
        <button className="link" type="button" aria-label={`বদলান: ${question.short}`} onClick={() => asking.open(index)}>
          বদলান
        </button>
      </dd>
    </div>
  );
}

/** The questions inside the first step of the path, for a wide screen. */
export function AskedQuestions({ asking }: { asking: Asking }) {
  return (
    <ol className="asked">
      {asking.questions.map((question, index) => {
        const isOpen = index === asking.at;
        const isDone = asking.answered[index] && !isOpen;
        return (
          <li key={question.field} className={isOpen ? "is-now" : isDone ? "is-done" : undefined}>
            <i aria-hidden="true" />
            {isDone ? (
              <button type="button" onClick={() => asking.open(index)}>
                <span>{question.short}</span> <b>{sayAnswer(question, asking.answers[question.field])}</b>
              </button>
            ) : (
              <span>{question.short}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Lets the colour of the chosen key show before the next question comes. */
const MOVE_ON_MS = 180;

function YesNo({ field, value, onChange, labelledBy, describedBy }: {
  field: string;
  value: string;
  onChange: (value: string) => void;
  labelledBy: string;
  describedBy?: string;
}) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A tap answers the question and moves on. The arrow keys only move between the two answers.
  function moveOn({ detail, currentTarget: { form } }: MouseEvent<HTMLInputElement>) {
    if (detail === 0) return;
    clearTimeout(timer.current); // A double tap is one answer.
    timer.current = setTimeout(() => form?.requestSubmit(), MOVE_ON_MS);
  }
  return (
    <div className="keys" role="radiogroup" aria-labelledby={labelledBy} aria-describedby={describedBy}>
      {[["yes", "হ্যাঁ"], ["no", "না"]].map(([key, text]) => (
        <label key={key}>
          <input type="radio" name={field} value={key} checked={value === key} onChange={() => onChange(key)} onClick={moveOn} />
          <span><CheckIcon /> {text}</span>
        </label>
      ))}
    </div>
  );
}

type FormProps = {
  asking: Asking;
  submitLabel: string;
  isBusy?: boolean;
  /** Who sees the answers. */
  privacy: string;
  /** What the answers are for, above the question. */
  intro?: ReactNode;
  /** Where the first question leads back to. */
  exit?: { href: string; label: string };
  /** Beside the question on a wide screen, under what helps with this one. */
  aside?: ReactNode;
  children?: ReactNode;
};

const HOME = { href: "/", label: "হোম" };

export function QuestionForm({ asking, submitLabel, isBusy, privacy, intro, exit = HOME, aside, children }: FormProps) {
  const { questions, answers, answered, at, error, clash } = asking;
  const question = questions[at];
  const { field, title, hint, kind } = question;
  const value = answers[field] ?? "";
  const form = useRef<HTMLFormElement>(null);
  const isFirst = useRef(true);

  // Every new question takes the focus, so a keyboard or a screen reader starts at the right place.
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    window.scrollTo(0, 0);
    // With a real keyboard one can type straight away. On a phone the keys would cover the help.
    const hasKeyboard = window.matchMedia("(pointer: fine)").matches;
    const box = hasKeyboard ? form.current?.querySelector<HTMLElement>(".box input") : null;
    (box ?? form.current?.querySelector("h1"))?.focus({ preventScroll: true });
  }, [at, error]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isBusy) asking.next();
  }

  const describedBy = [hint && "hint", error && "error"].filter(Boolean).map((part) => `${field}-${part}`).join(" ") || undefined;
  const onChange = (next: string) => asking.setAnswer(field, next);
  const input = { id: field, value, onChange, isWrong: Boolean(error), describedBy };
  const hasInput = kind === "money" || kind === "months" || kind === "text";
  const taka = parseNumber(value);
  const given = questions.map((_, index) => index).filter((index) => answered[index] && index !== at);

  return (
    <div className={kind === "date" ? "sheet is-top question-page is-date" : "sheet is-top question-page"}>
      <form className="question" ref={form} noValidate onSubmit={submit}>
        {asking.back
          ? <button className="back" type="button" onClick={asking.back}><BackIcon /> আগের প্রশ্ন</button>
          : <Link className="back" href={exit.href}><BackIcon /> {exit.label}</Link>}
        {intro && <p className="asking-for">{intro}</p>}
        <h1 id={`${field}-title`} tabIndex={-1}>{hasInput ? <label htmlFor={field}>{title}</label> : title}</h1>
        {hint && <p className="hint" id={`${field}-hint`}>{hint}</p>}
        {/* Above the answer: below the tiles of a date it would be out of sight */}
        {error && <p className="error" id={`${field}-error`} role="alert">{error}</p>}
        {clash >= 0 && <dl className="answers"><GivenAnswer asking={asking} index={clash} /></dl>}
        <div className={error ? "answer is-wrong" : "answer"}>
          {kind === "yes-no" && (
            <YesNo field={field} value={value} onChange={onChange} labelledBy={`${field}-title`} describedBy={describedBy} />
          )}
          {kind === "date" && (
            <div role="group" aria-labelledby={`${field}-title`} aria-describedby={describedBy}>
              <DateTiles key={field} value={value} onChange={onChange} yearsBack={question.yearsBack ?? 50} />
            </div>
          )}
          {kind === "money" && <MoneyInput {...input} className="is-big" unit="টাকা" />}
          {kind === "months" && <Stepper {...input} className="is-big" label={question.short} max={60} />}
          {kind === "text" && (
            <div className={error ? "box is-big is-wrong" : "box is-big"}>
              <input
                id={field}
                value={value}
                maxLength={question.maxLength}
                autoComplete="off"
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={describedBy}
                onChange={(event) => onChange(event.target.value)}
              />
            </div>
          )}
        </div>
        {kind === "money" && Number.isInteger(taka) && taka > 0 && <p className="in-words">কথায়: {inWords(taka)} টাকা</p>}
        <div className={kind === "date" ? "go dock" : "go"}>
          {/* A tap on yes or no moves on by itself, so until then the answers are the main buttons */}
          <button className={kind === "yes-no" && !value ? "btn btn-line" : "btn btn-next"} type="submit" disabled={isBusy}>
            {asking.isLast ? submitLabel : <>পরের প্রশ্ন <NextIcon /></>}
          </button>
        </div>
        <p className="privacy"><LockIcon /> {privacy}</p>
        {children}
      </form>
      {/* The tiles of a date take the whole width */}
      {kind !== "date" && (question.helper || aside) && (
        <aside className={question.helper ? "helper" : "helper is-aside"}>{question.helper}{aside}</aside>
      )}
      {given.length > 0 && (
        <section className="given">
          <h2>এ পর্যন্ত আপনার উত্তর</h2>
          <dl className="answers rows">
            {given.map((index) => <GivenAnswer key={index} asking={asking} index={index} />)}
          </dl>
        </section>
      )}
    </div>
  );
}
