import type { Metadata } from "next";
import { Groups } from "./groups";

export const metadata: Metadata = { title: "আমার দল" };

export default function GroupsPage() {
  return <Groups />;
}
