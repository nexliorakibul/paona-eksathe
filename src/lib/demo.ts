/** Demo accounts hold invented data only, so their password is shown to everyone. */
export const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

export const DEMO_ACCOUNTS = [
  { email: "sromik@example.com", label: "শ্রমিক", role: "Worker" },
  { email: "protinidhi@example.com", label: "প্রতিনিধি", role: "Group representative" },
  { email: "admin@example.com", label: "অ্যাডমিন", role: "Admin" },
];
