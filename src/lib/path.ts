import { formatTaka, toBanglaDigits } from "./format";
import type { Member } from "./groups";
import {
  CONFIRMATIONS_NEEDED, STAGES, currentStage, isWaiting, ownEntries, selfIn, slowestOwnEntry, type Progress,
} from "./journey";

/** One thing that is counted in the open step: a question, or a person. */
export type Cell = { kind: "done" | "now" | "half" | "open" | "later"; size?: number };

export type PathStep = {
  name: string;
  state: "done" | "now" | "later";
  /** Said beside the open step, such as "এখন" or "৭টির মধ্যে ৪". */
  word?: string;
  /** A line under the step, shown where there is room. */
  note?: string;
  cells?: Cell[];
};

/** More people than this no longer fit as separate cells on a phone. */
const MOST_CELLS = 12;

function peopleCells(members: Member[]): Cell[] {
  const count = (kind: Cell["kind"], people: Member[]) => ({ kind, size: people.length });
  const waiting = members.filter(isWaiting);
  const groups = [
    count("done", members.filter((member) => !isWaiting(member))),
    count("half", waiting.filter((member) => member.confirmations > 0)),
    count("open", waiting.filter((member) => member.confirmations === 0)),
  ].filter(({ size }) => size > 0);
  return members.length > MOST_CELLS
    ? groups
    : groups.flatMap(({ kind, size }) => Array.from({ length: size }, () => ({ kind })));
}

/** "৯ জনে ৭ জন", and shorter from ten people on so it still fits a small phone. */
const outOf = (all: number, done: number) =>
  toBanglaDigits(all > 9 ? `${done}/${all} জন` : `${all} জনে ${done} জন`);

/** Where the claim of this visitor stands, for the top of every page. `calculatedPaisa` is from this phone. */
export function claimPath(calculatedPaisa: number | null, group: Progress | null): PathStep[] {
  const people = group?.members.filter((member) => !member.excluded) ?? [];
  const calculated = calculatedPaisa !== null || people.length > 0;
  const at = calculated ? STAGES.indexOf(currentStage(calculatedPaisa !== null, group)) : 0;
  const mine = group ? ownEntries(group) : [];
  const own = group && slowestOwnEntry(group);
  const total = (group && selfIn(group)?.dues?.section20) ?? calculatedPaisa;

  const state = (index: number): PathStep["state"] => {
    if (index === at) return "now";
    return index < at || (index === 1 && group) ? "done" : "later";
  };
  const isRepresentative = group?.canSeeLetter ?? false;

  let sumNote = "যোগ দেওয়ার তারিখ, বেতন আর কত মাস বাকি, এসব লিখলেই পাওনা দেখা যাবে।";
  if (isRepresentative && people.length > 0) sumNote = `${toBanglaDigits(people.length)} জনের তথ্য আছে`;
  else if (total !== null) sumNote = `আপনার কমপক্ষে ${formatTaka(total)}`;
  else if (mine.length > 0) sumNote = `${toBanglaDigits(mine.length)} জনের তথ্য দিয়েছেন`;
  const calculate = { name: "হিসাব", word: "শুরু", note: sumNote };
  const team = {
    name: "দল",
    word: "এখন",
    note: group ? group.factoryName : "একজন দল খুলে লিংক পাঠাবেন, বাকিরা যোগ দেবেন।",
  };

  let confirm: Omit<PathStep, "state"> = {
    name: "যাচাই",
    word: "এখন",
    note: "দুজন সহকর্মী চিনলে একজনের তথ্য যাচাই হয়।",
  };
  if (group && isRepresentative && people.length > 0) {
    const verified = people.filter((member) => !isWaiting(member)).length;
    confirm = {
      name: "যাচাই",
      word: outOf(people.length, verified),
      note: verified === people.length ? "সবার তথ্য যাচাই করা" : "চেনা সহকর্মীদের লিংক পাঠান।",
      cells: peopleCells(people),
    };
  } else if (own) {
    const confirmed = Math.min(own.confirmations, CONFIRMATIONS_NEEDED);
    confirm = {
      name: "যাচাই",
      word: outOf(CONFIRMATIONS_NEEDED, confirmed),
      note: confirmed === CONFIRMATIONS_NEEDED ? "আপনার তথ্য যাচাই করা" : "দুজন সহকর্মী আপনাকে নিশ্চিত করবেন।",
      cells: Array.from({ length: CONFIRMATIONS_NEEDED }, (_, i) => ({ kind: i < confirmed ? "done" : "open" })),
    };
  } else if (mine.length > 0 && !isRepresentative) {
    confirm = {
      name: "যাচাই",
      word: "বাদ আছে",
      note: "অ্যাডমিন আপনার তথ্য বাদ রেখেছেন। প্রতিনিধির সঙ্গে কথা বলুন।",
      cells: [{ kind: "now" }],
    };
  }

  const letter = {
    name: "দাবিপত্র",
    word: "এখন",
    note: !group || isRepresentative
      ? "যাচাই করা সবার পাওনা এক চিঠিতে উঠবে।"
      : "প্রতিনিধি প্রিন্ট করবেন। তালিকায় যাঁদের নাম আছে, তাঁরা সই দেবেন।",
  };

  const steps: Omit<PathStep, "state">[] = [calculate, team, confirm, letter];
  // The count and the cells belong to the open step only.
  return steps.map(({ name, note, word, cells }, index) => (
    { name, note, state: state(index), ...(index === at && { word, cells }) }
  ));
}

const NAMES = ["হিসাব", "দল", "যাচাই", "দাবিপত্র"];

/** The same path while questions are being answered: one cell for each question of the open step. */
export function askingPath(answered: boolean[], at: number, open = 0): PathStep[] {
  return NAMES.map((name, index) =>
    index === open
      ? {
          name,
          state: "now",
          word: `${toBanglaDigits(answered.length)}টির মধ্যে ${toBanglaDigits(at + 1)}`,
          cells: answered.map((isDone, question) => ({ kind: question === at ? "now" : isDone ? "done" : "later" })),
        }
      : { name, state: index < open ? "done" : "later" },
  );
}
