import type { Metadata } from "next";
import { DuesCalculator } from "./dues-calculator";

export const metadata: Metadata = { title: "আমার হিসাব" };

export default function HisabPage() {
  return (
    <>
      <div className="intro">
        <h1>আমার পাওনার হিসাব</h1>
        <p className="lead">যা লিখবেন তা আপনার ফোনেই থাকবে, কোথাও পাঠানো হবে না।</p>
      </div>
      <DuesCalculator />
    </>
  );
}
