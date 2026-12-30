import type { ReactNode } from "react";

/** One figure in the row of cards at the top of a page. */
export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="card stat">
      <dt>{label}</dt>
      <dd>{value}{note && <span className="soft">{note}</span>}</dd>
    </div>
  );
}
