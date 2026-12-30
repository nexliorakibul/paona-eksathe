import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "পাওনা একসাথে", template: "%s | পাওনা একসাথে" },
  description: "কারখানা বন্ধ হলে শ্রমিকের পাওনা কত, শ্রম আইনের ধারা ধরে হিসাব করুন।",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={hind.variable}>
      <body>
        <a className="skip" href="#main">মূল অংশে যান</a>
        <header className="bar">
          <div className="wrap">
            <Link className="brand" href="/">পাওনা একসাথে</Link>
            <nav aria-label="প্রধান">
              <Link href="/hisab">হিসাব</Link>
              <Link href="/dol">আমার দল</Link>
            </nav>
          </div>
        </header>
        <main id="main" className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <p>এটি আনুমানিক হিসাব, আইনি পরামর্শ নয়। দাবি জানানোর আগে শ্রমিক সংগঠন বা আইনজীবীকে দেখিয়ে নিন।</p>
            <p>
              সূত্র:{" "}
              <a href="https://bef.org.bd/wp-content/uploads/2026/12/Bangladesh-Labour-Act-2006_English-Project.pdf">
                বাংলাদেশ শ্রম আইন ২০০৬, ইংরেজি অনুবাদ (PDF)
              </a>
            </p>
            <p className="links">
              <Link href="/docs">Docs (English)</Link>
              <Link href="/login">অ্যাডমিন ও ডেমো প্রবেশ</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
