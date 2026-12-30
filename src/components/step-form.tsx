"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { BackIcon, CheckIcon } from "@/components/icons";
import { focusFirstError, type FormErrors } from "@/lib/claim-form";
import { toBanglaDigits } from "@/lib/format";

/** `field` is the input's name, so an error can be traced to its question. */
export type Step = { field: string; short: string; question: ReactNode };

type Props = {
  title: string;
  steps: (errors: FormErrors) => Step[];
  validate: (data: FormData) => FormErrors;
  /** Return true to stop after an answer that ends the form early. */
  onAnswer?: (field: string, data: FormData) => boolean;
  onDone: (data: FormData) => Promise<boolean | void> | void;
  submitLabel: string;
  busy?: boolean;
  hidden?: boolean;
  children?: ReactNode;
};

/** Asks one question at a time. Every input stays in the form, so going back keeps the answers. */
export function StepForm({ title, steps, validate, onAnswer, onDone, submitLabel, busy, hidden, children }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [current, setCurrent] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const questions = steps(errors);
  const last = questions.length - 1;

  function show(step: number, focus: () => void) {
    setCurrent(step);
    // The question can take focus only after React has shown it.
    requestAnimationFrame(focus);
  }

  const focusStep = (step: number) => () =>
    formRef.current
      ?.querySelector<HTMLElement>(`[name="${questions[step].field}"], [name^="${questions[step].field}-"]`)
      ?.focus();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (onAnswer?.(questions[current].field, data)) return;

    // Two answers can clash, and the mistake may be in an earlier one.
    const found = validate(data);
    const wrong = questions.findIndex(({ field }, index) => index <= current && found[field]);
    if (wrong >= 0) {
      const shown = { [questions[wrong].field]: found[questions[wrong].field] };
      setErrors(shown);
      show(wrong, () => focusFirstError(form, shown));
      return;
    }
    setErrors({});
    if (current < last) {
      show(current + 1, focusStep(current + 1));
    } else if (await onDone(data)) {
      // Next.js keeps this page alive in the background, so clear it for the next visit.
      form.reset();
      setCurrent(0);
    }
  }

  return (
    <form className="step-form" ref={formRef} noValidate onSubmit={handleSubmit} hidden={hidden}>
      <div className="questions">
        <h2>{title}</h2>
        <ol>
          {questions.map(({ field, short }, index) => (
            <li key={field} className={index < current ? "done" : undefined} aria-current={index === current ? "step" : undefined}>
              <span className="dot">{index < current ? <CheckIcon /> : toBanglaDigits(index + 1)}</span>
              {index < current ? (
                <button type="button" onClick={() => { setErrors({}); show(index, focusStep(index)); }}>{short}</button>
              ) : short}
            </li>
          ))}
        </ol>
      </div>
      <div className="card">
      <div className="progress">
        {current > 0 ? (
          <button type="button" onClick={() => { setErrors({}); show(current - 1, focusStep(current - 1)); }}>
            <BackIcon /> আগের প্রশ্ন
          </button>
        ) : (
          <span>প্রশ্ন</span>
        )}
        <span aria-live="polite">
          {toBanglaDigits(questions.length)}টির মধ্যে {toBanglaDigits(current + 1)}
        </span>
      </div>
      <div className="track">
        <div style={{ transform: `scaleX(${(current + 1) / questions.length})` }} />
      </div>
      <div className="form">
        {questions.map(({ field, question }, index) => (
          <div className="step" key={field} hidden={index !== current}>{question}</div>
        ))}
        {current === last && children}
        <button className="button primary" type="submit" disabled={busy}>
          {current < last ? "পরের প্রশ্ন" : submitLabel}
        </button>
      </div>
      </div>
    </form>
  );
}
