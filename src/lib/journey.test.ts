import { describe, expect, it } from "vitest";
import type { Member } from "./groups";
import { currentStage, nextStep, selfIn } from "./journey";

const member = (isMine: boolean, confirmations: number): Member => ({
  id: "1", name: "রিনা", joinedYear: 2023, confirmedByMe: false, excluded: false, dues: null, isMine, confirmations,
});
const group = (canSeeLetter: boolean, verifiedCount: number, members: Member[]) => ({
  id: "g1", factoryName: "ডেমো অ্যাপারেলস", canSeeLetter, canConfirm: !canSeeLetter, verifiedCount, members,
});

describe("currentStage", () => {
  it("starts with the calculation, then a group", () => {
    expect(currentStage(false, null)).toBe("calculate");
    expect(currentStage(true, null)).toBe("group");
  });

  it("keeps a worker waiting until two co-workers confirm their entry", () => {
    expect(currentStage(true, group(false, 3, [member(true, 1), member(false, 2)]))).toBe("confirm");
    expect(currentStage(false, group(false, 3, [member(true, 2), member(false, 0)]))).toBe("letter");
  });

  it("waits for every entry someone wrote for others", () => {
    expect(currentStage(true, group(false, 1, [member(true, 2), member(true, 0)]))).toBe("confirm");
    expect(currentStage(true, group(false, 1, [member(false, 2)]))).toBe("confirm");
  });

  it("keeps the representative at confirming until nobody is waiting", () => {
    expect(currentStage(false, group(true, 0, []))).toBe("confirm");
    expect(currentStage(false, group(true, 1, [member(false, 2), member(false, 1)]))).toBe("confirm");
    expect(currentStage(false, group(true, 1, [member(false, 2)]))).toBe("letter");
  });

  it("does not wait for an entry the admin has left out", () => {
    const leftOut = { ...member(false, 0), excluded: true };
    expect(currentStage(false, group(true, 1, [member(false, 2), leftOut]))).toBe("letter");
    expect(currentStage(false, group(false, 1, [member(true, 2), { ...leftOut, isMine: true }]))).toBe("letter");
  });

  it("does not send a worker to the letter when the admin has left them out of it", () => {
    const leftOut = { ...member(true, 2), excluded: true };
    expect(currentStage(false, group(false, 1, [leftOut, member(false, 2)]))).toBe("confirm");
  });
});

describe("selfIn", () => {
  it("knows the visitor only when they wrote one entry, their own", () => {
    const own = member(true, 1);
    expect(selfIn(group(false, 0, [own, member(false, 0)]))).toBe(own);
    expect(selfIn(group(false, 0, [own, member(true, 0)]))).toBeNull();
    expect(selfIn({ ...group(false, 0, [own]), canConfirm: false })).toBeNull();
  });
});

describe("nextStep", () => {
  it("leads from the calculation to a group", () => {
    expect(nextStep(false, null).href).toBe("/hisab");
    expect(nextStep(true, null).href).toBe("/dol");
  });

  it("tells a worker how many confirmations are missing", () => {
    expect(nextStep(true, group(false, 0, [member(true, 0)])).title).toBe("আরও ২ জনের নিশ্চিত করা দরকার");
    expect(nextStep(true, group(false, 0, [member(true, 1)])).title).toBe("আরও ১ জনের নিশ্চিত করা দরকার");
    expect(nextStep(true, group(false, 1, [member(true, 2)])).title).toBe("আপনার তথ্য যাচাই হয়েছে");
    expect(nextStep(true, group(false, 1, [{ ...member(true, 2), excluded: true }])).title).toBe("আপনার তথ্য মোট হিসাবে নেই");
  });

  it("tells the representative how many people to chase", () => {
    expect(nextStep(false, group(true, 0, [])).title).toBe("সহকর্মীদের লিংক পাঠান");
    expect(nextStep(false, group(true, 1, [member(false, 2), member(false, 1)])).title).toBe("আরও ১ জনের যাচাই বাকি");
  });

  it("sends only the representative to the letter", () => {
    expect(nextStep(true, group(true, 7, [])).href).toBe("/dol/g1/dabipotro");
    expect(nextStep(true, group(false, 7, [member(true, 2)])).href).toBe("/dol/g1");
  });
});
