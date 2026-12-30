import type { Metadata } from "next";
import { DuesCalculator } from "./dues-calculator";

export const metadata: Metadata = { title: "আমার হিসাব" };

export default function HisabPage() {
  return (
    <>
      <h1 className="visually-hidden">আমার পাওনার হিসাব</h1>
      <DuesCalculator />
    </>
  );
}
