/**
 * Estimates what a worker is owed when a factory closes.
 *
 * Section numbers refer to the Bangladesh Labour Act, 2006 (as amended 2026).
 * Money is always a whole number of paisa. Dates are "YYYY-MM-DD" strings.
 */

export type DuesInput = {
  joinedOn: string;
  closedOn: string;
  /** Basic wage plus dearness allowance: the base for sections 20 and 26 (s. 14(3)). */
  basicPaisa: number;
  /** Full monthly wage, used only for unpaid months. */
  grossPaisa: number;
  unpaidMonths: number;
  isPermanent: boolean;
};

export type Breakdown = {
  unpaidPaisa: number;
  compensationPaisa: number;
  noticePaisa: number;
  totalPaisa: number;
};

export type Dues = {
  completedYears: number;
  /** Section 20: the job ended because of redundancy. */
  retrenchment: Breakdown;
  /** Section 26: the employer ended the job. Only worked out for permanent workers. */
  termination: Breakdown | null;
  /** A gratuity scheme could pay more than 30 days a year for this length of service. */
  gratuityMayBeHigher: boolean;
};

export type DuesError =
  | "joined_required"
  | "closed_required"
  | "closed_before_joined"
  | "service_too_long"
  | "basic_required"
  | "gross_required"
  | "basic_above_gross"
  | "unpaid_invalid";

const DAY_MS = 86_400_000;
const MAX_YEARS = 50;
const MAX_UNPAID_MONTHS = 60;

function parseDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  // Rejects dates such as 2026-02-31, which Date would roll forward.
  return !Number.isNaN(date.getTime()) && toIso(date) === iso ? date : null;
}

const toIso = (date: Date) => date.toISOString().slice(0, 10);

/** False for a date such as 2026-02-31. */
export const isRealDate = (iso: string): boolean => parseDate(iso) !== null;

/** Whole months between two dates. The last month counts only once its day is reached. */
function completedMonths(from: Date, to: Date): number {
  const months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - from.getUTCMonth());
  return to.getUTCDate() < from.getUTCDate() ? months - 1 : months;
}

export function validate(input: DuesInput): DuesError[] {
  const errors: DuesError[] = [];
  const joined = parseDate(input.joinedOn);
  const closed = parseDate(input.closedOn);

  if (!joined) errors.push("joined_required");
  if (!closed) errors.push("closed_required");
  if (joined && closed) {
    if (closed < joined) errors.push("closed_before_joined");
    else if (completedMonths(joined, closed) > MAX_YEARS * 12) errors.push("service_too_long");
  }

  const validMoney = (value: number) => Number.isSafeInteger(value) && value > 0;
  if (!validMoney(input.basicPaisa)) errors.push("basic_required");
  if (!validMoney(input.grossPaisa)) errors.push("gross_required");
  if (
    validMoney(input.basicPaisa) &&
    validMoney(input.grossPaisa) &&
    input.basicPaisa > input.grossPaisa
  ) {
    errors.push("basic_above_gross");
  }

  if (!(input.unpaidMonths >= 0 && input.unpaidMonths <= MAX_UNPAID_MONTHS)) {
    errors.push("unpaid_invalid");
  }
  return errors;
}

/** Call only with input that passed `validate`. */
export function calculateDues(input: DuesInput): Dues {
  const months = completedMonths(parseDate(input.joinedOn)!, parseDate(input.closedOn)!);
  const completedYears = Math.floor(months / 12);

  // A day's wage is taken as a thirtieth of a month, so 30 days is one month's
  // basic wage and 120 days is four.
  const unpaidPaisa = Math.round(input.grossPaisa * input.unpaidMonths);
  const compensationPaisa = input.basicPaisa * completedYears;

  const breakdown = (noticePaisa: number): Breakdown => ({
    unpaidPaisa,
    compensationPaisa,
    noticePaisa,
    totalPaisa: unpaidPaisa + compensationPaisa + noticePaisa,
  });

  return {
    completedYears,
    // Section 20(2) needs at least one year of continuous service.
    retrenchment: breakdown(completedYears >= 1 ? input.basicPaisa : 0),
    termination: input.isPermanent ? breakdown(input.basicPaisa * 4) : null,
    // Section 2(10): a part-year over six months counts, and the rate rises to
    // 45 days after ten years.
    gratuityMayBeHigher: months > 120 || (months >= 6 && months % 12 >= 6),
  };
}

export type Deadlines = {
  /** Section 33(1): written complaint to the employer, 30 days. */
  complaintBy: string;
  /** Section 30: employer pays everything, 30 working days. */
  employerPaysBy: string;
  /** Section 132(2): wage claim in the Labour Court, 12 months from when the oldest wage fell due. */
  wageClaimBy: string;
};

export function calculateDeadlines(closedOn: string, unpaidMonths: number): Deadlines {
  const closed = parseDate(closedOn);
  if (!closed) throw new Error("closedOn must be a valid date");

  const complaintBy = new Date(closed.getTime() + 30 * DAY_MS);

  // Fridays are skipped. Public holidays are not known here, so this is approximate.
  let payBy = closed;
  for (let workingDays = 0; workingDays < 30; ) {
    payBy = new Date(payBy.getTime() + DAY_MS);
    if (payBy.getUTCDay() !== 5) workingDays += 1;
  }

  // The oldest unpaid month sets the limit, so the date moves earlier.
  const target = new Date(closed);
  const day = target.getUTCDate();
  target.setUTCDate(1);
  target.setUTCMonth(target.getUTCMonth() + 12 - Math.ceil(unpaidMonths));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));

  return {
    complaintBy: toIso(complaintBy),
    employerPaysBy: toIso(payBy),
    wageClaimBy: toIso(target),
  };
}
