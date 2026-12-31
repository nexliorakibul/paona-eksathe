import { Home } from "@/app/home";
import { Fold } from "@/components/fold";
import { DownIcon } from "@/components/icons";

const QUESTIONS = [
  {
    ask: "এই টাকা কি নিশ্চিত পাব?",
    answer: "না। এটি আইনের ধারা ধরে আনুমানিক হিসাব। কোন ধারা খাটবে আর কত টাকা, তা ঠিক করবে কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর বা শ্রম আদালত।",
  },
  {
    ask: "মালিক কি আমার তথ্য দেখতে পাবেন?",
    answer: "লিংক ছাড়া কেউ দলের পাতা খুলতে পারেন না। লিংক শুধু চেনা সহকর্মীদের পাঠান। দলে আপনার বেতন দেখেন শুধু আপনি, প্রতিনিধি আর অ্যাডমিন। তবে দাবিপত্রে নাম দিলে মীমাংসার সময় মালিকও তা দেখতে পারেন।",
  },
  {
    ask: "ইপিজেডের (EPZ) কারখানায় কি চলবে?",
    answer: "না। ইপিজেডের জন্য আলাদা শ্রম আইন আছে। সেখানে বেপজা (BEPZA) অফিসে যোগাযোগ করুন।",
  },
];

function Questions() {
  return (
    <Fold title="যা জানতে চান">
      <div className="rows">
        {QUESTIONS.map(({ ask, answer }, index) => (
          <details key={ask} open={index === 0}>
            <summary>{ask} <DownIcon /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </Fold>
  );
}

export default function Page() {
  return <Home questions={<Questions />} />;
}
