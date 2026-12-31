"use client";

import { useId, useState, type ReactNode } from "react";
import { DownIcon } from "@/components/icons";

/** A section that a phone shows as one line until it is pressed. A wider screen always shows all of it. */
export function Fold({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const body = useId();
  return (
    <section className={["fold", isOpen && "is-open", className].filter(Boolean).join(" ")}>
      <h2>
        <span className="fold-title">{title}</span>
        <button type="button" aria-expanded={isOpen} aria-controls={body} onClick={() => setIsOpen(!isOpen)}>
          {title} <DownIcon />
        </button>
      </h2>
      <div className="fold-body" id={body}>{children}</div>
    </section>
  );
}
