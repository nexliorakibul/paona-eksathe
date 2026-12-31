import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo";

export const metadata: Metadata = {
  title: "Docs",
  description: "What Paona Eksathe does, how to try it, how it was built and what it cannot do.",
};

const LAW = "https://bef.org.bd/wp-content/uploads/2026/12/Bangladesh-Labour-Act-2006_English-Project.pdf";
const JMBF = "https://ianslive.in/concerns-raised-over-unpaid-wages-mass-layoffs-unsafe-working-conditions-in-bangladeshs-garment-sector--20260715113038";
const GAZIPUR = "https://www.thedailystar.net/news/bangladesh/news/two-gazipur-factories-permanently-shut-1800-workers-limbo-4206051";
const CALCULATORS = "https://www.shromodhikar.com/p/bd-labor-law-calculators.html";

export default function DocsPage() {
  return (
    <Shell>
      <div className="sheet is-top is-one">
        <article className="prose" lang="en">
          <div className="page-head">
            <h1>Paona Eksathe: docs</h1>
            <p>
              When a garment factory in Bangladesh closes, its workers can work out what they are owed, confirm each
              other and print one demand letter together. SDG 8, Target 8.8: protect labour rights.
            </p>
          </div>

          <section>
            <h2>Try it</h2>
            <p>The calculator and the worker flow need no account.</p>
            {DEMO_PASSWORD ? (
              <>
                <p>
                  For the three roles, press a role button on the <Link href="/login">login page</Link>, or sign in with
                  the password <code>{DEMO_PASSWORD}</code> and one of these:
                </p>
                <div className="scroll" role="region" aria-label="Demo accounts" tabIndex={0}>
                  <table className="table">
                    <thead>
                      <tr><th scope="col">Role</th><th scope="col">Email</th></tr>
                    </thead>
                    <tbody>
                      {DEMO_ACCOUNTS.map(({ email, role }) => (
                        <tr key={email}><th scope="row">{role}</th><td>{email}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p>Demo accounts are not set up on this copy of the app.</p>
            )}
            <ol>
              <li><Link href="/hisab">Calculator</Link>: seven questions, one at a time, then dues line by line with the section of the law.</li>
              <li>Representative: open <span lang="bn">ডেমো অ্যাপারেলস</span>, see who still needs confirming, then open the demand letter (<span lang="bn">দাবিপত্র</span>) and print it.</li>
              <li>Worker: open the same group and press <span lang="bn">আমি চিনি</span> for someone who is waiting. This fills one of two places.</li>
              <li>Second worker, no account: press <span lang="bn">লিংক পাঠান</span> to copy the link, open it in a private window and join with an invented name. Then confirm someone who already has one tick. Their amount joins the total and the letter.</li>
              <li>Admin: see totals by area and set aside an odd entry. It can be put back.</li>
            </ol>
            <p>All demo names, factories and amounts are invented. Everyone shares the demo accounts, so you may see changes made by others. Confirmed entries in demo groups cannot be deleted, because everyone shares them. An entry you add yourself can be, until two people have confirmed it.</p>
          </section>

          <section>
            <h2>The problem</h2>
            <ul>
              <li><strong>Who faces it</strong>: garment workers whose factory has closed. The rights group JMBF counted 457 closed garment and textile factories and more than 240,000 workers out of work from August 2024 to June 2026 (<a href={JMBF}>IANS</a>). This is its own count, not an official figure.</li>
              <li><strong>What goes wrong</strong>: a settlement can pay less than the Act, and a worker cannot tell without doing the sum. In June 2026, after two factories in Gazipur closed, service benefits were agreed at 20 days of basic wage for each year of service (<a href={GAZIPUR}>The Daily Star</a>). Sections 20 and 26 both say 30. With a basic wage of Tk 8,000 and three years of service, that is Tk 8,000 less for one worker.</li>
              <li><strong>What exists</strong>: calculators for one worker at a time, such as <a href={CALCULATORS}>Shromodhikar</a>. A search in Bangla and English found no tool for claiming together.</li>
              <li><strong>What is new here</strong>: co-workers confirm each other, and the confirmed amounts go into one Bangla application under section 124A.</li>
              <li><strong>Who would run it</strong>: a union or labour NGO, as the admin. Workers need only a phone and the link. We have not tried it with workers, a union or a lawyer yet.</li>
            </ul>
          </section>

          <section>
            <h2>Roles</h2>
            <ul>
              <li><strong>Worker</strong>: joins from a link without giving a phone number or email, sees only their own pay, confirms co-workers.</li>
              <li><strong>Representative</strong>: whoever opened the group. Sees each entry&apos;s dues and prints the letter. Cannot change entries.</li>
              <li><strong>Admin</strong>: meant for a union or NGO. Sees all groups and can leave an odd entry out of the total. Cannot confirm for workers.</li>
            </ul>
          </section>

          <section>
            <h2>How the sums work</h2>
            <p>
              The rules come from the <a href={LAW}>English translation of the Labour Act 2006</a> published by the
              Bangladesh Employers&apos; Federation. It is not the official gazette.
            </p>
            <ul>
              <li>Unpaid wages: full monthly wage × unpaid months (section 123).</li>
              <li>Compensation: 30 days of basic wage for each completed year (sections 20 and 26).</li>
              <li>Notice pay: 1 month under section 20, or 120 days for permanent workers under section 26.</li>
              <li>Section 20 pays compensation and notice only after one year of service.</li>
            </ul>
            <p>
              Which section applies to a closure is a legal question. The app shows both results and does not choose.
              Example: 3 years of service, basic wage Tk 8,000, full wage Tk 14,000 and 2 unpaid months gives
              Tk 60,000 under section 20 and Tk 84,000 under section 26.
            </p>
          </section>

          <section>
            <h2>Privacy and false entries</h2>
            <ul>
              <li>No national ID, phone number or bank detail is asked for. A nickname is enough.</li>
              <li>The calculator sends nothing. The last result stays in that browser so the home page can show it, with a button to delete it.</li>
              <li>The browser cannot read any table directly. Database functions check who is asking and return only what that person may see.</li>
              <li>An entry counts once two co-workers confirm it. Nobody can confirm an entry they wrote.</li>
              <li>Workers see the group total only after five confirmed entries.</li>
              <li>A worker who does not want to be named in the letter appears there by number and total only.</li>
              <li>The demo admin can open demo groups only, never a real one.</li>
            </ul>
          </section>

          <section>
            <h2>Limitations</h2>
            <ul>
              <li>Results are estimates, not legal advice. No lawyer has reviewed the rules or the letter yet.</li>
              <li>Leave pay, bonus, provident fund and overtime are not included. Gratuity can be higher than shown.</li>
              <li>The sums assume a factory closed for good, monthly pay and no written notice. Someone paid by the piece or day gets 60 days of notice pay under section 26, not 120.</li>
              <li>Only completed years count, and a day&apos;s wage is taken as a thirtieth of a month.</li>
              <li>Working-day deadlines skip Fridays but not public holidays.</li>
              <li>Export processing zones have a separate law, so the app stops there.</li>
              <li>One person could open several sessions and confirm a false entry. The representative should check the list.</li>
              <li>Someone who notes the group total before and after one confirmation can work out that person&apos;s dues.</li>
              <li>A worker&apos;s access stays in one browser. If its data is cleared, they cannot open or delete their entry.</li>
              <li>An entry in a group cannot be edited. To correct it, the worker deletes it, enters it again and is confirmed again.</li>
              <li>The letter is printed and delivered by hand. The app does not send anything to a government office.</li>
            </ul>
          </section>

          <section>
            <h2>How it is built</h2>
            <p>
              The pages are Next.js and talk to Supabase from the browser. All group data goes through 11 database
              functions in <code>supabase/migrations</code>, which check who is asking. The sums exist twice, in
              TypeScript for the calculator and in SQL for groups, and a test checks that both give the same amounts.
            </p>
          </section>

          <section>
            <h2>Run it yourself</h2>
            <p>
              The code is on <a href="https://github.com/nexliorakibul/paona-eksathe">GitHub</a>. You need Node.js 24 and
              a free Supabase project.
            </p>
            <ol>
              <li>Turn on anonymous sign-ins in Supabase, under Authentication.</li>
              <li>Run the files in <code>supabase/migrations</code> in name order in the SQL editor.</li>
              <li>Copy <code>.env.example</code> to <code>.env.local</code> and fill it in.</li>
              <li>Install and start:</li>
            </ol>
            <pre tabIndex={0}><code>{"npm ci\nnpm run dev"}</code></pre>
            <p>For the production build, use <code>npm run build</code> and <code>npm start</code>. The README covers demo accounts, demo data and exact versions. <code>npm test</code> needs no Supabase project: it runs the same SQL in an in-memory Postgres.</p>
          </section>

          <section>
            <h2>AI and third-party disclosure</h2>
            <h3>AI</h3>
            <p>
              Claude Code (Anthropic, model Claude Opus 5.6) compared topics, read the law, planned the build, and
              wrote the code, tests, design, Bangla text and these docs. The Hallmark design skill guided the first
              version of the look, and app screens on Mobbin informed the current one. The app itself does not use AI:
              every amount comes from fixed rules.
            </p>
            <h3>Demo video</h3>
            <p>
              The narration is an AI voice (ElevenLabs), chosen and generated by the team. Claude Code wrote the script
              and recorded and edited the video. It shows the live site with server waiting time cut out. The example
              worker and all demo names, factories and amounts in it are invented and labelled on screen.
            </p>
            <h3>Team</h3>
            <p>
              The team chose the problem, approved the roles, features and plan, decided what to build at each step, and
              set up the accounts.
            </p>
            <h3>Libraries and services</h3>
            <p>
              Next.js, React, Supabase, TypeScript, Vitest, PGlite and ESLint, all open source. The font is Hind
              Siliguri, with digits from Anek Bangla (both SIL Open Font License), served from this site. The logo is
              drawn around the taka sign of Hind Siliguri, and the icons are from Tabler Icons (MIT). The database and
              sign-in run on Supabase, and the site is hosted on Vercel.
            </p>
          </section>
        </article>
      </div>
    </Shell>
  );
}
