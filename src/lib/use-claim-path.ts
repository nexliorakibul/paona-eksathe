import { calculateDues } from "./dues";
import type { Progress } from "./journey";
import { claimPath, type PathStep } from "./path";
import { useSavedClaim } from "./saved-claim";

/** Where the claim of whoever uses this phone stands, seen from one group. */
export function useClaimPath(group: Progress | null): PathStep[] {
  const claim = useSavedClaim();
  return claimPath(claim && calculateDues(claim).retrenchment.totalPaisa, group);
}
