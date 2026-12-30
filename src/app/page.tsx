import Link from "next/link";
import { DuesSlip } from "@/components/dues-slip";
import { calculateDues } from "@/lib/dues";

const example = calculateDues({
  joinedOn: "2023-06-01",
  closedOn: "2026-06-16",
  basicPaisa: 800_000,
  grossPaisa: 1_400_000,
  unpaidMonths: 2,
  isPermanent: true,
});

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>কারখানা বন্ধ? আপনার পাওনা কত, দেখুন</h1>
          <p className="lead">সাতটি প্রশ্নের উত্তর দিন। নাম বা ফোন নম্বর লাগবে না।</p>
          <div className="actions">
            <Link className="button primary" href="/hisab">আমার হিসাব দেখি</Link>
            <Link className="button" href="/dol">সবাই মিলে দাবি করি</Link>
          </div>
        </div>
        <DuesSlip
          title="হিসাব দেখতে এমন হবে"
          note="বানানো উদাহরণ: ৩ বছরের চাকরি, মূল বেতন ৮,০০০ টাকা, ২ মাসের বেতন বাকি।"
          section="ধারা ২০"
          noticeLabel="নোটিশের বদলে ১ মাস"
          dues={example.retrenchment}
        />
      </section>

      <section className="block">
        <h2>দেরি করলে সুযোগ কমে যায়</h2>
        <dl className="dates">
          <div>
            <dt>৩০ দিন</dt>
            <dd>মালিককে লিখিত অভিযোগ পাঠানোর সময়, রেজিস্ট্রি ডাকে। <span className="soft">ধারা ৩৩</span></dd>
          </div>
          <div>
            <dt>৩০ কর্মদিবস</dt>
            <dd>এর মধ্যে মালিককে সব পাওনা দিতে হবে। <span className="soft">ধারা ৩০</span></dd>
          </div>
          <div>
            <dt>১২ মাস</dt>
            <dd>বাকি বেতনের জন্য শ্রম আদালতে যাওয়ার সময়। <span className="soft">ধারা ১৩২</span></dd>
          </div>
        </dl>
      </section>
    </>
  );
}
