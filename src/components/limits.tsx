import { toBanglaDigits } from "@/lib/format";
import { claimLimits, daysLeftText, type Limit } from "@/lib/limits";

/** A longer limit is not drawn as ticks: nobody can count them. */
const MOST_TICKS = 45;

type Props = {
  closedOn: string;
  /** Left out for a group, where everyone is owed a different number of months. */
  unpaidMonths?: number;
};

function splitLimits({ closedOn, unpaidMonths }: Props): { nearest: Limit; others: Limit[] } {
  const all = claimLimits(closedOn, unpaidMonths ?? 0).filter(
    // The day to go to court depends on the oldest unpaid month.
    ({ key }) => key !== "court" || unpaidMonths !== undefined,
  );
  const nearest = all.find(({ daysLeft }) => daysLeft >= 0) ?? all[0];
  return { nearest, others: all.filter((limit) => limit !== nearest) };
}

/** The one date that matters most now, with the days gone and the days left. */
export function NearestLimit(props: Props) {
  const { key, title, when, law, daysLeft, daysInAll } = splitLimits(props).nearest;
  const isOver = daysLeft < 0;
  const isCounted = !isOver && daysInAll <= MOST_TICKS && daysLeft <= daysInAll;
  const [number, ...words] = daysLeftText(daysLeft).split(" ");
  return (
    <section className={isOver ? "limit is-over" : daysLeft > MOST_TICKS ? "limit is-quiet" : "limit"}>
      <p className="limit-days">{isOver ? daysLeftText(daysLeft) : <><b>{number}</b> {words.join(" ")}</>}</p>
      <div>
        <h2>{title}</h2>
        {key === "complaint" && !isOver
          ? <><p>{when}</p><p>দাবিপত্র নয়, প্রত্যেকের নিজের চিঠি। {law}</p></>
          : <p>{when} {law}</p>}
        {isOver && <p>{TOO_LATE[key]}</p>}
      </div>
      {isCounted && (
        <>
          <div className="ticks" aria-hidden="true">
            {Array.from({ length: daysInAll }, (_, day) => (
              <i key={day} className={day >= daysInAll - daysLeft ? "is-left" : undefined} />
            ))}
          </div>
          <p className="tick-ends" aria-hidden="true">
            <span style={{ flexGrow: daysInAll - daysLeft }}>বন্ধ</span>
            <b>আজ</b>
            <span style={{ flexGrow: daysLeft }}>শেষ দিন</span>
          </p>
        </>
      )}
    </section>
  );
}

export function OtherLimits(props: Props) {
  return (
    <ul className="limits">
      {splitLimits(props).others.map(({ key, title, when, law, daysLeft }) => {
        const [number, ...words] = daysLeftText(daysLeft).split(" ");
        return (
          <li key={key} className={daysLeft < 0 ? "is-over" : undefined}>
            <strong>{daysLeft < 0 ? daysLeftText(daysLeft) : <><b>{number}</b> {words.join(" ")}</>}</strong>
            <h3>{title}</h3>
            <p>{when} {law}</p>
            {daysLeft < 0 && <p>{TOO_LATE[key]}</p>}
          </li>
        );
      })}
    </ul>
  );
}

/** What is still open once a limit is over. */
const TOO_LATE: Record<Limit["key"], string> = {
  complaint: "দেরি হলেও দাবিপত্র দেওয়া যায়। হেল্পলাইন ১৬৩৫৭ নম্বরে জিজ্ঞেস করুন।",
  payment: "এখনো না পেলে দাবিপত্র দিন, বা হেল্পলাইন ১৬৩৫৭ নম্বরে জানান।",
  court: "সব পাওনার সময় একসঙ্গে শেষ হয় না। কারণ দেখালে আদালত দেরিতেও নিতে পারে। হেল্পলাইন ১৬৩৫৭ নম্বরে জিজ্ঞেস করুন।",
};

const LENGTHS = [
  { number: 30, unit: "দিন", title: "মালিককে লিখিত অভিযোগ", note: "কারখানা বন্ধের পর, রেজিস্ট্রি ডাকে। ধারা ৩৩" },
  { number: 30, unit: "কর্মদিবস", title: "শ্রমিকের সব পাওনা দেওয়ার শেষ দিন", note: "মালিক এর মধ্যে দিতে বাধ্য। ধারা ৩০" },
  { number: 12, unit: "মাস", title: "শ্রম আদালতে যাওয়া", note: "টাকা বাকি পড়ার দিন থেকে। ধারা ১৩২" },
];

/** How long each limit is, for someone who has not said when the factory closed. */
export function LimitLengths() {
  return (
    <ul className="limits">
      {LENGTHS.map(({ number, unit, title, note }) => (
        <li key={title}>
          <strong><b>{toBanglaDigits(number)}</b> {unit}</strong>
          <h3>{title}</h3>
          <p>{note}</p>
        </li>
      ))}
    </ul>
  );
}
