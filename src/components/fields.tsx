"use client";

import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { MONTHS, toBanglaDigits } from "@/lib/format";
import { useThisYear } from "@/lib/this-year";

type FieldProps = { name: string; label: string; hint?: string; error?: string };

const describe = ({ name, hint, error }: FieldProps) =>
  [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;

function Notes({ name, error }: FieldProps) {
  return error ? <p className="error" id={`${name}-error`}>{error}</p> : null;
}

/** A group of inputs that answer one question together. */
function FieldGroup({ children, ...props }: FieldProps & { children: ReactNode }) {
  return (
    <fieldset className={props.error ? "field is-wrong" : "field"} aria-describedby={describe(props)}>
      <legend>{props.label}</legend>
      {props.hint && <p className="soft small" id={`${props.name}-hint`}>{props.hint}</p>}
      {children}
      <Notes {...props} />
    </fieldset>
  );
}

export function TextField({ type = "text", maxLength, ...props }: FieldProps & {
  type?: "text" | "email" | "password";
  maxLength?: number;
}) {
  const { name, label, hint, error } = props;
  return (
    <div className={error ? "field is-wrong" : "field"}>
      <label htmlFor={name}>{label}</label>
      {hint && <p className="soft small" id={`${name}-hint`}>{hint}</p>}
      <div className="box">
        <input
          id={name}
          name={name}
          type={type}
          maxLength={maxLength}
          autoComplete={type === "email" ? "username" : type === "password" ? "current-password" : "off"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe(props)}
        />
      </div>
      <Notes {...props} />
    </div>
  );
}

export function YesNoField({ value, ...props }: FieldProps & { value?: "yes" | "no" }) {
  return (
    <FieldGroup {...props}>
      <div className="keys">
        {[["yes", "হ্যাঁ"], ["no", "না"]].map(([key, text]) => (
          <label key={key}>
            <input type="radio" name={props.name} value={key} defaultChecked={value === key} />
            <span><CheckIcon /> {text}</span>
          </label>
        ))}
      </div>
    </FieldGroup>
  );
}

/** Three menus in Bangla, for a form that has room for one line. The browser's own date box shows English. */
export function DateField({ value = "", yearsBack, ...props }: FieldProps & { value?: string; yearsBack: number }) {
  const thisYear = useThisYear();
  const [year, month, day] = value.split("-").map(Number);
  const menus = [
    { part: "day", title: "তারিখ", chosen: day, options: Array.from({ length: 31 }, (_, i) => [i + 1, toBanglaDigits(i + 1)]) },
    { part: "month", title: "মাস", chosen: month, options: MONTHS.map((name, i) => [i + 1, name]) },
    { part: "year", title: "সাল", chosen: year, options: Array.from({ length: yearsBack + 1 }, (_, i) => [thisYear - i, toBanglaDigits(thisYear - i)]) },
  ];
  return (
    <FieldGroup {...props}>
      <div className="menus">
        {menus.map(({ part, title, chosen, options }) => (
          <div className="box" key={part}>
            <select name={`${props.name}-${part}`} aria-label={title} defaultValue={chosen || ""} aria-invalid={props.error ? true : undefined}>
              <option value="" disabled>{title}</option>
              {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
            </select>
          </div>
        ))}
      </div>
    </FieldGroup>
  );
}

/** Joins the three menus into "2026-12-10", or "" while one is still open. */
export function readDate(data: FormData, name: string): string {
  const [year, month, day] = ["year", "month", "day"].map((part) => String(data.get(`${name}-${part}`) ?? ""));
  return year && month && day ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : "";
}

/** Moves to the first field that is marked wrong. It is marked only after React has rendered. */
export function focusFirstWrong(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>(".field.is-wrong :is(input, select)")?.focus());
}
