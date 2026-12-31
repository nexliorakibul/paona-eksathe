"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { TextField } from "@/components/fields";
import { ChevronIcon, PeopleIcon, PersonIcon, ShieldIcon } from "@/components/icons";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo";
import { errorMessage, myAccount, signIn } from "@/lib/groups";
import { useMyGroups } from "@/lib/my-groups";
import { openAfresh } from "@/lib/open-afresh";

const ICONS = { Worker: <PersonIcon />, "Group representative": <PeopleIcon />, Admin: <ShieldIcon /> };

/** Signing in ends the session of someone who joined by link, and with it the way back to their group. */
function useMayLoseGroup(): boolean {
  const { groups, problem } = useMyGroups();
  const [hasAccount, setHasAccount] = useState(false);
  useEffect(() => {
    myAccount().then((account) => setHasAccount(account !== null), () => {});
  }, []);
  // Until the groups are known there may be one. A password account can always sign in again.
  return !hasAccount && (problem !== undefined || groups?.length !== 0);
}

export function LoginForm() {
  const mayLoseGroup = useMayLoseGroup();
  const [problem, setProblem] = useState({ from: "", text: "" });
  const [isBusy, setIsBusy] = useState(false);
  const demoPassword = DEMO_PASSWORD;

  async function enter(email: string, password: string, from: "demo" | "form") {
    setIsBusy(true);
    setProblem({ from, text: "" });
    try {
      await signIn(email, password);
      openAfresh((await myAccount())?.isAdmin ? "/admin" : "/dol");
    } catch (error) {
      setProblem({ from, text: errorMessage(error) });
    } finally {
      setIsBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void enter(String(data.get("email")).trim(), String(data.get("password")), "form");
  }

  /** Beside the button that was pressed: on a phone the two parts are a screen apart. */
  const problemFrom = (from: string) => problem.from === from && problem.text && <p className="error" role="alert">{problem.text}</p>;

  return (
    <>
      <div className="sheet-main">
        {demoPassword && (
          <section>
            <h2>ডেমো দেখুন</h2>
            <p className="soft">সব তথ্য বানানো। একটি ভূমিকা বেছে নিন।</p>
            {problemFrom("demo")}
            <div className="rows">
              {DEMO_ACCOUNTS.map(({ email, role, label, about }) => {
                const row = <>{ICONS[role]} <span><b>{label}</b> <small>{about}</small></span> <ChevronIcon /></>;
                const start = () => enter(email, demoPassword, "demo");
                return mayLoseGroup ? (
                  <ConfirmButton
                    key={email}
                    className="row-link"
                    label={row}
                    question="এই ফোনের দল ছেড়ে ডেমোতে ঢুকবেন?"
                    detail="ঢুকলে এই ফোনে যে দলে আছেন, সেটি আর খুলবে না। এটি ফেরানো যাবে না।"
                    action="ডেমোতে ঢুকি"
                    isDangerous
                    onConfirm={start}
                  />
                ) : (
                  <button className="row-link" key={email} type="button" disabled={isBusy} onClick={start}>{row}</button>
                );
              })}
            </div>
          </section>
        )}
        <p className="note">
          এই ফোন থেকে কোনো দলে যোগ দিয়ে থাকলে এখানে ঢুকবেন না। ঢুকলে আগের দল এই ফোনে আর খুলবে না।
        </p>
      </div>
      <div className="sheet-side">
        <section>
          <h2>পাসওয়ার্ড দিয়ে প্রবেশ</h2>
          <form className="form" onSubmit={handleSubmit}>
            <TextField name="email" type="email" label="ইমেইল" />
            <TextField name="password" type="password" label="পাসওয়ার্ড" />
            {problemFrom("form")}
            <button className="btn btn-line" type="submit" disabled={isBusy}>{isBusy ? "ঢোকা হচ্ছে…" : "প্রবেশ করুন"}</button>
          </form>
        </section>
      </div>
    </>
  );
}
