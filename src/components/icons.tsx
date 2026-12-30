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

export const CalculatorIcon = () => (
  <Icon>
    <path d="M4 5a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" />
    <path d="M8 8a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1z" />
    <path d="M8 14v.01M12 14v.01M16 14v.01M8 17v.01M12 17v.01M16 17v.01" />
  </Icon>
);

export const PeopleIcon = () => (
  <Icon>
    <path d="M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
    <path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    <path d="M21 21v-2a4 4 0 0 0 -3 -3.85" />
  </Icon>
);

export const ChevronIcon = () => <Icon className="chevron"><path d="M9 6l6 6l-6 6" /></Icon>;

export const CheckIcon = () => <Icon className="check"><path d="M5 12l5 5l10 -10" /></Icon>;

export const BackIcon = () => <Icon><path d="M5 12h14M5 12l6 6M5 12l6 -6" /></Icon>;
