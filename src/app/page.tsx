import Link from "next/link";
import { ChevronIcon } from "@/components/icons";
import { QuickDues } from "@/components/quick-dues";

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
        <div>
          <h1>কারখানা বন্ধ হলে আপনার কত পাওনা, আইন ধরে হিসাব করুন</h1>
          <p className="lead">
            লগইন, নাম বা ফোন নম্বর লাগে না। হিসাব মিলে গেলে সহকর্মীদের নিয়ে একটাই দাবিপত্র বানাতে পারবেন।
          </p>
          <p><Link href="/dol">সবাই মিলে দাবি করি</Link></p>
        </div>
        <QuickDues />
      </section>

      <section className="band">
        <h2>তিন ধাপে দাবি</h2>
        <ol className="ruled">
          {STEPS.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </section>

      <section className="band">
        <h2>কারখানা বন্ধের পর সময়সীমা</h2>
        <dl className="ruled pairs">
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

      <section className="band">
        <h2>যা জানতে চান</h2>
        <div className="ruled">
          {QUESTIONS.map(({ ask, answer }) => (
            <details key={ask}>
              <summary>{ask}<ChevronIcon /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
