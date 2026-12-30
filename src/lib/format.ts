const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)]);
}

/** "২.৫", with a thin space so the point does not touch the digit and read as ২৫. */
export const formatDecimal = (value: number): string => toBanglaDigits(value).replace(".", "\u2009.");

/** "৬০,০০০", grouped in lakh and crore. Paisa are rounded to whole taka. */
export function formatAmount(paisa: number): string {
  return toBanglaDigits(
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(paisa / 100),
  );
}

/** "৬০,০০০ টাকা" */
export const formatTaka = (paisa: number): string => `${formatAmount(paisa)} টাকা`;

export const MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];

/** "2026-07-16" becomes "১৬ জুলাই ২০২৬". */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${toBanglaDigits(day)} ${MONTHS[month - 1]} ${toBanglaDigits(year)}`;
}

/** Today's date in Bangladesh as "YYYY-MM-DD". */
export const today = (): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

/** Whole days from today to a date. Negative once it has passed. */
export const daysUntil = (iso: string, from = today()): number =>
  Math.round((Date.parse(iso) - Date.parse(from)) / 86_400_000);

/** Shows a number as it is typed: "14000" becomes "১৪,০০০", and "0.5" becomes "০.৫". */
export function formatTyped(text: string): string {
  const number = parseNumber(text);
  return Number.isInteger(number) && !text.includes(".") ? formatAmount(number * 100) : toBanglaDigits(text);
}

/** Reads a number typed with Bangla or English digits, with or without commas. */
export function parseNumber(text: string): number {
  const plain = text
    .replace(/[০-৯]/g, (digit) => String(BANGLA_DIGITS.indexOf(digit)))
    .replace(/[,\s]/g, "");
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : Number.NaN;
}
