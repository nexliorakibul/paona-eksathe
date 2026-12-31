import type { ReactNode } from "react";

/** Outlines from Tabler Icons (MIT). They sit beside text, so they are hidden from screen readers. */
function icon(...paths: string[]) {
  return function Icon() {
    return (
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        {paths.map((path) => <path key={path} d={path} />)}
      </svg>
    );
  };
}

export const HomeIcon = icon("M5 12H3l9-9 9 9h-2", "M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7", "M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6");
export const CalculatorIcon = icon(
  "M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  "M8 8a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z",
  "M8 14v.01M12 14v.01M16 14v.01M8 17v.01M12 17v.01M16 17v.01",
);
export const PeopleIcon = icon(
  "M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  "M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2",
  "M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85",
);
export const PhoneIcon = icon("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2");
export const BackIcon = icon("M5 12h14M5 12l6 6M5 12l6-6");
export const NextIcon = icon("M5 12h14M13 18l6-6M13 6l6 6");
export const CheckIcon = icon("M5 12l5 5L20 7");
export const ChecksIcon = icon("M7 12l5 5L22 7", "M2 12l5 5M12 12l5-5");
export const DownIcon = icon("M6 9l6 6 6-6");
export const ChevronIcon = icon("M9 6l6 6-6 6");
export const LockIcon = icon(
  "M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z",
  "M11 16a1 1 0 1 0 2 0 1 1 0 0 0-2 0",
  "M8 11V7a4 4 0 1 1 8 0v4",
);
export const DeleteIcon = icon("M4 7h16M10 11v6M14 11v6", "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12", "M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3");
export const ShareIcon = icon("M13 4v4C6.425 9.028 3.98 14.788 3 20c-.037.206 5.384-5.962 10-6v4l8-7-8-7");
export const PrintIcon = icon(
  "M17 17h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2",
  "M17 9V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v4",
  "M7 15a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z",
);
export const PersonIcon = icon("M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0", "M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2");
export const ShieldIcon = icon("M12 3a12 12 0 0 0 8.5 3A12 12 0 0 1 12 21 12 12 0 0 1 3.5 6 12 12 0 0 0 12 3", "M9 12l2 2 4-4");
export const AddPersonIcon = icon("M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0", "M16 19h6M19 16v6", "M6 21v-2a4 4 0 0 1 4-4h4");
export const MinusIcon = icon("M5 12h14");
export const PlusIcon = icon("M12 5v14M5 12h14");

/** Two claims, one on top of the other: the brand. The taka sign is an outline, so it never waits for the font. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 34 32" aria-hidden="true">
      <rect className="mark-back" x="8" width="26" height="26" rx="6" />
      <rect className="mark-front" y="6" width="26" height="26" rx="6" />
      <path className="mark-taka" d="M7.84 10.75Q9.63 10.75 10.74 11.88Q11.85 13.02 11.85 15.1L11.85 15.98L12.69 15.98L12.69 18.84L11.85 18.84L11.88 22.88Q11.88 23.62 12.37 24Q12.86 24.38 13.62 24.38Q15.05 24.38 15.82 23.37Q16.58 22.35 16.58 20.85Q16.58 18.82 14.79 18.82Q14.27 18.82 13.79 18.92L13.79 16Q14.53 15.84 15.29 15.84Q17.58 15.84 18.75 17.21Q19.92 18.58 19.92 20.85Q19.92 23.52 18.23 25.39Q16.53 27.25 13.62 27.25Q11.5 27.25 10.02 26.09Q8.53 24.93 8.53 22.88L8.53 18.84L6.65 18.84L6.65 15.98L8.53 15.98L8.53 15.72Q8.53 13.85 6.96 13.85Q6.29 13.85 6.08 13.88L6.08 10.92Q7.05 10.75 7.84 10.75z" />
    </svg>
  );
}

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

export const CalendarIcon = () => (
  <Icon>
    <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" />
    <path d="M16 3v4M8 3v4M4 11h16" />
  </Icon>
);

export const LinkIcon = () => (
  <Icon>
    <path d="M9 15l6 -6" />
    <path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" />
    <path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />
  </Icon>
);

export const LetterIcon = () => (
  <Icon>
    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
    <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
    <path d="M9 9h1M9 13h6M9 17h6" />
  </Icon>
);
