import { isRealDate, validate, type DuesError, type DuesInput } from "./dues";
import { parseNumber } from "./format";

export type FormErrors = Record<string, string | undefined>;

const MESSAGES: Record<DuesError, [field: string, message: string]> = {
  joined_required: ["joinedOn", "যোগ দেওয়ার তারিখ দিন"],
  closed_required: ["closedOn", "কারখানা বন্ধ হওয়ার তারিখ দিন"],
  closed_before_joined: ["joinedOn", "যোগ দেওয়ার তারিখ কারখানা বন্ধ হওয়ার আগে হতে হবে"],
  service_too_long: ["joinedOn", "চাকরি ৫০ বছরের বেশি দেখাচ্ছে, তারিখটি দেখে নিন"],
  basic_required: ["basic", "মূল বেতন সংখ্যায় লিখুন, যেমন ৮০০০"],
  gross_required: ["gross", "মোট বেতন সংখ্যায় লিখুন, যেমন ১৪০০০"],
  basic_above_gross: ["basic", "মূল বেতন মোট বেতনের চেয়ে বেশি হতে পারে না"],
  unpaid_invalid: ["unpaid", "কত মাস বাকি, সংখ্যায় লিখুন। বাকি না থাকলে ০"],
};

export const CHOOSE = "হ্যাঁ বা না বেছে নিন";
const NO_SUCH_DATE = "এই মাসে এত দিন নেই, তারিখটি দেখে নিন";

export const DATE_PARTS = ["day", "month", "year"] as const;

/** Joins the three menus of a DateField into "YYYY-MM-DD". Empty while one is not chosen. */
export function readDate(data: FormData, field: string): string {
  const [day, month, year] = DATE_PARTS.map((part) => String(data.get(`${field}-${part}`) ?? ""));
  return day && month && year ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : "";
}

/** The complaint about a date answer, or undefined when it is a real date. */
export function dateError(date: string, missing: string): string | undefined {
  if (!date) return missing;
  return isRealDate(date) ? undefined : NO_SUCH_DATE;
}

/** Reads the wage questions. A group already knows its closing date, so it can be passed in. */
export function readClaim(data: FormData, closedOn?: string): { input: DuesInput; errors: FormErrors } {
  const text = (field: string) => String(data.get(field) ?? "");
  const input: DuesInput = {
    joinedOn: readDate(data, "joinedOn"),
    closedOn: closedOn ?? readDate(data, "closedOn"),
    basicPaisa: Math.round(parseNumber(text("basic")) * 100),
    grossPaisa: Math.round(parseNumber(text("gross")) * 100),
    unpaidMonths: parseNumber(text("unpaid")),
    isPermanent: text("permanent") === "yes",
  };
  const errors: FormErrors = {};
  if (!text("permanent")) errors.permanent = CHOOSE;
  for (const error of validate(input)) {
    const [field, message] = MESSAGES[error];
    errors[field] ??= field === "joinedOn" || field === "closedOn" ? dateError(input[field], message) ?? message : message;
  }
  return { input, errors };
}

/** Moves to the first field on the page that has an error. Returns false if there is none. */
export function focusFirstError(form: HTMLFormElement, errors: FormErrors): boolean {
  const field = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")]
    .find(({ name }) => errors[name.split("-")[0]]);
  field?.focus();
  return field !== undefined;
}
