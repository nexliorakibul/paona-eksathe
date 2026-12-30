import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

// Hind Siliguri draws the digit ১ like a comma at some weights, which makes amounts
// easy to misread. These ten digits come from Anek Bangla (SIL Open Font License).
const digits = localFont({
  src: "./fonts/bangla-digits.woff2",
  variable: "--font-digits",
  weight: "400 700",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+09E6-09EF" }],
});

export const metadata: Metadata = {
  title: { default: "পাওনা একসাথে", template: "%s | পাওনা একসাথে" },
  description: "কারখানা বন্ধ হলে শ্রমিকের পাওনা কত, শ্রম আইনের ধারা ধরে হিসাব করুন।",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${hind.variable} ${digits.variable}`}>
      <body>
        <a className="skip" href="#main">মূল অংশে যান</a>
        <header className="bar">
          <Link className="brand" href="/"><span aria-hidden="true">৳</span> পাওনা একসাথে</Link>
          <SiteNav />
        </header>
        <div className="content">
          <main id="main" className="wrap">{children}</main>
          <footer className="foot wrap">
            <p>এটি আনুমানিক হিসাব, আইনি পরামর্শ নয়। দাবি জানানোর আগে শ্রমিক সংগঠন বা আইনজীবীকে দেখিয়ে নিন।</p>
            <p className="links">
              <a href="https://bef.org.bd/wp-content/uploads/2026/12/Bangladesh-Labour-Act-2006_English-Project.pdf">
                সূত্র: শ্রম আইন ২০০৬, ইংরেজি অনুবাদ (PDF)
              </a>
              <Link href="/docs">Docs (English)</Link>
              <Link href="/login">অ্যাডমিন ও ডেমো প্রবেশ</Link>
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
