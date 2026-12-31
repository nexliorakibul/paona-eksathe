import { describe, expect, it } from "vitest";
import { claimParts } from "./parts";

const claim = {
  joinedOn: "2023-06-01", closedOn: "2026-12-10",
  basicPaisa: 800_000, grossPaisa: 1_400_000, unpaidMonths: 2, isPermanent: true,
};
const added = (parts: { paisa: number }[]) => parts.reduce((sum, { paisa }) => sum + paisa, 0);

describe("claimParts", () => {
  it("splits the total into parts that add up to it", () => {
    const { section20, section26 } = claimParts(claim);
    expect(section20.totalPaisa).toBe(6_000_000);
    expect(added(section20.parts)).toBe(section20.totalPaisa);
    expect(section26!.totalPaisa).toBe(8_400_000);
    expect(added(section26!.parts)).toBe(section26!.totalPaisa);
  });

  it("draws one block for each month and year", () => {
    const { section20, section26 } = claimParts(claim);
    expect(section20.parts.map(({ blocks }) => blocks.length)).toEqual([2, 3, 1]);
    expect(section26!.parts.map(({ blocks }) => blocks.length)).toEqual([2, 3, 4]);
    for (const part of [...section20.parts, ...section26!.parts]) expect(added(part.blocks)).toBe(part.paisa);
  });

  it("gives half a month a block of half the money", () => {
    const [unpaid] = claimParts({ ...claim, unpaidMonths: 2.5 }).section20.parts;
    expect(unpaid.blocks.map(({ paisa }) => paisa)).toEqual([1_400_000, 1_400_000, 700_000]);
    expect(unpaid.sum).toBe("১৪,০০০ × ২\u200a.৫ মাস");
  });

  it("leaves out what is not owed", () => {
    const newcomer = claimParts({ ...claim, joinedOn: "2026-08-01", unpaidMonths: 0, isPermanent: false });
    expect(newcomer.section20.parts).toEqual([]);
    expect(newcomer.section26).toBeNull();
  });
});
