import { useSyncExternalStore } from "react";
import { validate, type DuesInput } from "./dues";

/** The last calculation, kept in this browser only so the home page can show it again. */
const KEY = "paona-claim";
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // Some browsers block storage in private windows.
  }
}

function write(text: string | null) {
  try {
    if (text === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, text);
  } catch {
    // Without storage the home page keeps showing the example.
  }
  listeners.forEach((listener) => listener());
}

export const saveClaim = (claim: DuesInput) => write(JSON.stringify(claim));
export const clearClaim = () => write(null);

export function parseClaim(text: string | null): DuesInput | null {
  if (!text) return null;
  try {
    const claim = JSON.parse(text) as DuesInput;
    return validate(claim).length === 0 ? claim : null;
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useSavedClaim = () => parseClaim(useSyncExternalStore(subscribe, read, () => null));
