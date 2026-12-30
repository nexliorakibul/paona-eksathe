import { expect, it } from "vitest";
import { formatDate, formatTaka, parseNumber, formatDecimal, daysUntil } from "./format";

it("groups taka in lakh and crore with Bangla digits", () => {
  expect(formatTaka(6_000_000)).toBe("৬০,০০০ টাকা");
  expect(formatTaka(2_040_000_000)).toBe("২,০৪,০০,০০০ টাকা");
});

it("writes dates in Bangla", () => {
  expect(formatDate("2026-07-16")).toBe("১৬ জুলাই ২০২৬");
});

it("reads Bangla and English digits", () => {
  expect(parseNumber("৮,০০০")).toBe(8000);
  expect(parseNumber(" 14000 ")).toBe(14000);
  expect(parseNumber("১.৫")).toBe(1.5);
});

it("rejects anything that is not a number", () => {
  for (const text of ["", "abc", "-5", "1.2.3", "৮ হাজার"]) expect(parseNumber(text)).toBeNaN();
});

it("keeps the decimal point apart from the digit before it", () => {
  expect(formatDecimal(2.5)).toBe("২\u2009.৫");
  expect(formatDecimal(2)).toBe("২");
});

it("counts the days left until a date", () => {
  expect(daysUntil("2027-01-09", "2026-12-31")).toBe(9);
  expect(daysUntil("2026-12-31", "2026-12-31")).toBe(0);
  expect(daysUntil("2026-12-30", "2026-12-31")).toBe(-1);
});
