import { useEffect, useState, useSyncExternalStore } from "react";
import { SESSION_KEY_START } from "./first-look";
import type { GroupSummary, GroupView } from "./groups";
import type { NextStep } from "./journey";

function hasSavedSession(): boolean {
  try {
    return Object.keys(localStorage).some((key) => key.startsWith(SESSION_KEY_START));
  } catch {
    return false; // Some browsers block storage in private windows.
  }
}

/** Never creates a session. */
async function findGroups(): Promise<GroupSummary[]> {
  // The database library is large, so someone who never opened a group does not wait for it.
  if (!hasSavedSession()) return [];
  const { hasSession, listGroups } = await import("./groups");
  return (await hasSession()) ? listGroups() : [];
}

async function openGroup(id: string): Promise<GroupView> {
  const { viewGroup } = await import("./groups");
  return viewGroup(id);
}

type Found = { groups?: GroupSummary[]; newest?: GroupView | null; problem?: unknown };

const neverChanges = () => () => {};

/** What to do while the group is not known. Someone who has one must not be told to open another. */
const toGroups = (text: string): NextStep => ({ title: "আমার দল", text, action: "দলের পাতা দেখি", href: "/dol" });

/** The groups of whoever uses this browser. */
export function useMyGroups() {
  const mayHaveGroups = useSyncExternalStore(neverChanges, hasSavedSession, () => false);
  const [found, setFound] = useState<Found>();
  const [tries, setTries] = useState(1);

  useEffect(() => {
    let wanted = true;
    delete document.documentElement.dataset.groups;
    async function look() {
      const groups = await findGroups();
      if (wanted) setFound({ groups });
      const newest = groups.length > 0 ? await openGroup(groups[0].id) : null;
      if (wanted) setFound({ groups, newest });
    }
    look().catch((problem) => {
      if (wanted) setFound((now) => ({ groups: now?.groups, newest: null, problem }));
    });
    return () => {
      wanted = false;
      // Next.js keeps the page alive. By the next visit the newest group may be another one.
      setFound((now) => now && { groups: now.groups });
    };
  }, [tries]);

  const isLoading = mayHaveGroups && found?.newest === undefined;
  return {
    /** Newest first. Null while they are not known. */
    groups: found?.groups ?? (mayHaveGroups ? null : []),
    /** The newest group in full. */
    group: found?.newest ?? null,
    /** Takes the place of the next step until the group is known. */
    waitingStep: isLoading ? toGroups("দলের খবর আনা হচ্ছে…")
      : found?.problem ? toGroups("দলের খবর আনা গেল না। দলের পাতা খুলে দেখুন।")
      : null,
    problem: found?.problem,
    retry: () => setTries((number) => number + 1),
  };
}
