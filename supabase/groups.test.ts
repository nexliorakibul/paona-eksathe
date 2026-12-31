import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { calculateDues, type DuesInput } from "../src/lib/dues";

const folder = new URL("./migrations/", import.meta.url);
const migrations = readdirSync(folder)
  .sort()
  .map((file) => readFileSync(new URL(file, folder), "utf8"));

/** The parts of a Supabase database that the migration relies on. */
const supabaseShim = `
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
`;

const user = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [REP, OUTSIDER, ADMIN] = [user(1), user(90), user(99)];
const [DEMO_REP, DEMO_ADMIN] = [user(2), user(98)];
const worker = (n: number) => user(10 + n);

let db: PGlite;

async function as<T>(who: string | null, sql: string, params: unknown[] = []): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [who ?? ""]);
    await tx.exec(`set local role ${who ? "authenticated" : "anon"}`);
    const { rows } = await tx.query<{ value: T }>(sql, params);
    return rows[0]?.value;
  });
}

const createGroup = (who: string) =>
  as<string>(who, "select create_group('Demo Apparels', 'Gazipur', '2026-06-16') as value");

type View = {
  joinCode: string;
  memberCount: number;
  verifiedCount: number;
  verifiedTotal: { section20: number; section26: number } | null;
  members: { id: string; name: string; isMine: boolean; confirmations: number; dues: object | null }[];
};
const view = (who: string, group: string) =>
  as<View>(who, "select group_view($1) as value", [group]);

const example = {
  joinedOn: "2023-06-01", basicPaisa: 800_000, grossPaisa: 1_400_000, unpaidMonths: 2, isPermanent: true,
};
const join = (
  who: string,
  code: string,
  change: Partial<typeof example> = {},
  forOther = false,
  name = `Worker ${who.slice(-2)}`,
  nameInLetter = true,
) => {
  const c = { ...example, ...change };
  return as<string>(
    who,
    "select join_group($1, $2, $3, $4, $5, $6, $7, $8, $9) as value",
    [code, name, forOther, nameInLetter, c.joinedOn, c.basicPaisa, c.grossPaisa, c.unpaidMonths, c.isPermanent],
  );
};
const confirm = (who: string, member: string) => as(who, "select confirm_member($1) as value", [member]);

beforeEach(async () => {
  db = new PGlite();
  await db.exec(supabaseShim);
  for (const migration of migrations) await db.exec(migration);
  const ids = [REP, OUTSIDER, ADMIN, DEMO_REP, DEMO_ADMIN, ...Array.from({ length: 8 }, (_, i) => worker(i))];
  for (const id of ids) await db.query("insert into auth.users values ($1)", [id]);
  await db.query("insert into accounts values ($1, true, false), ($2, true, true), ($3, false, true)", [
    ADMIN, DEMO_ADMIN, DEMO_REP,
  ]);
  // Starting Postgres can take over ten seconds on a slow computer.
}, 60_000);

describe("access", () => {
  it("blocks people who are not signed in", async () => {
    await expect(createGroup(null as never)).rejects.toThrow(/permission denied/);
  });

  it("blocks direct reads and writes of every table", async () => {
    for (const table of ["accounts", "groups", "members", "confirmations"]) {
      await expect(as(REP, `select 1 as value from ${table}`)).rejects.toThrow(/permission denied/);
    }
    await expect(as(REP, `insert into accounts values ('${REP}', true, false)`)).rejects.toThrow(/permission denied/);
  });

  it("hides a group from outsiders", async () => {
    const group = await createGroup(REP);
    await expect(view(OUTSIDER, group)).rejects.toThrow("not_allowed");
  });

  it("shows pay only to its owner, the representative and admins", async () => {
    const group = await createGroup(REP);
    const { joinCode } = await view(REP, group);
    await join(worker(0), joinCode);
    await join(worker(1), joinCode);

    const seen = (await view(worker(0), group)).members;
    expect(seen.find((m) => m.isMine)?.dues).toEqual({ section20: 6_000_000, section26: 8_400_000 });
    expect(seen.find((m) => !m.isMine)?.dues).toBeNull();
    for (const who of [REP, ADMIN]) {
      expect((await view(who, group)).members.every((m) => m.dues)).toBe(true);
    }
  });

  it("previews a group by code without names or money", async () => {
    const group = await createGroup(REP);
    const { joinCode } = await view(REP, group);
    const preview = await as<object>(OUTSIDER, "select preview_group($1) as value", [joinCode.toUpperCase()]);
    expect(Object.keys(preview).sort()).toEqual(["alreadyJoined", "area", "closedOn", "factoryName", "id"]);
    expect(await as(OUTSIDER, "select preview_group('nope') as value")).toBeNull();
  });
});

describe("joining", () => {
  let code: string;
  let group: string;
  beforeEach(async () => {
    group = await createGroup(REP);
    code = (await view(REP, group)).joinCode;
  });

  it("allows one entry for yourself and more for others", async () => {
    await join(worker(0), code);
    await expect(join(worker(0), code)).rejects.toThrow("already_joined");
    await join(worker(0), code, {}, true);
    expect((await view(REP, group)).memberCount).toBe(2);
  });

  it("rejects impossible answers", async () => {
    await expect(join(worker(0), "wrong")).rejects.toThrow("group_not_found");
    await expect(join(worker(0), code, { joinedOn: "2026-07-01" })).rejects.toThrow("joined_on_invalid");
    await expect(join(worker(0), code, { basicPaisa: 2_000_000 })).rejects.toThrow(/check constraint/);
    await expect(join(worker(0), code, { unpaidMonths: -1 })).rejects.toThrow(/check constraint/);
  });

  it("lets people delete only their own entry", async () => {
    await join(worker(0), code);
    const [entry] = (await view(REP, group)).members;
    const remove = (who: string) => as(who, "select delete_entry($1) as value", [entry.id]);
    await expect(remove(REP)).rejects.toThrow("not_allowed");
    await remove(worker(0));
    expect((await view(REP, group)).memberCount).toBe(0);
  });
});

describe("confirming", () => {
  it("counts an entry once two co-workers confirm it", async () => {
    const group = await createGroup(REP);
    const code = (await view(REP, group)).joinCode;
    for (const n of [0, 1, 2]) await join(worker(n), code);
    const mine = (await view(worker(0), group)).members.find((m) => m.isMine)!;

    await expect(confirm(worker(0), mine.id)).rejects.toThrow("own_entry");
    await expect(confirm(OUTSIDER, mine.id)).rejects.toThrow("not_allowed");
    // The representative has not made an entry here, so cannot vouch either.
    await expect(confirm(REP, mine.id)).rejects.toThrow("not_allowed");

    await confirm(worker(1), mine.id);
    await confirm(worker(1), mine.id);
    expect((await view(REP, group)).verifiedCount).toBe(0);
    await confirm(worker(2), mine.id);
    const seen = await view(REP, group);
    expect(seen.verifiedCount).toBe(1);
    expect(seen.verifiedTotal).toEqual({ section20: 6_000_000, section26: 8_400_000 });
  });

  it("keeps the total from workers until five entries are confirmed", async () => {
    const group = await createGroup(REP);
    const code = (await view(REP, group)).joinCode;
    for (let n = 0; n < 7; n++) await join(worker(n), code);
    const { members } = await view(REP, group);
    const byName = (n: number) => members.find((m) => m.name === `Worker ${worker(n).slice(-2)}`)!.id;
    const verify = async (n: number) => {
      await confirm(worker(5 + (n === 5 ? 1 : 0)), byName(n));
      await confirm(worker(n === 6 ? 0 : 6 - (n === 5 ? 6 : 0)), byName(n));
    };
    for (const n of [0, 1, 2, 3]) await verify(n);
    expect((await view(worker(0), group)).verifiedTotal).toBeNull();
    await verify(4);
    expect((await view(worker(0), group)).verifiedTotal?.section20).toBe(30_000_000);
  });
});

describe("the letter", () => {
  type Total = { count: number; unpaid: number; section20: number; section26: number };
  type Letter = {
    verified: Total | null;
    waiting: Total | null;
    workers: { section20: number; named: { name: string } | null }[];
  };
  const letter = (who: string, group: string) =>
    as<Letter>(who, "select letter_view($1) as value", [group]);

  it("is only for the representative and admins", async () => {
    const group = await createGroup(REP);
    await join(worker(0), (await view(REP, group)).joinCode);
    await expect(letter(worker(0), group)).rejects.toThrow("letter_not_allowed");
    await expect(letter(OUTSIDER, group)).rejects.toThrow("letter_not_allowed");
    await expect(letter(null as never, group)).rejects.toThrow(/permission denied/);
    expect((await letter(ADMIN, group)).verified).toBeNull();
  });

  it("lists confirmed workers, keeps the rest apart and hides unnamed people", async () => {
    const group = await createGroup(REP);
    const code = (await view(REP, group)).joinCode;
    await join(worker(0), code);
    await join(worker(1), code, {}, false, "Hidden Person", false);
    await join(worker(2), code);
    const { members } = await view(REP, group);
    const id = (name: string) => members.find((m) => m.name === name)!.id;
    const [first, third] = [0, 2].map((n) => `Worker ${worker(n).slice(-2)}`);
    await confirm(worker(1), id(first));
    await confirm(worker(2), id(first));
    await confirm(worker(0), id("Hidden Person"));
    await confirm(worker(2), id("Hidden Person"));
    await confirm(worker(0), id(third));

    const seen = await letter(REP, group);
    expect(seen.verified).toEqual({ count: 2, unpaid: 5_600_000, section20: 12_000_000, section26: 16_800_000 });
    expect(seen.waiting).toEqual({ count: 1, unpaid: 2_800_000, section20: 6_000_000, section26: 8_400_000 });
    expect(seen.workers.map((w) => w.named?.name ?? null).sort()).toEqual([first, null].sort());
    expect(JSON.stringify(seen)).not.toContain("Hidden Person");
    expect(JSON.stringify(seen)).not.toContain(third);
  });
});

describe("admins", () => {
  type Admin = {
    totals: { groups: number; members: number; verified: number; section20: number };
    areas: { area: string; groups: number }[];
    groups: { id: string; isDemo: boolean }[];
    flagged: { id: string; name: string; reasons: string[]; excluded: boolean }[];
  };
  const admin = (who: string) => as<Admin>(who, "select admin_view() as value");
  const exclude = (who: string, id: string, value = true) =>
    as(who, "select set_excluded($1, $2) as value", [id, value]);

  it("lets nobody else in", async () => {
    for (const who of [REP, OUTSIDER, DEMO_REP]) {
      await expect(admin(who)).rejects.toThrow("admin_only");
    }
  });

  it("shows a demo admin demo groups only", async () => {
    const real = await createGroup(REP);
    const demo = await createGroup(DEMO_REP);
    await join(worker(0), (await view(REP, real)).joinCode);
    const [entry] = (await view(REP, real)).members;

    expect((await admin(DEMO_ADMIN)).groups.map((g) => g.id)).toEqual([demo]);
    expect((await admin(DEMO_ADMIN)).totals.members).toBe(0);
    await expect(view(DEMO_ADMIN, real)).rejects.toThrow("not_allowed");
    await expect(as(DEMO_ADMIN, "select letter_view($1) as value", [real])).rejects.toThrow("letter_not_allowed");
    await expect(exclude(DEMO_ADMIN, entry.id)).rejects.toThrow("not_allowed");
    expect((await admin(ADMIN)).totals.groups).toBe(2);
  });

  it("flags odd entries and says why", async () => {
    const group = await createGroup(REP);
    const code = (await view(REP, group)).joinCode;
    for (const n of [0, 1, 2]) await join(worker(n), code);
    await join(worker(3), code, { unpaidMonths: 13 }, false, "Long");
    await join(worker(4), code, { grossPaisa: 9_000_000 }, false, "High");
    await join(worker(5), code, {}, false, "Twin");
    await join(worker(6), code, {}, false, "twin ");
    for (let i = 0; i < 6; i++) await join(worker(7), code, {}, true, `Bulk ${i}`);

    const reasons = Object.fromEntries((await admin(ADMIN)).flagged.map((f) => [f.name, f.reasons]));
    expect(reasons).toMatchObject({
      Long: ["long_unpaid"], High: ["high_wage"], Twin: ["duplicate"], twin: ["duplicate"], "Bulk 0": ["many_by_one"],
    });
    expect(Object.keys(reasons)).toHaveLength(10);
  });

  it("leaves an excluded entry out of the total and the letter until it is put back", async () => {
    const group = await createGroup(REP);
    const code = (await view(REP, group)).joinCode;
    for (const n of [0, 1, 2]) await join(worker(n), code);
    const mine = (await view(worker(0), group)).members.find((m) => m.isMine)!;
    await confirm(worker(1), mine.id);
    await confirm(worker(2), mine.id);

    for (const who of [REP, worker(0), worker(1)]) {
      await expect(exclude(who, mine.id)).rejects.toThrow("not_allowed");
    }
    const lettered = () =>
      as<{ workers: object[] }>(REP, "select letter_view($1) as value", [group]).then((l) => l.workers.length);
    await exclude(ADMIN, mine.id);
    expect((await view(REP, group)).verifiedCount).toBe(0);
    expect((await admin(ADMIN)).totals.verified).toBe(0);
    expect((await admin(ADMIN)).flagged.map((f) => f.id)).toEqual([mine.id]);
    expect(await lettered()).toBe(0);
    await exclude(ADMIN, mine.id, false);
    expect((await view(REP, group)).verifiedCount).toBe(1);
    expect(await lettered()).toBe(1);
  });
});

it("works out the same dues as the TypeScript calculator", async () => {
  const closedOn = "2026-06-16";
  const cases: Omit<DuesInput, "closedOn">[] = [
    example,
    { ...example, isPermanent: false },
    { ...example, joinedOn: "2025-12-01" },
    { ...example, joinedOn: "2023-06-17" },
    { ...example, joinedOn: "2024-02-29" },
    { ...example, joinedOn: "2010-06-16", unpaidMonths: 0 },
    { ...example, grossPaisa: 1_250_101, unpaidMonths: 1.5 },
  ];
  const group = await createGroup(REP);
  const code = (await view(REP, group)).joinCode;
  for (const [i, c] of cases.entries()) await join(worker(0), code, c, true, `Case ${i}`);
  const { members } = await view(REP, group);
  const expected = cases.map((c) => {
    const dues = calculateDues({ ...c, closedOn });
    return {
      section20: dues.retrenchment.totalPaisa,
      section26: (dues.termination ?? dues.retrenchment).totalPaisa,
    };
  });
  // Matched by name: entries made in the same millisecond have no fixed order.
  const actual = cases.map((_, i) => members.find((m) => m.name === `Case ${i}`)?.dues);
  expect(actual).toEqual(expected);
});
