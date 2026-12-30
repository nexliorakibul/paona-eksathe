import type { ReactNode, RefObject } from "react";

type Props = {
  label: string;
  amount: string;
  note?: ReactNode;
  /** Lets a page move focus here when the amount appears. */
  headingRef?: RefObject<HTMLHeadingElement | null>;
  /** The buttons that act on this amount. */
  children?: ReactNode;
};

/** The one green card on a page. It holds the figure the page is about. */
export function MoneyCard({ label, amount, note, headingRef, children }: Props) {
  return (
    <section className="money">
      <h2 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{label}</h2>
      <p className="amount">{amount}</p>
      {note && <p>{note}</p>}
      {children && <div className="money-actions">{children}</div>}
    </section>
  );
}
