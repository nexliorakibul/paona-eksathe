"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const LINKS = [
  { href: "/hisab", label: "হিসাব" },
  { href: "/dol", label: "আমার দল" },
];

function Links({ pathname }: { pathname?: string }) {
  return LINKS.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={pathname?.startsWith(href) ? "page" : undefined}>
      {label}
    </Link>
  ));
}

function CurrentLinks() {
  return <Links pathname={usePathname()} />;
}

export function SiteNav() {
  return (
    <nav aria-label="প্রধান">
      {/* The path of a group page is known only when someone asks for it. */}
      <Suspense fallback={<Links />}><CurrentLinks /></Suspense>
    </nav>
  );
}
