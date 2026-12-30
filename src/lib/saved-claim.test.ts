import { describe, expect, it } from "vitest";
import { parseClaim } from "./saved-claim";

const claim = {
  joinedOn: "2023-06-01", closedOn: "2026-06-16",
  basicPaisa: 800_000, grossPaisa: 1_400_000, unpaidMonths: 2, isPermanent: true,
};

describe("parseClaim", () => {
  it("reads back a saved calculation", () => {
    expect(parseClaim(JSON.stringify(claim))).toEqual(claim);
  });

  it("ignores missing, broken or impossible data", () => {
    expect(parseClaim(null)).toBeNull();
    expect(parseClaim("{oops")).toBeNull();
    expect(parseClaim("null")).toBeNull();
    expect(parseClaim(JSON.stringify({ ...claim, basicPaisa: -1 }))).toBeNull();
    expect(parseClaim(JSON.stringify({ ...claim, joinedOn: 5 }))).toBeNull();
  });
});
