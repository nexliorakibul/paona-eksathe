import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "প্রবেশ" };

export default function LoginPage() {
  return (
    <>
      <div className="intro">
        <h1>প্রবেশ করুন</h1>
        <p className="lead">এটি অ্যাডমিন ও ডেমো অ্যাকাউন্টের জন্য। শ্রমিকদের লগইন লাগে না।</p>
      </div>
      <LoginForm />
    </>
  );
}
