import { formatAmount, formatTaka } from "@/lib/format";
import type { ClaimParts, Part } from "@/lib/parts";

export function Amount({ paisa }: { paisa: number }) {
  return <p className="amount">{formatAmount(paisa)} <small>টাকা</small></p>;
}

/** Which section of the law the amount above follows, and what the other one would give. */
export function LawLine({ section26 }: { section26: number | null }) {
  return (
    <p className="claim-law">
      ধারা ২০ ধরে{section26 !== null && <>। ধারা ২৬ খাটলে <span className="nowrap">{formatTaka(section26)}</span></>}
    </p>
  );
}

/** Beyond this the blocks are too thin to count, so each part becomes one piece. */
const MOST_BLOCKS = 45;
const DENSE = 20;

/**
 * What an amount is built of: one block for each month or year, as wide as its money.
 * With `scalePaisa`, two amounts can be drawn on the same scale.
 */
export function Strip({ claim, scalePaisa = claim.totalPaisa }: { claim: ClaimParts; scalePaisa?: number }) {
  if (claim.parts.length === 0) return null;
  const count = claim.parts.reduce((sum, { blocks }) => sum + blocks.length, 0);
  const blocksOf = ({ blocks, paisa }: Part) => (count > MOST_BLOCKS ? [{ unit: "", paisa }] : blocks);
  return (
    <div
      className={count > DENSE ? "strip is-dense" : "strip"}
      style={{ width: `${(claim.totalPaisa / scalePaisa) * 100}%` }}
      aria-hidden="true"
    >
      {claim.parts.map((part) => (
        <div key={part.kind} className={`strip-part is-${part.kind}`} style={{ flexGrow: part.paisa }}>
          {blocksOf(part).map(({ unit, paisa }, index) => (
            <div key={index} className="strip-block" style={{ flexGrow: paisa }}>
              <span><b>{unit}</b> {formatAmount(paisa)}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The strip in words: one line for each colour, with the section of the law. */
export function PartRows({ parts }: { parts: Part[] }) {
  return (
    <ul className="parts">
      {parts.map(({ kind, name, length, sum, law, paisa }) => (
        <li key={kind} className={`is-${kind}`}>
          <span>{name}, {length}</span>
          <span className="part-how">{sum}</span>
          <span className="part-law">{law}</span>
          <span className="part-sum">{formatAmount(paisa)}<span className="sr"> টাকা</span></span>
        </li>
      ))}
    </ul>
  );
}
