import Link from "next/link";
import { useId, type ReactNode } from "react";
import { ClaimPath } from "@/components/claim-path";
import { CalculatorIcon, HomeIcon, Mark, PeopleIcon, PhoneIcon } from "@/components/icons";
import type { PathStep } from "@/lib/path";

const PLACES = [
  { key: "home", href: "/", label: "হোম", icon: <HomeIcon /> },
  { key: "claim", href: "/hisab", label: "হিসাব", icon: <CalculatorIcon /> },
  { key: "group", href: "/dol", label: "আমার দল", icon: <PeopleIcon /> },
] as const;

export const DEMO_NOTE = "ডেমো: নাম, কারখানা ও টাকা সব বানানো";

type Props = {
  /** Which of the three places this page belongs to. Login, docs and admin belong to none. */
  at?: (typeof PLACES)[number]["key"];
  /** Where the claim stands. */
  path?: PathStep[];
  inPath?: ReactNode;
  /** While someone answers questions the tabs leave the phone screen. */
  asking?: boolean;
  /** The page has a main button fixed above the tabs. */
  hasDock?: boolean;
  isDemo?: boolean;
  children: ReactNode;
};

/** The frame around every page. */
export function Shell({ at, path, inPath, asking, hasDock, isDemo, children }: Props) {
  // Next.js keeps earlier pages in the document, so a fixed id would not be unique.
  const main = useId();
  return (
    <div className={["shell", asking && "is-asking", hasDock && "has-dock"].filter(Boolean).join(" ")}>
      <a className="skip" href={`#${main}`}>মূল অংশে যান</a>
      <header className="frame">
        <Link className="brand" href="/"><Mark /> পাওনা একসাথে</Link>
        <nav className="places" aria-label="মূল মেনু">
          {PLACES.map(({ key, href, label, icon }) => (
            <Link key={key} href={href} aria-current={key === at ? "page" : undefined}>{icon} {label}</Link>
          ))}
        </nav>
        {path && <ClaimPath steps={path} inside={inPath} />}
        <a className="helpline" href="tel:16357">
          <PhoneIcon /> <span><span className="wide">বিনা খরচে শ্রমিক </span>হেল্পলাইন</span> <b>১৬৩৫৭</b>
        </a>
      </header>
      <div className="work">
        <main id={main} tabIndex={-1}>
          {isDemo && <p className="demo-note">{DEMO_NOTE}</p>}
          {children}
        </main>
        <footer className="foot">
          <p>এটি আনুমানিক হিসাব, আইনি পরামর্শ নয়। দাবি জানানোর আগে শ্রমিক সংগঠন বা আইনজীবীকে দেখিয়ে নিন।</p>
          <ul>
            <li>
              <a href="https://bef.org.bd/wp-content/uploads/2026/12/Bangladesh-Labour-Act-2006_English-Project.pdf">
                সূত্র: শ্রম আইন ২০০৬, ইংরেজি অনুবাদ (PDF)
              </a>
            </li>
            <li><Link href="/docs" lang="en">Docs (English)</Link></li>
            <li><Link href="/login">অ্যাডমিন ও ডেমো প্রবেশ</Link></li>
          </ul>
        </footer>
      </div>
    </div>
  );
}

/** What a page is, for pages that do not open with an amount. */
export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
