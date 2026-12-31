import type { Metadata } from "next";
import { AdminPage } from "./admin-page";

export const metadata: Metadata = { title: "অ্যাডমিন", robots: { index: false } };

export default function Page() {
  return <AdminPage />;
}
