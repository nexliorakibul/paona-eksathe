import Link from "next/link";
import type { ReactNode } from "react";
import { NextIcon } from "@/components/icons";
import type { NextStep } from "@/lib/journey";

/** The one thing to do now. On a phone its button stays above the tabs. */
export function NextUp({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <section className="next">
      <h2>{title}</h2>
      <p>{children}</p>
      <div className="dock">{actions}</div>
    </section>
  );
}

export function NextStepUp({ step }: { step: NextStep }) {
  return (
    <NextUp title={step.title} actions={<Link className="btn btn-next" href={step.href}>{step.action} <NextIcon /></Link>}>
      {step.text}
    </NextUp>
  );
}
