"use client";

import { useRef, useState } from "react";
import { MONTHS, formatDate, toBanglaDigits } from "@/lib/format";
import { useThisYear } from "@/lib/this-year";

/** Four columns of five. One place goes to "আরও আগে", and on later pages one more to the way back. */
const PAGE = 20;

const pad = (number: number) => String(number).padStart(2, "0");
const daysIn = (year: string, month: string) => new Date(Number(year) || 2024, Number(month) || 1, 0).getDate();

/** The first page holds 19 years and every page after it 18. */
const pageOf = (yearsAgo: number) => (yearsAgo < PAGE - 1 ? 0 : 1 + Math.floor((yearsAgo - (PAGE - 1)) / (PAGE - 2)));

type Part = "year" | "month" | "day";
type Props = {
  /** "2023-06-01", or "2023-06-" until the day is chosen. */
  value: string;
  onChange: (value: string) => void;
  yearsBack: number;
};

/** A date in three taps. No keyboard, no scrolling and no English, unlike the browser's own date box. */
export function DateTiles({ value, onChange, yearsBack }: Props) {
  const thisYear = useThisYear();
  const root = useRef<HTMLDivElement>(null);
  const [year = "", month = "", day = ""] = value.split("-");
  const chosen: Record<Part, string> = { year, month, day };
  const [open, setOpen] = useState<Part>(() => (!year ? "year" : !month ? "month" : "day"));
  const [page, setPage] = useState(() => (year ? pageOf(thisYear - Number(year)) : 0));

  function choose(part: Part, picked: string) {
    const next = { ...chosen, [part]: picked };
    // 31 May becomes no day at all when the month changes to June.
    if (Number(next.day) > daysIn(next.year, next.month)) next.day = "";
    onChange(`${next.year}-${next.month}-${next.day}`);
    const missing = (["year", "month", "day"] as const).find((name) => !next[name]);
    if (!missing) return;
    setOpen(missing);
    // The next tiles can take focus only after React has shown them.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-part="${missing}"]`)?.focus({ preventScroll: true }));
  }

  const from = page === 0 ? 0 : PAGE - 1 + (page - 1) * (PAGE - 2);
  const years = Array.from({ length: yearsBack + 1 }, (_, ago) => thisYear - ago);
  const shown = years.slice(from, from + (page === 0 ? PAGE - 1 : PAGE - 2));

  const parts = [
    {
      part: "year" as const,
      title: "সাল",
      ask: "কোন সাল?",
      text: toBanglaDigits(year),
      tiles: shown.map((item) => [String(item), toBanglaDigits(item)]),
    },
    {
      part: "month" as const,
      title: "মাস",
      ask: "কোন মাস?",
      text: MONTHS[Number(month) - 1],
      tiles: MONTHS.map((name, index) => [pad(index + 1), name]),
    },
    {
      part: "day" as const,
      title: "তারিখ",
      ask: year && month ? `${MONTHS[Number(month) - 1]} ${toBanglaDigits(year)}-এর কত তারিখ?` : "কত তারিখ?",
      text: toBanglaDigits(Number(day)),
      tiles: Array.from({ length: daysIn(year, month) }, (_, index) => [pad(index + 1), toBanglaDigits(index + 1)]),
    },
  ];

  return (
    <div className="date" ref={root}>
      {parts.map(({ part, title, ask, text, tiles }) => (
        <div key={part} className={["date-part", open === part && "is-open", chosen[part] && "is-filled"].filter(Boolean).join(" ")}>
          <button className="date-head" type="button" aria-expanded={open === part} onClick={() => setOpen(part)}>
            <small>{title}</small> <b>{chosen[part] ? text : "বেছে নিন"}</b>
          </button>
          <div className="tiles" role="group" aria-label={ask} data-part={part} tabIndex={-1}>
            <p aria-hidden="true">{ask}</p>
            <div className={`tile-grid is-${part}`}>
              {part === "year" && page > 0 && (
                <button className="tile is-way" type="button" onClick={() => setPage(page - 1)}>পরের সাল</button>
              )}
              {tiles.map(([key, label]) => (
                <button key={key} className="tile" type="button" aria-pressed={chosen[part] === key} onClick={() => choose(part, key)}>
                  {label}
                </button>
              ))}
              {part === "year" && from + shown.length < years.length && (
                <button className="tile is-way" type="button" onClick={() => setPage(page + 1)}>আরও আগে</button>
              )}
            </div>
          </div>
        </div>
      ))}
      <p className="date-said" role="status">{year && month && day && formatDate(value)}</p>
    </div>
  );
}
