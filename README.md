# Paona Eksathe (পাওনা একসাথে)

When a garment factory in Bangladesh closes, its workers can work out what they are owed under the Labour Act, confirm each other, and print one demand letter together.

Built for the SEU CS SPARK 2026 Hackathon. **SDG 8, Target 8.8:** protect labour rights.

**Live:** https://paona-eksathe.vercel.app (demo accounts are on its [docs page](https://paona-eksathe.vercel.app/docs))

## The problem

- **Who faces it:** garment workers whose factory has closed. The rights group JMBF counted 457 closed garment and textile factories and more than 240,000 workers out of work from August 2024 to June 2026 ([IANS](https://ianslive.in/concerns-raised-over-unpaid-wages-mass-layoffs-unsafe-working-conditions-in-bangladeshs-garment-sector--20260715113038)). This is its own count, not an official figure.
- **What goes wrong:** a settlement can pay less than the Act, and a worker cannot tell without doing the sum. In June 2026, after two factories in Gazipur closed, service benefits were agreed at 20 days of basic wage for each year of service ([The Daily Star](https://www.thedailystar.net/news/bangladesh/news/two-gazipur-factories-permanently-shut-1800-workers-limbo-4206051)). Sections 20 and 26 both say 30. With a basic wage of Tk 8,000 and three years of service, that is Tk 8,000 less for one worker.
- **What exists:** calculators for one worker at a time, such as [Shromodhikar](https://www.shromodhikar.com/p/bd-labor-law-calculators.html). A search in Bangla and English found no tool for claiming together.
- **What is new here:** co-workers confirm each other, and the confirmed amounts go into one Bangla application under section 124A.
- **Who would run it:** a union or labour NGO, as the admin. Workers need only a phone and the link. We have not tried it with workers, a union or a lawyer yet.

## What it does

- **Calculator** (`/hisab`): seven questions, one at a time, no login. Shows unpaid wages, compensation and notice pay with the section of the law beside each, and the deadlines.
- **Groups** (`/dol`): one person opens a group and shares a link. Co-workers join without a phone number or email.
- **Confirmation**: an entry counts once two co-workers confirm it.
- **Demand letter**: a Bangla application for conciliation under section 124A, ready to print on A4.
- **Admin** (`/admin`): totals by area, and odd entries that can be set aside and put back.

| Role | Can | Cannot |
|---|---|---|
| Worker | Enter and delete own details, confirm co-workers | See anyone else's pay |
| Representative (opened the group) | See each entry's dues, print the letter | Change entries |
| Admin (union or NGO) | See all groups, set aside odd entries | Confirm for workers |

Demo accounts, the rules behind the sums and the full list of limitations are on the `/docs` page.

## Run it

You need Node.js 24 and a free [Supabase](https://supabase.com) project.

1. In Supabase, open Authentication, Sign In / Providers, and turn on **Allow anonymous sign-ins**.
2. In the SQL editor, run the files in `supabase/migrations` in name order.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never use the secret key.
4. Install and start:

```bash
npm ci
npm run dev
```

For the production build, run `npm run build` and then `npm start`. Fill in `.env.local` first, because the build reads it.

### Demo accounts and data

1. Choose a demo password and put it in `.env.local` as `NEXT_PUBLIC_DEMO_PASSWORD`. It is shown publicly, so do not reuse a real one.
2. In Supabase, open Authentication, Users, and add `sromik@example.com`, `protinidhi@example.com` and `admin@example.com` with that password. Tick **Auto Confirm User**.
3. Run `supabase/demo-accounts.sql` in the SQL editor to give them their roles.
4. Run `npm run seed:demo`. It adds two invented factories and their workers.
5. To start the demo over, run `delete from public.groups where is_demo;` in the SQL editor and seed again. Real groups stay.

## Tests

```bash
npm test
npm run lint
npm run build
```

`npm test` needs no Supabase project. The database tests run the real migration files in an in-memory Postgres (PGlite) and check who can see what, confirmation, the letter, the admin view, and that SQL and TypeScript give the same dues.

## Where things are

| Path | What |
|---|---|
| `src/lib/dues.ts` | The sums and deadlines |
| `src/lib/parts.ts`, `src/lib/limits.ts` | The same results cut into months, years and days, for the blocks and day counts on screen |
| `src/lib/path.ts`, `src/lib/journey.ts` | Where a claim stands and what to do next |
| `src/lib/groups.ts` | Every call to Supabase |
| `src/app` | Pages |
| `src/components/shell.tsx` | The frame of every page: menu, path of the claim, helpline |
| `src/components/question-form.tsx` | One question at a time, for the calculator and for joining a group |
| `src/components/letter.tsx` | The demand letter |
| `src/styles` | The design. `tokens.css` starts with the three rules behind it |
| `supabase/migrations` | Tables, access rules and database functions |
| `supabase/seed-demo.mjs` | Invented demo data |

## Limitations

- Results are estimates, not legal advice. No lawyer has reviewed the rules or the letter yet.
- The source is an [English translation of the Labour Act](https://bef.org.bd/wp-content/uploads/2026/12/Bangladesh-Labour-Act-2006_English-Project.pdf), not the official gazette.
- The sums assume a factory closed for good, monthly pay and no written notice.
- Leave pay, bonus, provident fund and overtime are not included, and gratuity can be higher than shown.
- One person could open several sessions and confirm a false entry, so the representative should check the list.
- A worker's access lives in one browser. Clearing its data loses it.
- Factories in export processing zones have a separate law and are not covered.

## Disclosure

**AI.** Claude Code (Anthropic, model Claude Opus 5.6) compared topics, read the law, planned the build, and wrote the code, tests, design, Bangla text and documentation. The Hallmark design skill guided the first version of the look, and app screens on Mobbin informed the current one. The app itself does not use AI.

**Demo video.** The narration is an AI voice (ElevenLabs), chosen and generated by the team. Claude Code wrote the script and recorded and edited the video. It shows the live site with server waiting time cut out. The example worker and all demo names, factories and amounts in it are invented and labelled on screen.

**Team.** Chose the problem, approved the roles, features and plan, decided what to build at each step, and set up the accounts.

**Libraries.** Exact versions are locked in `package-lock.json`.

| Package | Version | License |
|---|---|---|
| next, eslint-config-next | 16.5.3 | MIT |
| react, react-dom | 19.3.1 | MIT |
| @supabase/supabase-js | 2.121.0 | MIT |
| typescript | 5.9.3 | Apache-2.0 |
| vitest | 5.1.2 | MIT |
| @electric-sql/pglite | 0.6.4 | Apache-2.0 |
| eslint | 10.17.0 | MIT |
| @types/node, @types/react, @types/react-dom | 24.19.5, 19.3.4, 19.3.0 | MIT |

**Services.** Supabase (database and sign-in) and Vercel (hosting).

The fonts are Hind Siliguri and, for the digits, Anek Bangla (both SIL Open Font License), through `next/font`. The logo is drawn around the taka sign of Hind Siliguri. The icons are from Tabler Icons (MIT).
