import Link from "next/link";
import { CalculatorIcon, CalendarIcon, ChevronIcon, PeopleIcon, PhoneIcon } from "@/components/icons";
import { MyDeadlines, MyDues } from "@/components/my-dues";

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
      <div className="intro">
        <h1>কারখানা বন্ধ হলে আপনার কত পাওনা</h1>
        <p className="lead">শ্রম আইন ধরে হিসাব করুন। লগইন, নাম বা ফোন নম্বর লাগে না।</p>
      </div>
      <div className="split">
        <div className="column">
          <MyDues />
          <nav className="tiles" aria-label="দ্রুত কাজ">
            <Link href="/hisab"><span className="badge"><CalculatorIcon /></span> হিসাব</Link>
            <Link href="/dol"><span className="badge"><PeopleIcon /></span> দল খুলি</Link>
            <a href="#somoy"><span className="badge"><CalendarIcon /></span> সময়সীমা</a>
            <a href="tel:16357"><span className="badge"><PhoneIcon /></span> হেল্পলাইন</a>
          </nav>
          <MyDeadlines />
        </div>
        <div className="column">
          <section className="card">
            <h2>তিন ধাপে দাবি</h2>
            <ol className="entries">
              {STEPS.map(({ title, text }, index) => (
                <li key={title}>
                  <span className="badge" aria-hidden="true">{["১", "২", "৩"][index]}</span>
                  <span className="main">{title} <span className="soft">{text}</span></span>
                </li>
              ))}
            </ol>
          </section>
          <section className="card">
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
        </div>
      </div>
    </>
  );
}
