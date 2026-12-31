import type { Metadata } from "next";
import { PageHead, Shell } from "@/components/shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "প্রবেশ" };

export default function LoginPage() {
  return (
    <Shell>
      <div className="sheet is-top">
        <PageHead title="প্রবেশ করুন">
          <p>এটি অ্যাডমিন ও ডেমো অ্যাকাউন্টের জন্য। শ্রমিকদের লগইন লাগে না।</p>
        </PageHead>
        <LoginForm />
      </div>
    </Shell>
  );
}
