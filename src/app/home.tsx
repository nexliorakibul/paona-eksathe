"use client";

import type { ReactNode } from "react";
import { FirstVisit } from "@/app/first-visit";
import { MyClaim } from "@/app/my-claim";
import { Notice, useNotice } from "@/components/notice";
import { nextStep } from "@/lib/journey";
import { useMyGroups } from "@/lib/my-groups";
import { clearClaim, saveClaim, useSavedClaim } from "@/lib/saved-claim";

export function Home({ questions }: { questions: ReactNode }) {
  const claim = useSavedClaim();
  const { group, waitingStep } = useMyGroups();
  const [notice, setNotice] = useNotice();

  return (
    <>
      {claim ? (
        <MyClaim
          claim={claim}
          group={group}
          step={waitingStep ?? nextStep(true, group)}
          onDelete={() => {
            clearClaim();
            setNotice({ text: "এই ফোন থেকে হিসাব মুছে গেছে।", undo: () => saveClaim(claim) });
            window.scrollTo(0, 0);
          }}
          questions={questions}
        />
      ) : (
        <FirstVisit
          group={group}
          groupStep={waitingStep ?? (group && nextStep(false, group))}
          questions={questions}
        />
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
