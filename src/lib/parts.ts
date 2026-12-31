import { calculateDues, type Breakdown, type DuesInput } from "./dues";
import { formatAmount, formatDecimal, toBanglaDigits } from "./format";

export type Part = {
  kind: "unpaid" | "compensation" | "notice";
  name: string;
  /** How long it covers, as said aloud: "২ মাস". */
  length: string;
  /** How it was worked out: "১৪,০০০ × ২ মাস". */
  sum: string;
  law: string;
  paisa: number;
  /** One block for each month or year. Half a month is a narrower block. */
  blocks: { unit: string; paisa: number }[];
};

/** Three months and a half become three full blocks and one half block. */
function toBlocks(count: number, unit: string, paisa: number): Part["blocks"] {
  const whole = Array.from({ length: Math.floor(count) }, () => ({ unit, paisa }));
  const rest = count % 1;
  return rest > 0 ? [...whole, { unit, paisa: Math.round(paisa * rest) }] : whole;
}

/** What a total is made of, in the order the law section numbers are easiest to follow. Empty parts are left out. */
function toParts(claim: DuesInput, years: number, dues: Breakdown, law: string, notice: { months: number; length: string }): Part[] {
  const { basicPaisa, grossPaisa, unpaidMonths } = claim;
  const months = `${formatDecimal(unpaidMonths)} মাস`;
  const parts: Part[] = [
    {
      kind: "unpaid", name: "বাকি বেতন", length: months, law: "ধারা ১২৩",
      sum: `${formatAmount(grossPaisa)} × ${months}`,
      paisa: dues.unpaidPaisa,
      blocks: toBlocks(unpaidMonths, "মাস", grossPaisa),
    },
    {
      kind: "compensation", name: "চাকরির ক্ষতিপূরণ", length: `${toBanglaDigits(years)} বছর`, law,
      sum: `${formatAmount(basicPaisa)} × পূর্ণ ${toBanglaDigits(years)} বছর`,
      paisa: dues.compensationPaisa,
      blocks: toBlocks(years, "বছর", basicPaisa),
    },
    {
      kind: "notice", name: "নোটিশের বদলে টাকা", length: notice.length, law,
      sum: `${formatAmount(basicPaisa)} × ${notice.length}`,
      paisa: dues.noticePaisa,
      blocks: toBlocks(notice.months, "মাস", basicPaisa),
    },
  ];
  return parts.filter(({ paisa }) => paisa > 0);
}

export type ClaimParts = { totalPaisa: number; parts: Part[] };

/** The same claim under section 20 and, for permanent workers, under section 26. */
export function claimParts(claim: DuesInput): { section20: ClaimParts; section26: ClaimParts | null } {
  const { completedYears, retrenchment, termination } = calculateDues(claim);
  return {
    section20: {
      totalPaisa: retrenchment.totalPaisa,
      parts: toParts(claim, completedYears, retrenchment, "ধারা ২০", { months: 1, length: "১ মাস" }),
    },
    section26: termination && {
      totalPaisa: termination.totalPaisa,
      parts: toParts(claim, completedYears, termination, "ধারা ২৬", { months: 4, length: "১২০ দিন" }),
    },
  };
}
