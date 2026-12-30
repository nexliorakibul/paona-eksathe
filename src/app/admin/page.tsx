import type { Metadata } from "next";
import { AdminPage } from "./admin-page";

export const metadata: Metadata = { title: "অ্যাডমিন" };

export default function Page() {
  return <AdminPage />;
}
