import { describe, expect, it } from "vitest";
import type { Member } from "./groups";
import { currentStage, nextStep } from "./journey";

const member = (isMine: boolean, confirmations: number): Member => ({
  id: "1", name: "রিনা", joinedYear: 2023, confirmedByMe: false, excluded: false, dues: null, isMine, confirmations,
});
const group = (canSeeLetter: boolean, verifiedCount: number, members: Member[]) => ({
  id: "g1", factoryName: "ডেমো অ্যাপারেলস", canSeeLetter, verifiedCount, members,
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

  it("lets the representative print once one entry counts", () => {
    expect(currentStage(false, group(true, 0, []))).toBe("confirm");
    expect(currentStage(false, group(true, 1, [member(false, 2)]))).toBe("letter");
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
  });

  it("sends only the representative to the letter", () => {
    expect(nextStep(true, group(true, 7, [])).href).toBe("/dol/g1/dabipotro");
    expect(nextStep(true, group(false, 7, [member(true, 2)])).href).toBe("/dol/g1");
  });
});
