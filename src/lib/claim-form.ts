import { validate, type DuesError, type DuesInput } from "./dues";
import { formatTyped, parseNumber, toBanglaDigits } from "./format";

/** What has been typed or chosen, by question. A date is "2023-06-" until its day is chosen. */
export type Answers = Record<string, string>;
export type FormErrors = Record<string, string | undefined>;

const MESSAGES: Record<DuesError, [field: string, message: string]> = {
  joined_required: ["joinedOn", "সাল, মাস আর তারিখ তিনটিই বেছে নিন"],
  closed_required: ["closedOn", "সাল, মাস আর তারিখ তিনটিই বেছে নিন"],
  closed_before_joined: ["joinedOn", "যোগ দেওয়ার তারিখ কারখানা বন্ধ হওয়ার আগে হতে হবে"],
  service_too_long: ["joinedOn", "চাকরি ৫০ বছরের বেশি দেখাচ্ছে, তারিখটি দেখে নিন"],
  basic_required: ["basic", "মূল বেতন সংখ্যায় লিখুন, যেমন ৮০০০"],
  basic_too_high: ["basic", "মূল বেতন ১০ লাখ টাকার বেশি দেখাচ্ছে, সংখ্যাটি দেখে নিন"],
  gross_required: ["gross", "মোট বেতন সংখ্যায় লিখুন, যেমন ১৪০০০"],
  gross_too_high: ["gross", "মোট বেতন ১০ লাখ টাকার বেশি দেখাচ্ছে, সংখ্যাটি দেখে নিন"],
  basic_above_gross: ["basic", "মূল বেতন মোট বেতনের চেয়ে বেশি হতে পারে না। দুটি সংখ্যাই দেখে নিন"],
  unpaid_invalid: ["unpaid", "কত মাস বাকি, সংখ্যায় লিখুন। বাকি না থাকলে ০"],
};

export const CHOOSE = "হ্যাঁ বা না বেছে নিন";

/** Reads the wage questions. A group already knows its closing date, so it can be passed in. */
export function readClaim(answers: Answers, closedOn = answers.closedOn ?? ""): { input: DuesInput; errors: FormErrors } {
  const input: DuesInput = {
    joinedOn: answers.joinedOn ?? "",
    closedOn,
    basicPaisa: Math.round(parseNumber(answers.basic ?? "") * 100),
    grossPaisa: Math.round(parseNumber(answers.gross ?? "") * 100),
    // Two decimals, like the group keeps them. Otherwise the two sums could differ.
    unpaidMonths: Math.round(parseNumber(answers.unpaid ?? "") * 100) / 100,
    isPermanent: answers.permanent === "yes",
  };
  const errors: FormErrors = {};
  if (!answers.permanent) errors.permanent = CHOOSE;
  for (const error of validate(input)) {
    const [field, message] = MESSAGES[error];
    errors[field] ??= message;
  }
  return { input, errors };
}

/** The other way round, so a saved calculation can be opened and changed. */
export function claimAnswers(claim: DuesInput): Answers {
  return {
    epz: "no",
    joinedOn: claim.joinedOn,
    closedOn: claim.closedOn,
    basic: formatTyped(String(claim.basicPaisa / 100)),
    gross: formatTyped(String(claim.grossPaisa / 100)),
    unpaid: toBanglaDigits(claim.unpaidMonths),
    permanent: claim.isPermanent ? "yes" : "no",
  };
}
