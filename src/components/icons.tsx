import type { ReactNode } from "react";

/** Outlines from Tabler Icons (MIT). They sit beside text, so they are hidden from screen readers. */
function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const ChevronIcon = () => <Icon className="chevron"><path d="M9 6l6 6l-6 6" /></Icon>;

export const CheckIcon = () => <Icon className="check"><path d="M5 12l5 5l10 -10" /></Icon>;

export const BackIcon = () => <Icon><path d="M5 12h14M5 12l6 6M5 12l6 -6" /></Icon>;
