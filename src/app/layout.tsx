import type { Metadata, Viewport } from "next";
import { Hind_Siliguri } from "next/font/google";
import localFont from "next/font/local";
import { FIRST_LOOK } from "@/lib/first-look";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/frame.css";
import "@/styles/claim.css";
import "@/styles/home.css";
import "@/styles/question.css";
import "@/styles/group.css";
import "@/styles/pages.css";
import "@/styles/letter.css";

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
  // Messengers need the full address of the preview picture.
  metadataBase: new URL("https://paona-eksathe.vercel.app"),
  title: { default: "পাওনা একসাথে", template: "%s | পাওনা একসাথে" },
  description: "কারখানা বন্ধ হলে শ্রমিকের পাওনা কত, শ্রম আইনের ধারা ধরে হিসাব করুন।",
  openGraph: { type: "website", siteName: "পাওনা একসাথে", locale: "bn_BD" },
};

export const viewport: Viewport = { themeColor: "#0a4434" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script below marks this element before React starts, so the two never match exactly.
    <html lang="bn" className={`${hind.variable} ${digits.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: FIRST_LOOK }} /></head>
      <body>{children}</body>
    </html>
  );
}
