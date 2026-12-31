import { useEffect, useMemo, useSyncExternalStore } from "react";
import { validate, type DuesInput } from "./dues";
import { CLAIM_KEY } from "./first-look";

const listeners = new Set<() => void>();

/** What this phone did not store, because it is full or blocks storage. It lasts until the page is closed. */
let unsaved: string | null = null;

function read(): string | null {
  try {
    return unsaved ?? localStorage.getItem(CLAIM_KEY);
  } catch {
    return unsaved;
  }
}

function write(text: string | null) {
  unsaved = null;
  try {
    if (text === null) localStorage.removeItem(CLAIM_KEY);
    else localStorage.setItem(CLAIM_KEY, text);
  } catch {
    unsaved = text;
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

export function useSavedClaim(): DuesInput | null {
  const text = useSyncExternalStore(subscribe, read, () => null);
  useEffect(() => { delete document.documentElement.dataset.claim; }, []);
  return useMemo(() => parseClaim(text), [text]);
}
