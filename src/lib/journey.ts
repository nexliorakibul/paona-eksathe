import { toBanglaDigits } from "./format";
import type { GroupView, Member } from "./groups";

/** How many co-workers must confirm an entry before it counts. The database checks the same number. */
export const CONFIRMATIONS_NEEDED = 2;

/** The path of a claim, in order. */
export const STAGES = ["calculate", "group", "confirm", "letter"] as const;
export type Stage = (typeof STAGES)[number];

/** An entry that still needs a co-worker to say "I know her". */
export const isWaiting = (member: Member): boolean =>
  !member.excluded && member.confirmations < CONFIRMATIONS_NEEDED;

export type Progress = Pick<
  GroupView,
  "id" | "factoryName" | "canSeeLetter" | "canConfirm" | "verifiedCount" | "members"
>;

export const ownEntries = (group: Progress): Member[] => group.members.filter((member) => member.isMine);

/** The entry that is surely about the visitor. Someone can also write for co-workers who have no phone. */
export function selfIn(group: Progress): Member | null {
  const mine = ownEntries(group);
  return group.canConfirm && mine.length === 1 ? mine[0] : null;
}

/** The entry of this visitor that is furthest from being confirmed. None if an admin has left them all out. */
export const slowestOwnEntry = (group: Progress): Member | undefined =>
  ownEntries(group).filter((member) => !member.excluded).sort((a, b) => a.confirmations - b.confirmations)[0];

/** Where a visitor stands: the first stage that still needs something. */
export function currentStage(hasCalculated: boolean, group: Progress | null): Stage {
  if (!group) return hasCalculated ? "group" : "calculate";
  // The representative looks after everyone. A worker waits only for their own entry.
  if (group.canSeeLetter) return group.verifiedCount > 0 && !group.members.some(isWaiting) ? "letter" : "confirm";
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
    if (stage === "letter") {
      return {
        title: "দাবিপত্র তৈরি আছে",
        text: `${group.factoryName}: যাচাই করা ${toBanglaDigits(group.verifiedCount)} জনের পাওনা এক চিঠিতে।`,
        action: "দাবিপত্র দেখি",
        href: `${page}/dabipotro`,
      };
    }
    const waiting = group.members.filter(isWaiting).length;
    return {
      title: waiting > 0 ? `আরও ${toBanglaDigits(waiting)} জনের যাচাই বাকি` : "সহকর্মীদের লিংক পাঠান",
      text: waiting > 0
        ? `${group.factoryName}: ${toBanglaDigits(group.verifiedCount)} জন যাচাই করা। চেনা সহকর্মীদের লিংক পাঠান।`
        : `${group.factoryName}: দলে এখনো কেউ তথ্য দেননি।`,
      action: "দলের পাতা দেখি",
      href: page,
    };
  }

  const toGroup = { action: "দলের পাতা দেখি", href: page };
  if (stage === "letter") {
    return {
      ...toGroup,
      title: "আপনার তথ্য যাচাই হয়েছে",
      text: `${group.factoryName}: দাবিপত্রে নাম দিয়ে থাকলে প্রতিনিধির কাছে গিয়ে সই করুন।`,
    };
  }
  const own = slowestOwnEntry(group);
  if (!own) {
    return {
      ...toGroup,
      title: "আপনার তথ্য মোট হিসাবে নেই",
      text: `${group.factoryName}: অ্যাডমিন বাদ রেখেছেন। কারণ জানতে প্রতিনিধির সঙ্গে কথা বলুন।`,
    };
  }
  return {
    ...toGroup,
    title: `আরও ${toBanglaDigits(CONFIRMATIONS_NEEDED - own.confirmations)} জনের নিশ্চিত করা দরকার`,
    text: `${group.factoryName}: যাঁরা আপনাকে চেনেন, তাঁদের দলের পাতায় “আমি চিনি” চাপতে বলুন।`,
  };
}
