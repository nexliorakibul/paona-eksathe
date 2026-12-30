import Link from "next/link";
import { CalculatorIcon, ChevronIcon, PeopleIcon } from "@/components/icons";

export default function Home() {
  return (
    <>
      <div className="intro">
        <h1>কারখানা বন্ধ? পাওনা বুঝে নিন</h1>
        <p className="lead">নাম বা ফোন নম্বর ছাড়াই হিসাব দেখা যায়।</p>
      </div>

      <div className="list">
        <Link className="go" href="/hisab">
          <span className="badge"><CalculatorIcon /></span>
          <span className="main">আমার পাওনা হিসাব <span className="soft">সাতটি ছোট প্রশ্ন</span></span>
          <ChevronIcon />
        </Link>
        <Link className="go" href="/dol">
          <span className="badge"><PeopleIcon /></span>
          <span className="main">সবাই মিলে দাবি <span className="soft">লিংক দিয়ে সহকর্মীদের ডাকুন</span></span>
          <ChevronIcon />
        </Link>
      </div>

      <section className="stack">
        <h2>কারখানা বন্ধ হওয়ার পর সময়সীমা</h2>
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
    </>
  );
}
