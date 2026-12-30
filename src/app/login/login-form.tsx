"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ChevronIcon } from "@/components/icons";
import { TextField } from "@/components/fields";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo";
import { errorMessage, myAccount, signIn } from "@/lib/groups";

export function LoginForm() {
  const router = useRouter();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const demoPassword = DEMO_PASSWORD;

  async function enter(email: string, password: string) {
    setBusy(true);
    setProblem("");
    try {
      await signIn(email, password);
      router.push((await myAccount())?.isAdmin ? "/admin" : "/dol");
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void enter(String(data.get("email")).trim(), String(data.get("password")));
  }

  return (
    <>
      {problem && <p className="error" role="alert">{problem}</p>}
      <div className="split even">
      {demoPassword && (
        <section className="stack">
          <h2>ডেমো দেখুন</h2>
          <p>সব তথ্য বানানো। একটি ভূমিকা বেছে নিন।</p>
          <div className="list">
            {DEMO_ACCOUNTS.map(({ email, label, about }) => (
              <button className="go" key={email} type="button" disabled={busy} onClick={() => enter(email, demoPassword)}>
                <span className="main">{label} <span className="soft">{about}</span></span>
                <ChevronIcon />
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="stack">
        <h2>পাসওয়ার্ড দিয়ে প্রবেশ</h2>
        <form className="form card" onSubmit={handleSubmit}>
          <TextField name="email" type="email" label="ইমেইল" />
          <TextField name="password" type="password" label="পাসওয়ার্ড" />
          <button className="button primary" type="submit" disabled={busy}>
            {busy ? "ঢোকা হচ্ছে…" : "প্রবেশ করুন"}
          </button>
        </form>
      </section>
      </div>
    </>
  );
}
