import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/** The year on this device. A page built ahead of time cannot know it, so it starts from the release year. */
export const useThisYear = () => useSyncExternalStore(neverChanges, () => new Date().getFullYear(), () => 2026);
