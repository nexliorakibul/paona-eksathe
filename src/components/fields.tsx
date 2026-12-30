"use client";

import { useSyncExternalStore, type ChangeEvent } from "react";
import { MONTHS, formatTyped, toBanglaDigits } from "@/lib/format";

type FieldProps = { name: string; error?: string };

export function TextField({ name, label, hint, error, type = "text", numeric = false, maxLength }: FieldProps & {
  label: string;
  hint?: string;
  type?: "text" | "email" | "password";
  numeric?: boolean;
  maxLength?: number;
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && <p className="soft" id={`${name}-hint`}>{hint}</p>}
      <input
        id={name}
        name={name}
        type={type}
        inputMode={numeric ? "decimal" : undefined}
        maxLength={maxLength}
        autoComplete={type === "email" ? "username" : type === "password" ? "current-password" : "off"}
        onChange={numeric ? tidyNumber : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}

/** Groups the digits as they are typed. Left alone while someone edits the middle of the number. */
function tidyNumber({ currentTarget: input }: ChangeEvent<HTMLInputElement>) {
  if (input.selectionStart === input.value.length) input.value = formatTyped(input.value);
}

const neverChanges = () => () => {};

/** The year on this device. The prebuilt page cannot know it, so it starts from the release year. */
const useThisYear = () => useSyncExternalStore(neverChanges, () => new Date().getFullYear(), () => 2026);

/** Three menus in Bangla. The browser's own date box shows English and is slow for a date years ago. */
export function DateField({ name, label, hint, error, yearsBack }: FieldProps & {
  label: string;
  hint?: string;
  yearsBack: number;
}) {
  const thisYear = useThisYear();
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  const menus = [
    { part: "day", title: "দিন", options: Array.from({ length: 31 }, (_, i) => [i + 1, toBanglaDigits(i + 1)]) },
    { part: "month", title: "মাস", options: MONTHS.map((month, i) => [i + 1, month]) },
    { part: "year", title: "বছর", options: Array.from({ length: yearsBack + 1 }, (_, i) => [thisYear - i, toBanglaDigits(thisYear - i)]) },
  ];
  return (
    <fieldset className="field" aria-describedby={describedBy || undefined}>
      <legend>{label}</legend>
      {hint && <p className="soft" id={`${name}-hint`}>{hint}</p>}
      <div className="date">
        {menus.map(({ part, title, options }) => (
          <select key={part} name={`${name}-${part}`} aria-label={title} defaultValue="" aria-invalid={error ? true : undefined}>
            <option value="" disabled>{title}</option>
            {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        ))}
      </div>
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </fieldset>
  );
}

export function YesNoField({ name, legend, hint, error }: FieldProps & { legend: string; hint?: string }) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <fieldset className="field" aria-describedby={describedBy || undefined}>
      <legend>{legend}</legend>
      {hint && <p className="soft" id={`${name}-hint`}>{hint}</p>}
      <div className="keys">
        <label>হ্যাঁ <input type="radio" name={name} value="yes" /></label>
        <label>না <input type="radio" name={name} value="no" /></label>
      </div>
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </fieldset>
  );
}
