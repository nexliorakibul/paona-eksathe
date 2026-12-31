import { DEMO_NOTE } from "@/components/shell";
import { formatAmount, formatDate, formatDecimal, formatTaka, toBanglaDigits } from "@/lib/format";
import type { LetterTotal, LetterView } from "@/lib/groups";

type Props = { letter: LetterView; total: LetterTotal; date: string };

/**
 * An application for conciliation under section 124A of the Labour Act. It asks
 * for the dues under section 20 or 26 and leaves which one applies to the office.
 */
export function Letter({ letter, total, date }: Props) {
  const { factoryName, area, closedOn, waiting, workers } = letter;
  const count = toBanglaDigits(total.count);
  const hasUnnamed = workers.some((worker) => !worker.named);
  const hasTemporary = workers.some((worker) => !worker.isPermanent);

  return (
    <article className="letter" aria-label="দাবিপত্র">
      {letter.isDemo && <p className="letter-demo">{DEMO_NOTE}</p>}
      <p>তারিখ: {formatDate(date)}</p>
      <address>
        বরাবর
        <br />
        মহাপরিদর্শক
        <br />
        কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর
      </address>
      <p>
        <strong>
          বিষয়: বন্ধ কারখানার {count} জন শ্রমিকের বকেয়া মজুরি ও অন্যান্য পাওনা আদায়ে শ্রম আইন, ২০০৬-এর
          ধারা ১২৪ক অনুযায়ী আপস মীমাংসার আবেদন
        </strong>
      </p>
      <p>মহোদয়,</p>
      <p>
        আমরা {factoryName}, {area}-এর শ্রমিক। কারখানাটি {formatDate(closedOn)} তারিখে বন্ধ হয়েছে। আমাদের
        হিসাবে নিচের পাওনা এখনো বাকি আছে।
      </p>
      <table className="letter-sums">
        <caption>{count} জন শ্রমিকের আনুমানিক পাওনা, কমপক্ষে</caption>
        <tbody>
          <tr>
            <th scope="row">বাকি মজুরি (ধারা ১২৩)</th>
            <td>{formatTaka(total.unpaid)}</td>
          </tr>
          <tr>
            <th scope="row">বাকি মজুরিসহ মোট, ছাঁটাই ধরলে (ধারা ২০)</th>
            <td>{formatTaka(total.section20)}</td>
          </tr>
          <tr>
            <th scope="row">বাকি মজুরিসহ মোট, মালিক চাকরির অবসান করেছেন ধরলে (ধারা ২৬)</th>
            <td>{formatTaka(total.section26)}</td>
          </tr>
        </tbody>
      </table>
      <p>
        ধারা ২০ ও ২৬-এর অঙ্ক দুটি বিকল্প, যোগ করার নয়। লিখিত নোটিশ দেওয়া হয়নি ধরে দুটি অঙ্কই করা হয়েছে।
        তালিকার প্রত্যেককে অন্তত দুজন সহকর্মী চেনেন বলে নিশ্চিত করেছেন। হিসাবটি শ্রমিকদের দেওয়া তথ্যে করা
        এবং আনুমানিক। কারও জমা ছুটি, ওভারটাইম, বোনাস বা প্রভিডেন্ট ফান্ডের পাওনা থাকলে তা এতে ধরা হয়নি।
        কারখানার নথি দেখে সঠিক অঙ্ক ঠিক করার অনুরোধ করছি।
      </p>
      {waiting && (
        <p>
          আরও {toBanglaDigits(waiting.count)} জনকে দুজন সহকর্মী এখনো নিশ্চিত করেননি।{" "}
          {waiting.count === 1 ? "তাঁর" : "তাঁদের"} আনুমানিক পাওনা কমপক্ষে {formatTaka(waiting.section20)}। এই টাকা ওপরের মোট অঙ্কে ধরা হয়নি।
        </p>
      )}
      <p>আমাদের অনুরোধ:</p>
      <ol>
        <li>মালিকপক্ষ ও আমাদের নিয়ে আপস মীমাংসার ব্যবস্থা করুন।</li>
        <li>আমাদের ক্ষেত্রে কোন ধারা খাটে ও কার কত পাওনা, তা ঠিক করে দিন।</li>
        <li>আইনের সময়সীমার মধ্যে পাওনা পরিশোধের ব্যবস্থা নিন।</li>
      </ol>
      <div className="signature">
        <p>শ্রমিকদের পক্ষে</p>
        <p className="blank">সই</p>
        <p className="blank">নাম</p>
        <p className="blank">ঠিকানা</p>
        <p className="blank">মোবাইল</p>
      </div>

      <section className="annex">
        <h2 id="annex-title">সংযুক্তি: শ্রমিকদের তালিকা</h2>
        <p className="swipe">তালিকা পাশে টানলে বাকি ঘর দেখা যাবে।</p>
        <div className="scroll" role="region" aria-labelledby="annex-title" tabIndex={0}>
          <table className="workers">
            <thead>
              <tr>
                <th scope="col">ক্রমিক</th>
                <th scope="col">নাম</th>
                <th scope="col">যোগদান</th>
                <th scope="col">মূল মজুরি (টাকা)</th>
                <th scope="col">বাকি মাস</th>
                <th scope="col">ধারা ২০ ধরে মোট (টাকা)</th>
                <th scope="col">ধারা ২৬ ধরে মোট (টাকা)</th>
                <th scope="col">সই বা টিপসই</th>
              </tr>
            </thead>
            <tbody>
              {workers.map(({ id, named, isPermanent, section20, section26 }, index) => (
                <tr key={id}>
                  <td>{toBanglaDigits(index + 1)}</td>
                  {named ? (
                    <>
                      <td>{named.name}</td>
                      <td>{formatDate(named.joinedOn)}</td>
                      <td className="number">{formatAmount(named.basicPaisa)}</td>
                      <td className="number">{formatDecimal(named.unpaidMonths)}</td>
                    </>
                  ) : (
                    <td colSpan={4}>নাম প্রকাশ করতে চাননি</td>
                  )}
                  <td className="number">{formatAmount(section20)}</td>
                  <td className="number">{formatAmount(section26)}{!isPermanent && " *"}</td>
                  <td>{!named && "লাগবে না"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasTemporary && (
          <p>* স্থায়ী শ্রমিক নন, তাই ধারা ২৬ হিসাব করা হয়নি। এই ঘরে ধারা ২০-এর অঙ্ক রাখা হয়েছে।</p>
        )}
        {hasUnnamed && <p>যাঁরা নাম প্রকাশ করতে চাননি, তাঁদের বাকি তথ্যও তালিকায় দেওয়া হয়নি।</p>}
      </section>
    </article>
  );
}
