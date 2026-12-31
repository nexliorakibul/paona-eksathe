import { calculateDeadlines } from "./dues";
import { daysUntil, formatDate, today, toBanglaDigits } from "./format";

export type Limit = {
  key: "complaint" | "payment" | "court";
  title: string;
  when: string;
  law: string;
  /** Negative once the day has passed. */
  daysLeft: number;
  /** From the day the factory closed to the last day. */
  daysInAll: number;
};

/** A date that stays on one line: "৯ জানুয়ারি ২০২৭". */
const day = (date: string) => formatDate(date).replaceAll(" ", "\u00a0");
/** "৯ জানুয়ারি ২০২৭-এর", with a hyphen that keeps the ending beside the year. */
const of = (date: string) => `${day(date)}\u2011এর`;

/** The three time limits after a factory closes, the nearest first. */
export function claimLimits(closedOn: string, unpaidMonths: number, now = today()): Limit[] {
  const { complaintBy, employerPaysBy, wageClaimBy } = calculateDeadlines(closedOn, unpaidMonths);
  const what = unpaidMonths > 0 ? "সব মাসের বেতন" : "ক্ষতিপূরণ";
  const limits = [
    {
      key: "complaint" as const,
      title: "মালিককে লিখিত অভিযোগ",
      law: "ধারা ৩৩",
      date: complaintBy,
      open: `${of(complaintBy)} মধ্যে, রেজিস্ট্রি ডাকে।`,
      over: `শেষ দিন ছিল ${day(complaintBy)}।`,
    },
    {
      key: "payment" as const,
      title: "শ্রমিকের সব পাওনা দেওয়ার শেষ দিন",
      law: "ধারা ৩০",
      date: employerPaysBy,
      open: `মালিক ${of(employerPaysBy)} মধ্যে দিতে বাধ্য। সরকারি ছুটিতে পেছাবে।`,
      over: `মালিক ${of(employerPaysBy)} মধ্যে দিতে বাধ্য ছিলেন। সরকারি ছুটি ধরা হয়নি।`,
    },
    {
      key: "court" as const,
      title: "শ্রম আদালতে যাওয়া",
      law: "ধারা ১৩২",
      date: wageClaimBy,
      open: `${what} চাইতে ${of(wageClaimBy)} আগে যেতে হয়।`,
      over: `${what} চাওয়ার শেষ দিন ছিল ${day(wageClaimBy)}।`,
    },
  ];
  return limits.map(({ date, open, over, ...limit }) => {
    const daysLeft = daysUntil(date, now);
    return { ...limit, when: daysLeft < 0 ? over : open, daysLeft, daysInAll: daysUntil(date, closedOn) };
  });
}

export function daysLeftText(daysLeft: number): string {
  if (daysLeft < 0) return "পার হয়েছে";
  return daysLeft === 0 ? "আজ শেষ দিন" : `${toBanglaDigits(daysLeft)} দিন বাকি`;
}
