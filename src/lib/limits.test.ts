import { describe, expect, it } from "vitest";
import { claimLimits, daysLeftText } from "./limits";

describe("claimLimits", () => {
  it("counts the days left and the days in all", () => {
    const [complaint, payment, court] = claimLimits("2026-12-10", 2, "2026-12-31");
    expect(complaint).toMatchObject({ key: "complaint", daysLeft: 9, daysInAll: 30 });
    expect(complaint.when).toBe("৯\u00a0জানুয়ারি\u00a0২০২৭\u2011এর মধ্যে, রেজিস্ট্রি ডাকে।");
    expect(payment.daysLeft).toBe(14);
    expect(court.daysLeft).toBe(283);
  });

  it("goes below zero once a day has passed, and says so", () => {
    const [complaint] = claimLimits("2026-12-10", 2, "2027-01-10");
    expect(complaint.daysLeft).toBe(-1);
    expect(complaint.when).toBe("শেষ দিন ছিল ৯\u00a0জানুয়ারি\u00a0২০২৭।");
  });
});

describe("daysLeftText", () => {
  it("tells today from tomorrow and yesterday", () => {
    expect([9, 1, 0, -1].map(daysLeftText)).toEqual(["৯ দিন বাকি", "১ দিন বাকি", "আজ শেষ দিন", "পার হয়েছে"]);
  });
});
