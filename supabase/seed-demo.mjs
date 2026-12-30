// Fills the demo accounts with invented workers: npm run seed:demo
// It uses the same public functions as the app, so it needs no secret key.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const password = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
if (!url || !key || !password) throw new Error("Fill in all three values in .env.local first.");

const check = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};
const session = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function demoUser(email) {
  const client = session();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    console.error(`${email}: ${error.message}. Its password must match NEXT_PUBLIC_DEMO_PASSWORD in .env.local.`);
    return null;
  }
  if (!check(await client.rpc("my_account"))?.isDemo) {
    throw new Error(`${email} is not a demo account yet. Run supabase/demo-accounts.sql first.`);
  }
  return client;
}

// name, joined, basic, gross, unpaid months, permanent, name in letter
const WORKERS = [
  ["রিনা", "2023-06-01", 8000, 14000, 2, true, true],
  ["সালমা", "2019-03-15", 9200, 15800, 2, true, true],
  ["করিম", "2016-11-01", 10400, 17500, 2.5, true, true],
  ["জাহানারা", "2021-08-10", 8600, 14900, 2, true, false],
  ["হালিম", "2018-01-20", 9800, 16600, 2, true, true],
  ["শিউলি", "2025-09-01", 8000, 13800, 2, false, true],
  ["রহিমা", "2020-05-05", 8900, 15300, 1.5, true, true],
  ["দুলাল", "2022-02-14", 8400, 14600, 14, true, true],
];

const [representative, demoWorker, admin] = [
  await demoUser("protinidhi@example.com"),
  await demoUser("sromik@example.com"),
  await demoUser("admin@example.com"),
];
if (!representative || !demoWorker || !admin) process.exit(1);
console.log("All three demo accounts can sign in.");
if (check(await representative.rpc("my_groups")).length > 0) {
  console.log("The demo groups are already there. Nothing changed.");
  process.exit();
}

const people = [];
for (const worker of WORKERS) {
  const client = session();
  check(await client.auth.signInAnonymously());
  people.push({ client, worker });
}
const ownEntry = { client: demoWorker, worker: ["নাসিমা", "2021-04-12", 8700, 15000, 2, true, true] };

async function fillGroup(factoryName, area, closedOn, members, confirmed) {
  const id = check(await representative.rpc("create_group", {
    factory_name: factoryName, area, closed_on: closedOn,
  }));
  const { joinCode } = check(await representative.rpc("group_view", { group_id: id }));
  for (const { client, worker } of members) {
    const [name, joinedOn, basic, gross, unpaid, permanent, inLetter] = worker;
    check(await client.rpc("join_group", {
      code: joinCode, display_name: name, for_someone_else: false, name_in_letter: inLetter,
      joined_on: joinedOn, basic_paisa: basic * 100, gross_paisa: gross * 100,
      unpaid_months: unpaid, is_permanent: permanent,
    }));
  }
  const { members: entries } = check(await representative.rpc("group_view", { group_id: id }));
  for (const { worker } of members.slice(0, confirmed)) {
    const entry = entries.find(({ name }) => name === worker[0]);
    // The demo worker is left out, so whoever tries the demo can still confirm.
    const others = people.filter((person) => members.includes(person) && person.worker !== worker);
    for (const { client } of others.slice(0, 2)) {
      check(await client.rpc("confirm_member", { member_id: entry.id }));
    }
  }
  console.log(`${factoryName}: ${members.length} workers, ${confirmed} confirmed`);
}

await fillGroup("ডেমো অ্যাপারেলস", "গাজীপুর", "2026-12-10", [ownEntry, ...people], 7);
await fillGroup("নমুনা নিটওয়্যার", "সাভার", "2026-11-25", people.slice(0, 5), 4);
