import { describe, expect, it } from "vitest";
import { calculateDeadlines, calculateDues, isDate, validate, type DuesInput } from "./dues";

const taka = (amount: number) => amount * 100;

/** The worked example in the plan: 3 years, two unpaid months. */
const example: DuesInput = {
  joinedOn: "2023-06-01",
  closedOn: "2026-06-16",
  basicPaisa: taka(8_000),
  grossPaisa: taka(14_000),
  unpaidMonths: 2,
  isPermanent: true,
};

describe("calculateDues", () => {
  it("matches the worked example under both sections", () => {
    const dues = calculateDues(example);
    expect(dues.completedYears).toBe(3);
    expect(dues.retrenchment).toEqual({
      unpaidPaisa: taka(28_000),
      compensationPaisa: taka(24_000),
      noticePaisa: taka(8_000),
      totalPaisa: taka(60_000),
    });
    expect(dues.termination?.noticePaisa).toBe(taka(32_000));
    expect(dues.termination?.totalPaisa).toBe(taka(84_000));
  });

  it("adds up to the group totals in the plan for 340 workers", () => {
    const dues = calculateDues(example);
    expect(dues.retrenchment.totalPaisa * 340).toBe(taka(20_400_000));
    expect(dues.termination!.totalPaisa * 340).toBe(taka(28_560_000));
  });

  it("counts only completed years", () => {
    const years = (joinedOn: string, closedOn: string) =>
      calculateDues({ ...example, joinedOn, closedOn }).completedYears;
    expect(years("2023-07-16", "2026-06-16")).toBe(2);
    expect(years("2023-06-16", "2026-06-16")).toBe(3);
    expect(years("2023-06-17", "2026-06-16")).toBe(2);
  });

  it("handles someone who joined on 29 February", () => {
    const years = (closedOn: string) =>
      calculateDues({ ...example, joinedOn: "2024-02-29", closedOn }).completedYears;
    expect(years("2025-02-28")).toBe(0);
    expect(years("2025-03-01")).toBe(1);
  });

  it("gives only unpaid wages under section 20 before one year", () => {
    const dues = calculateDues({ ...example, joinedOn: "2025-12-01" });
    expect(dues.retrenchment.compensationPaisa).toBe(0);
    expect(dues.retrenchment.noticePaisa).toBe(0);
    expect(dues.retrenchment.totalPaisa).toBe(taka(28_000));
  });

  it("leaves out section 26 for a worker who is not permanent", () => {
    expect(calculateDues({ ...example, isPermanent: false }).termination).toBeNull();
  });

  it("keeps half months exact", () => {
    const dues = calculateDues({ ...example, grossPaisa: taka(12_501), unpaidMonths: 1.5 });
    expect(dues.retrenchment.unpaidPaisa).toBe(1_875_150);
  });

  it("notes when a gratuity scheme could pay more", () => {
    const flag = (joinedOn: string) =>
      calculateDues({ ...example, joinedOn }).gratuityMayBeHigher;
    expect(flag("2023-06-01")).toBe(false);
    expect(flag("2023-10-01")).toBe(true);
    expect(flag("2014-06-01")).toBe(true);
    // Ten years and nine days: the 45-day rate starts here.
    expect(flag("2016-12-01")).toBe(true);
  });
});

describe("validate", () => {
  it("accepts the worked example", () => expect(validate(example)).toEqual([]));

  it.each([
    [{ joinedOn: "" }, "joined_required"],
    [{ closedOn: "2026-02-31" }, "closed_required"],
    [{ closedOn: "2020-01-01" }, "closed_before_joined"],
    [{ joinedOn: "1960-01-01" }, "service_too_long"],
    [{ basicPaisa: 0 }, "basic_required"],
    [{ basicPaisa: taka(1_000_001) }, "basic_too_high"],
    [{ grossPaisa: Number.NaN }, "gross_required"],
    [{ grossPaisa: taka(1_000_001) }, "gross_too_high"],
    [{ basicPaisa: taka(20_000) }, "basic_above_gross"],
    [{ unpaidMonths: -1 }, "unpaid_invalid"],
    [{ unpaidMonths: Number.NaN }, "unpaid_invalid"],
  ] as const)("rejects %o", (change, error) => {
    expect(validate({ ...example, ...change })).toEqual([error]);
  });
});

describe("isDate", () => {
  it("knows the length of every month", () => {
    expect(isDate("2026-11-30")).toBe(true);
    expect(isDate("2026-11-31")).toBe(false);
    expect(isDate("2024-02-29")).toBe(true);
    expect(isDate("2026-02-29")).toBe(false);
    expect(isDate("")).toBe(false);
  });
});

describe("calculateDeadlines", () => {
  it("gives 30 days for the written complaint", () => {
    expect(calculateDeadlines("2026-06-16", 0).complaintBy).toBe("2026-07-16");
  });

  it("skips Fridays when counting 30 working days", () => {
    // 16 June 2026 is a Tuesday. Five Fridays fall in the period.
    expect(calculateDeadlines("2026-06-16", 0).employerPaysBy).toBe("2026-07-21");
  });

  it("moves the wage claim earlier for older unpaid months", () => {
    expect(calculateDeadlines("2026-06-16", 0).wageClaimBy).toBe("2027-06-16");
    expect(calculateDeadlines("2026-06-16", 2).wageClaimBy).toBe("2027-04-16");
  });

  it("does not run past the end of a short month", () => {
    expect(calculateDeadlines("2026-03-31", 1).wageClaimBy).toBe("2027-02-28");
  });
});
