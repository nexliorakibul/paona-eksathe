import { toBanglaDigits } from "./format";
import type { GroupView } from "./groups";

/** How many co-workers must confirm an entry before it counts. The database checks the same number. */
export const CONFIRMATIONS_NEEDED = 2;

/** The path of a claim, in order. */
export const STAGES = ["calculate", "group", "confirm", "letter"] as const;
export type Stage = (typeof STAGES)[number];

type Progress = Pick<GroupView, "id" | "factoryName" | "canSeeLetter" | "verifiedCount" | "members">;

/** The entry of this visitor that is furthest from being confirmed. */
const slowestOwnEntry = (group: Progress) =>
  group.members.filter((member) => member.isMine).sort((a, b) => a.confirmations - b.confirmations)[0];

/** Where a visitor stands: the first stage that still needs something. */
export function currentStage(hasCalculated: boolean, group: Progress | null): Stage {
  if (!group) return hasCalculated ? "group" : "calculate";
  // The representative can print as soon as one entry counts. A worker waits for their own.
  if (group.canSeeLetter) return group.verifiedCount > 0 ? "letter" : "confirm";
  const own = slowestOwnEntry(group);
  return own && own.confirmations >= CONFIRMATIONS_NEEDED ? "letter" : "confirm";
}

export type NextStep = { title: string; text: string; action: string; href: string };

/** What to do now, in words, with the page to do it on. */
export function nextStep(hasCalculated: boolean, group: Progress | null): NextStep {
  const stage = currentStage(hasCalculated, group);
  if (!group) {
    return stage === "calculate"
      ? {
          title: "নিজের পাওনা হিসাব করুন",
          text: "সাতটি ছোট প্রশ্ন। লগইন, নাম বা ফোন নম্বর লাগে না।",
          action: "হিসাব শুরু করি",
          href: "/hisab",
        }
      : {
          title: "সহকর্মীদের নিয়ে দল করুন",
          text: "একজন দল খুলে লিংক পাঠাবেন। লিংক পেয়ে থাকলে সেটি খুলে যোগ দিন।",
          action: "দল খুলি",
          href: "/dol",
        };
  }

  const page = `/dol/${group.id}`;
  if (group.canSeeLetter) {
    return stage === "letter"
      ? {
          title: "দাবিপত্র তৈরি আছে",
          text: `${group.factoryName}: যাচাই করা ${toBanglaDigits(group.verifiedCount)} জনের পাওনা এক চিঠিতে।`,
          action: "দাবিপত্র দেখি",
          href: `${page}/dabipotro`,
        }
      : {
          title: "সহকর্মীদের যাচাই বাকি",
          text: `${group.factoryName}: ${toBanglaDigits(CONFIRMATIONS_NEEDED)} জন সহকর্মী চিনলে একজনের তথ্য যাচাই হয়।`,
          action: "দলের পাতা দেখি",
          href: page,
        };
  }

  const missing = CONFIRMATIONS_NEEDED - (slowestOwnEntry(group)?.confirmations ?? 0);
  return stage === "letter"
    ? {
        title: "আপনার তথ্য যাচাই হয়েছে",
        text: `${group.factoryName}: এবার প্রতিনিধির কাছে গিয়ে দাবিপত্রে সই করুন।`,
        action: "দলের পাতা দেখি",
        href: page,
      }
    : {
        title: `আরও ${toBanglaDigits(missing)} জনের নিশ্চিত করা দরকার`,
        text: `${group.factoryName}: যাঁরা আপনাকে চেনেন, তাঁদের দলের পাতায় “আমি চিনি” চাপতে বলুন।`,
        action: "দলের পাতা দেখি",
        href: page,
      };
}
