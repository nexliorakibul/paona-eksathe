import { describe, expect, it } from "vitest";
import type { Member } from "./groups";
import { askingPath, claimPath } from "./path";

const member = (confirmations: number, isMine = false): Member => ({
  id: "1", name: "রিনা", joinedYear: 2023, confirmedByMe: false, excluded: false, dues: null, isMine, confirmations,
});
const group = (canSeeLetter: boolean, members: Member[]) => ({
  id: "g1", factoryName: "ডেমো অ্যাপারেলস", canSeeLetter, canConfirm: !canSeeLetter, members,
  verifiedCount: members.filter(({ confirmations }) => confirmations >= 2).length,
});
const states = (steps: { state: string }[]) => steps.map(({ state }) => state).join(" ");

describe("claimPath", () => {
  it("starts at the calculation and moves on to a group", () => {
    expect(states(claimPath(null, null))).toBe("now later later later");
    expect(states(claimPath(6_000_000, null))).toBe("done now later later");
    expect(claimPath(6_000_000, null)[0].note).toBe("আপনার কমপক্ষে ৬০,০০০ টাকা");
  });

  it("counts the people a representative still has to get confirmed", () => {
    const steps = claimPath(null, group(true, [member(2), member(0), member(1)]));
    expect(states(steps)).toBe("done done now later");
    expect(steps[2].word).toBe("৩ জনে ১ জন");
    expect(steps[2].cells?.map(({ kind }) => kind)).toEqual(["done", "half", "open"]);
    expect(states(claimPath(null, group(true, [member(2)])))).toBe("done done done now");
  });

  it("counts a worker's own two confirmations, not those of the group", () => {
    const steps = claimPath(null, group(false, [member(1, true), member(0)]));
    expect(states(steps)).toBe("done done now later");
    expect(steps[2].word).toBe("২ জনে ১ জন");
    expect(states(claimPath(null, group(false, [member(2, true), member(0)])))).toBe("done done done now");
  });

  it("says so when the admin has left a worker out of the letter", () => {
    const steps = claimPath(null, group(false, [{ ...member(2, true), excluded: true }, member(2)]));
    expect(states(steps)).toBe("done done now later");
    expect(steps[2].word).toBe("বাদ আছে");
  });

  it("shows the visitor's own total, and only when it is surely theirs", () => {
    const dues = { section20: 7_000_000, section26: 9_000_000 };
    const own = { ...member(1, true), dues };
    expect(claimPath(6_000_000, group(false, [own]))[0].note).toBe("আপনার কমপক্ষে ৭০,০০০ টাকা");
    expect(claimPath(null, group(false, [own, own]))[0].note).toBe("২ জনের তথ্য দিয়েছেন");
  });

  it("joins the cells into one bar for a large group", () => {
    const many = Array.from({ length: 30 }, (_, i) => member(i < 28 ? 2 : 0));
    expect(claimPath(null, group(true, many))[2].cells).toEqual([{ kind: "done", size: 28 }, { kind: "open", size: 2 }]);
    expect(claimPath(null, group(true, [...many, ...many, ...many, ...many]))[2].word).toBe("১১২/১২০ জন");
  });

  it("sends an empty group back to the calculation", () => {
    expect(states(claimPath(null, group(true, [])))).toBe("now done later later");
  });
});

describe("askingPath", () => {
  it("has one cell for each question, also when an earlier one is opened again", () => {
    const [first] = askingPath([true, true, true, false, false], 1);
    expect(first.word).toBe("৫টির মধ্যে ২");
    expect(first.cells?.map(({ kind }) => kind)).toEqual(["done", "now", "done", "later", "later"]);
  });

  it("counts under the group for someone who has already calculated", () => {
    const steps = askingPath([true, false], 1, 1);
    expect(steps.map(({ state }) => state)).toEqual(["done", "now", "later", "later"]);
    expect(steps[1].word).toBe("২টির মধ্যে ২");
  });
});
