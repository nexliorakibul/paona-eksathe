import { describe, expect, it } from "vitest";
import { readClaim, readDate } from "./claim-form";

const answers = {
  "joinedOn-day": "1", "joinedOn-month": "6", "joinedOn-year": "2023",
  "closedOn-day": "10", "closedOn-month": "12", "closedOn-year": "2026",
  basic: "৮,০০০", gross: "14000", unpaid: "২", permanent: "yes",
};

function form(change: Record<string, string> = {}): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries({ ...answers, ...change })) data.set(name, value);
  return data;
}

describe("readDate", () => {
  it("joins day, month and year", () => {
    expect(readDate(form(), "joinedOn")).toBe("2023-06-01");
  });

  it("is empty until all three are chosen", () => {
    expect(readDate(form({ "joinedOn-month": "" }), "joinedOn")).toBe("");
    expect(readDate(new FormData(), "joinedOn")).toBe("");
  });
});

describe("readClaim", () => {
  it("reads every answer", () => {
    expect(readClaim(form())).toEqual({
      errors: {},
      input: {
        joinedOn: "2023-06-01", closedOn: "2026-12-10",
        basicPaisa: 800_000, grossPaisa: 1_400_000, unpaidMonths: 2, isPermanent: true,
      },
    });
  });

  it("uses the closing date of the group when there is one", () => {
    expect(readClaim(form(), "2026-06-16").input.closedOn).toBe("2026-06-16");
  });

  it("tells a missing date from one that does not exist", () => {
    expect(readClaim(form({ "joinedOn-day": "" })).errors.joinedOn).toBe("যোগ দেওয়ার তারিখ দিন");
    expect(readClaim(form({ "joinedOn-day": "31", "joinedOn-month": "2" })).errors.joinedOn).toMatch(/এত দিন নেই/);
  });

  it("puts a clash between two dates on the joining date", () => {
    expect(readClaim(form({ "joinedOn-year": "2027" })).errors).toEqual({
      joinedOn: "যোগ দেওয়ার তারিখ কারখানা বন্ধ হওয়ার আগে হতে হবে",
    });
  });
});
