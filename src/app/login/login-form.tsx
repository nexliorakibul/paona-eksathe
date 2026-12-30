"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/fields";
import { errorMessage, signIn } from "@/lib/groups";

export function LoginForm() {
  const router = useRouter();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      await signIn(String(data.get("email")).trim(), String(data.get("password")));
      router.push("/dol");
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <TextField name="email" type="email" label="ইমেইল" />
      <TextField name="password" type="password" label="পাসওয়ার্ড" />
      {problem && <p className="error" role="alert">{problem}</p>}
      <button className="button primary" type="submit" disabled={busy}>
        {busy ? "ঢোকা হচ্ছে…" : "প্রবেশ করুন"}
      </button>
    </form>
  );
}
