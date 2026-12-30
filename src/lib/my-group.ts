import { useEffect, useState } from "react";
import type { GroupView } from "./groups";

/** The newest group of whoever uses this browser, or null. Never creates a session. */
async function loadMyGroup(): Promise<GroupView | null> {
  // The database library is large, so someone who never opened a group does not download it.
  if (!Object.keys(localStorage).some((key) => key.startsWith("sb-"))) return null;
  const { hasSession, listGroups, viewGroup } = await import("./groups");
  if (!(await hasSession())) return null;
  const [newest] = await listGroups();
  return newest ? viewGroup(newest.id) : null;
}

export function useMyGroup(): GroupView | null {
  const [group, setGroup] = useState<GroupView | null>(null);

  useEffect(() => {
    let wanted = true;
    // Without a connection the home page simply shows no group.
    loadMyGroup().then((found) => { if (wanted) setGroup(found); }, () => {});
    return () => { wanted = false; };
  }, []);

  return group;
}
