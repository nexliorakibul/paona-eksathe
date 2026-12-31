import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { toBanglaDigits } from "@/lib/format";
import type { PathStep } from "@/lib/path";

type Props = {
  steps: PathStep[];
  /** What is inside the open step, such as its questions. Only a wide screen has room for it. */
  inside?: ReactNode;
};

/** The four steps of a claim: a line across the top of a phone, or down the side of a wide screen. */
export function ClaimPath({ steps, inside }: Props) {
  const isCounted = steps.some(({ cells }) => cells);
  return (
    <section className="path" aria-label="দাবির ধাপ">
      <h2>দাবির ধাপ</h2>
      <ol className={isCounted ? "steps has-open" : "steps"}>
        {steps.map(({ name, state, word, note, cells }, index) => {
          const isOpen = state === "now";
          const asked = isOpen && inside;
          const classes = ["step", `is-${state}`, note && "has-note", asked && "has-asked"];
          return (
            <li key={name} className={classes.filter(Boolean).join(" ")} aria-current={isOpen ? "step" : undefined}>
              <span className="step-cells" aria-hidden="true">
                {(cells ?? [{ kind: state }]).map(({ kind, size }, cell) => (
                  <i key={cell} className={`is-${kind}`} style={size ? { flexGrow: size } : undefined} />
                ))}
              </span>
              <span className="step-name">
                <span className="step-no">
                  {state === "done" ? <><CheckIcon /><span className="sr">হয়ে গেছে: </span></> : toBanglaDigits(index + 1)}
                </span>
                {name}
              </span>
              {word && <span className="step-word">{word}</span>}
              {note && <span className="step-note">{note}</span>}
              {asked}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
