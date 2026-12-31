import { describe, expect, it } from "vitest";
import { claimAnswers, readClaim } from "./claim-form";

const answers = {
  joinedOn: "2023-06-01", closedOn: "2026-12-10",
  basic: "৮,০০০", gross: "14000", unpaid: "২", permanent: "yes",
};
const claim = {
  joinedOn: "2023-06-01", closedOn: "2026-12-10",
  basicPaisa: 800_000, grossPaisa: 1_400_000, unpaidMonths: 2, isPermanent: true,
};

describe("readClaim", () => {
  it("reads Bangla and English digits", () => {
    expect(readClaim(answers)).toEqual({ errors: {}, input: claim });
  });

  it("uses the closing date of the group when there is one", () => {
    expect(readClaim(answers, "2026-06-16").input.closedOn).toBe("2026-06-16");
  });

  it("asks for every answer that is missing", () => {
    expect(Object.keys(readClaim({}).errors).sort()).toEqual(
      ["basic", "closedOn", "gross", "joinedOn", "permanent", "unpaid"],
    );
  });

  it("does not take a half-chosen date", () => {
    expect(readClaim({ ...answers, joinedOn: "2023-06-" }).errors.joinedOn).toMatch(/বেছে নিন/);
  });

  it("puts a clash between two dates on the joining date", () => {
    expect(readClaim({ ...answers, joinedOn: "2027-06-01" }).errors).toEqual({
      joinedOn: "যোগ দেওয়ার তারিখ কারখানা বন্ধ হওয়ার আগে হতে হবে",
    });
  });
});

describe("claimAnswers", () => {
  it("opens a saved calculation with the same answers", () => {
    expect(readClaim(claimAnswers(claim)).input).toEqual(claim);
    const uneven = { ...claim, basicPaisa: 800_050, unpaidMonths: 2.5, isPermanent: false };
    expect(readClaim(claimAnswers(uneven)).input).toEqual(uneven);
  });
});
