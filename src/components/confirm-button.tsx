"use client";

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from "react";

type Props = {
  label: ReactNode;
  /** Starts with the label and adds what it acts on, for screen readers. */
  ariaLabel?: string;
  className?: string;
  question: string;
  detail: string;
  action: string;
  /** The action cannot be undone. */
  isDangerous?: boolean;
  onConfirm: () => void;
};

/** A click this soon after the question opened is the second half of a double tap, not an answer. */
const DOUBLE_TAP_MS = 400;

/** A button that asks before it acts. The dialog element looks after focus and the Escape key. */
export function ConfirmButton({ label, ariaLabel, className = "btn btn-line", question, detail, action, isDangerous, onConfirm }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const text = useId();
  const openedAt = useRef(0);

  // Next.js keeps a page alive after someone leaves it. Its question must not stay open there.
  useEffect(() => {
    const asked = dialog.current;
    return () => asked?.close();
  }, []);

  function open(event: MouseEvent) {
    openedAt.current = event.timeStamp;
    dialog.current?.showModal();
  }

  function ignoreDoubleTap(event: MouseEvent) {
    if (event.timeStamp - openedAt.current > DOUBLE_TAP_MS) return;
    event.preventDefault();
    event.stopPropagation();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <>
      <button className={className} type="button" aria-label={ariaLabel} onClick={open}>
        {label}
      </button>
      <dialog
        className="ask"
        ref={dialog}
        aria-labelledby={title}
        aria-describedby={text}
        onClickCapture={ignoreDoubleTap}
        onClick={closeOnBackdrop}
      >
        <h2 id={title}>{question}</h2>
        <p id={text}>{detail}</p>
        <form method="dialog">
          <button className="btn btn-line">না, থাক</button>
          <button className={isDangerous ? "btn btn-danger" : "btn btn-next"} onClick={onConfirm}>{action}</button>
        </form>
      </dialog>
    </>
  );
}
