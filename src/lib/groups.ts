import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { DuesInput } from "./dues";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | undefined;

/** Workers get an anonymous session, so nobody has to give a phone number or email. */
async function signedInClient(): Promise<SupabaseClient> {
  if (!url || !key) throw new Error("not_configured");
  client ??= createClient(url, key);
  const { data } = await client.auth.getSession();
  if (!data.session) {
    const { error } = await client.auth.signInAnonymously();
    if (error) throw new Error("sign_in_failed");
  }
  return client;
}

/** Whether this browser has used a group before. Unlike a call, it never creates a session. */
export async function hasSession(): Promise<boolean> {
  if (!url || !key) return false;
  client ??= createClient(url, key);
  return (await client.auth.getSession()).data.session !== null;
}

async function call<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (await signedInClient()).rpc(name, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export type GroupSummary = { id: string; factoryName: string; area: string; closedOn: string };
export type GroupPreview = GroupSummary & { alreadyJoined: boolean };
export type Totals = { section20: number; section26: number };
export type Member = {
  id: string;
  name: string;
  joinedYear: number;
  confirmations: number;
  confirmedByMe: boolean;
  isMine: boolean;
  /** An admin has left this entry out of the total and the letter. */
  excluded: boolean;
  dues: Totals | null;
};
export type GroupView = GroupSummary & {
  joinCode: string;
  isDemo: boolean;
  canSeeLetter: boolean;
  canConfirm: boolean;
  memberCount: number;
  verifiedCount: number;
  verifiedTotal: Totals | null;
  members: Member[];
};

export type LetterTotal = Totals & { count: number; unpaid: number };
export type LetterWorker = Totals & {
  id: string;
  isPermanent: boolean;
  /** Missing when the worker did not agree to be named in the letter. */
  named: { name: string; joinedOn: string; basicPaisa: number; unpaidMonths: number } | null;
};
export type LetterView = GroupSummary & {
  isDemo: boolean;
  verified: LetterTotal | null;
  waiting: LetterTotal | null;
  workers: LetterWorker[];
};

export type FlagReason = "long_unpaid" | "high_wage" | "duplicate" | "many_by_one";
export type AdminView = {
  totals: Totals & { groups: number; members: number; verified: number };
  areas: { area: string; groups: number; verified: number; section20: number }[];
  groups: (GroupSummary & { isDemo: boolean; members: number; verified: number; section20: number })[];
  flagged: {
    id: string;
    groupId: string;
    factoryName: string;
    name: string;
    reasons: FlagReason[];
    excluded: boolean;
    section20: number;
  }[];
};
/** Null for workers, who have no password account. */
export type Account = { isAdmin: boolean; isDemo: boolean } | null;

export const listGroups = () => call<GroupSummary[]>("my_groups");
export const viewGroup = (id: string) => call<GroupView>("group_view", { group_id: id });
export const viewLetter = (id: string) => call<LetterView>("letter_view", { group_id: id });
export const viewAdmin = () => call<AdminView>("admin_view");
export const myAccount = () => call<Account>("my_account");
export const setExcluded = (id: string, excluded: boolean) =>
  call<null>("set_excluded", { member_id: id, excluded });
export const previewGroup = (code: string) => call<GroupPreview | null>("preview_group", { code });
export const confirmMember = (id: string) => call<null>("confirm_member", { member_id: id });
export const deleteEntry = (id: string) => call<null>("delete_entry", { member_id: id });

export const createGroup = (group: { factoryName: string; area: string; closedOn: string }) =>
  call<string>("create_group", {
    factory_name: group.factoryName,
    area: group.area,
    closed_on: group.closedOn,
  });

export const joinGroup = (
  code: string,
  entry: { name: string; forSomeoneElse: boolean; nameInLetter: boolean; claim: DuesInput },
) =>
  call<string>("join_group", {
    code,
    display_name: entry.name,
    for_someone_else: entry.forSomeoneElse,
    name_in_letter: entry.nameInLetter,
    joined_on: entry.claim.joinedOn,
    basic_paisa: entry.claim.basicPaisa,
    gross_paisa: entry.claim.grossPaisa,
    unpaid_months: entry.claim.unpaidMonths,
    is_permanent: entry.claim.isPermanent,
  });

/** Signs in with a password. Only demo accounts and admins have one. */
export async function signIn(email: string, password: string): Promise<void> {
  if (!url || !key) throw new Error("not_configured");
  client ??= createClient(url, key);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error("wrong_password");
}

/** Ends the session on this device only: several people can share a demo account. */
export async function signOut(): Promise<void> {
  await client?.auth.signOut({ scope: "local" });
}

const MESSAGES: Record<string, string> = {
  not_configured: "দলের অংশটি এখনো চালু হয়নি। হিসাবের পাতা ব্যবহার করতে পারবেন।",
  sign_in_failed: "এখন ঢোকা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।",
  wrong_password: "ইমেইল বা পাসওয়ার্ড মিলছে না।",
  not_allowed: "এই দল দেখার অনুমতি নেই। দলের লিংক দিয়ে আগে যোগ দিন।",
  admin_only: "এই পাতা শুধু অ্যাডমিনের জন্য।",
  letter_not_allowed: "দাবিপত্র শুধু দলের প্রতিনিধি দেখতে পারেন।",
  group_not_found: "এই লিংকে কোনো দল পাওয়া যায়নি।",
  already_joined: "এই দলে আপনার নিজের তথ্য আগেই দেওয়া আছে।",
  own_entry: "নিজের লেখা তথ্য নিজে নিশ্চিত করা যায় না।",
  too_many_groups: "একজন সর্বোচ্চ ৫টি দল খুলতে পারেন।",
  too_many_entries: "একজন সর্বোচ্চ ২০ জনের তথ্য লিখতে পারেন।",
  closed_in_future: "কারখানা বন্ধ হওয়ার তারিখ আগামী দিনের হতে পারে না।",
};

export function errorMessage(error: unknown): string {
  const code = error instanceof Error ? error.message : "";
  return MESSAGES[code] ?? "কাজটি হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।";
}
