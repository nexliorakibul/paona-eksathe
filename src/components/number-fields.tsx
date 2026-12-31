"use client";

import type { ChangeEvent } from "react";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { formatTyped, parseNumber, toBanglaDigits } from "@/lib/format";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  isWrong?: boolean;
  describedBy?: string;
};

function numberInput({ id, value, onChange, isWrong, describedBy }: Props) {
  return {
    id,
    value,
    inputMode: "decimal",
    autoComplete: "off",
    "aria-invalid": isWrong || undefined,
    "aria-describedby": describedBy,
    // Groups the digits while typing, but leaves the text alone if someone edits the middle of it.
    onChange: ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) =>
      onChange(input.selectionStart === input.value.length ? formatTyped(input.value) : input.value),
    onBlur: () => {
      const tidy = formatTyped(value);
      // A number that stays the same is not a new answer: it would take the error message away.
      if (tidy !== value) onChange(tidy);
    },
  } as const;
}

const boxClass = (isWrong: boolean | undefined, more: string) => ["box", more, isWrong && "is-wrong"].filter(Boolean).join(" ");

/** An amount in taka. */
export function MoneyInput({ unit, className = "", ...props }: Props & { unit?: string; className?: string }) {
  return (
    <div className={boxClass(props.isWrong, className)}>
      <input {...numberInput(props)} />
      {unit && <span>{unit}</span>}
    </div>
  );
}

/** A small number that a thumb can change without the keyboard. */
export function Stepper({ label, max, className = "", ...props }: Props & { label: string; max: number; className?: string }) {
  const number = parseNumber(props.value) || 0;
  const change = (by: number) => props.onChange(toBanglaDigits(Math.min(max, Math.max(0, Math.round((number + by) * 100) / 100))));
  return (
    <div className={boxClass(props.isWrong, `stepper ${className}`)}>
      <button type="button" aria-label={`${label}: একটি কমান`} disabled={number <= 0} onClick={() => change(-1)}><MinusIcon /></button>
      <input {...numberInput(props)} />
      <button type="button" aria-label={`${label}: একটি বাড়ান`} disabled={number >= max} onClick={() => change(1)}><PlusIcon /></button>
    </div>
  );
}
