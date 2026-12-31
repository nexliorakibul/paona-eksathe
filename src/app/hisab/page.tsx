import type { Metadata } from "next";
import { Calculator } from "./calculator";

export const metadata: Metadata = { title: "আমার হিসাব" };

export default function Page() {
  return <Calculator />;
}
