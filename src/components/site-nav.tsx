"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { CalculatorIcon, HomeIcon, PeopleIcon } from "@/components/icons";

const LINKS = [
  { href: "/", label: "হোম", icon: <HomeIcon /> },
  { href: "/hisab", label: "হিসাব", icon: <CalculatorIcon /> },
  { href: "/dol", label: "আমার দল", icon: <PeopleIcon /> },
];

const isCurrent = (href: string, pathname?: string) =>
  href === "/" ? pathname === "/" : pathname?.startsWith(href);

function Links({ pathname }: { pathname?: string }) {
  return LINKS.map(({ href, label, icon }) => (
    <Link key={href} href={href} aria-current={isCurrent(href, pathname) ? "page" : undefined}>
      {icon} {label}
    </Link>
  ));
}

function CurrentLinks() {
  return <Links pathname={usePathname()} />;
}

/** A row of tabs at the bottom of a phone, a menu down the side of a wide screen. */
export function SiteNav() {
  return (
    <nav aria-label="প্রধান">
      {/* The path of a group page is known only when someone asks for it. */}
      <Suspense fallback={<Links />}><CurrentLinks /></Suspense>
    </nav>
  );
}
