import Link from "next/link";
import { DuesList } from "@/components/dues-list";
import { CheckIcon, ChevronIcon } from "@/components/icons";
import { calculateDues } from "@/lib/dues";
import { formatTaka } from "@/lib/format";

const example = calculateDues({
  joinedOn: "2023-06-01",
  closedOn: "2026-06-16",
  basicPaisa: 800_000,
  grossPaisa: 1_400_000,
  unpaidMonths: 2,
  isPermanent: true,
});

const STEPS = [
  { title: "নিজের হিসাব দেখুন", text: "যোগ দেওয়ার তারিখ, বেতন আর কত মাস বাকি, এসব লিখলেই পাওনা দেখা যাবে।" },
  { title: "সহকর্মীদের ডাকুন", text: "একজন দল খুলে লিংক পাঠাবেন। দুজন সহকর্মী চিনলে একজনের তথ্য যাচাই হয়।" },
  { title: "দাবিপত্র প্রিন্ট করুন", text: "যাচাই করা সবার পাওনা এক চিঠিতে উঠবে। সই করে সরকারি অফিসে জমা দিন।" },
];

const QUESTIONS = [
  {
    ask: "মালিক কি আমার তথ্য দেখতে পাবেন?",
    answer: "লিংক ছাড়া কেউ দলের পাতা খুলতে পারেন না। লিংক শুধু চেনা সহকর্মীদের পাঠান। আপনার বেতন দেখেন শুধু আপনি, দলের প্রতিনিধি আর অ্যাডমিন।",
  },
  {
    ask: "এই টাকা কি নিশ্চিত পাব?",
    answer: "না। এটি আইনের ধারা ধরে আনুমানিক হিসাব। কোন ধারা খাটবে আর কত টাকা, তা ঠিক করবে শ্রম দপ্তর বা আদালত।",
  },
  {
    ask: "EPZ-এর কারখানায় কি চলবে?",
    answer: "না। EPZ-এর জন্য আলাদা শ্রম আইন আছে। সেখানে BEPZA অফিসে যোগাযোগ করুন।",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>কারখানা বন্ধ? পাওনা বুঝে নিন, একসাথে দাবি করুন</h1>
            <p className="lead">শ্রম আইনের ধারা ধরে হিসাব করুন, সহকর্মীদের নিয়ে একটাই দাবিপত্র বানান।</p>
            <ul className="checks">
              <li><CheckIcon /> লগইন, নাম বা ফোন নম্বর ছাড়াই হিসাব</li>
              <li><CheckIcon /> প্রতিটি টাকার পাশে আইনের ধারা</li>
              <li><CheckIcon /> বিনা খরচে</li>
            </ul>
            <div className="hero-actions">
              <Link className="button light" href="/hisab">আমার হিসাব দেখি</Link>
              <Link className="button ghost" href="/dol">সবাই মিলে দাবি করি</Link>
            </div>
          </div>
          <div className="card example">
            <p className="soft">বানানো উদাহরণ: ৩ বছরের চাকরি, মূল বেতন ৮,০০০ টাকা, ২ মাসের বেতন বাকি</p>
            <p className="amount">{formatTaka(example.retrenchment.totalPaisa)}</p>
            <DuesList dues={example.retrenchment} years={example.completedYears} section="ধারা ২০" notice="১ মাস" />
          </div>
        </div>
      </section>

      <section className="stack">
        <h2 className="title">তিন ধাপে দাবি</h2>
        <ol className="how">
          {STEPS.map(({ title, text }) => (
            <li className="card" key={title}><h3>{title}</h3><p className="soft">{text}</p></li>
          ))}
        </ol>
      </section>

      <div className="split even">
        <section className="stack">
          <h2 className="title">কারখানা বন্ধের পর সময়সীমা</h2>
          <dl className="list">
            <div>
              <dt>মালিককে লিখিত অভিযোগ <span className="soft">রেজিস্ট্রি ডাকে, ধারা ৩৩</span></dt>
              <dd>৩০ দিন</dd>
            </div>
            <div>
              <dt>মালিক সব পাওনা দেবেন <span className="soft">ধারা ৩০</span></dt>
              <dd>৩০ কর্মদিবস</dd>
            </div>
            <div>
              <dt>শ্রম আদালতে যাওয়া <span className="soft">বাকি বেতনের জন্য, ধারা ১৩২</span></dt>
              <dd>১২ মাস</dd>
            </div>
          </dl>
        </section>
        <section className="stack">
          <h2 className="title">যা জানতে চান</h2>
          <div className="faq">
            {QUESTIONS.map(({ ask, answer }) => (
              <details className="more" key={ask}>
                <summary><span className="main">{ask}</span><ChevronIcon /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
