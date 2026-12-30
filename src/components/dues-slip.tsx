import type { Breakdown } from "@/lib/dues";
import { formatTaka } from "@/lib/format";

type Props = {
  title: string;
  note: string;
  section: string;
  dues: Breakdown;
  noticeLabel: string;
};

/** A payslip-style list of what is owed, with the law section beside each line. */
export function DuesSlip({ title, note, section, dues, noticeLabel }: Props) {
  const lines = [
    { label: "বাকি বেতন", section: "ধারা ১২৩", paisa: dues.unpaidPaisa },
    { label: "চাকরির ক্ষতিপূরণ", section, paisa: dues.compensationPaisa },
    { label: noticeLabel, section, paisa: dues.noticePaisa },
  ];
  return (
    <article className="slip">
      <h3>{title}</h3>
      <p className="soft">{note}</p>
      <dl>
        {lines.map((line) => (
          <div key={line.label}>
            <dt>
              {line.label} <span className="soft">{line.section}</span>
            </dt>
            <dd>{formatTaka(line.paisa)}</dd>
          </div>
        ))}
        <div className="total">
          <dt>মোট</dt>
          <dd>{formatTaka(dues.totalPaisa)}</dd>
        </div>
      </dl>
    </article>
  );
}
