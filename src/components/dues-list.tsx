import type { Breakdown } from "@/lib/dues";
import { formatTaka, toBanglaDigits } from "@/lib/format";

type Props = { dues: Breakdown; years: number; section: string; notice: string };

/** What the total is made of, with the law section under each line. */
export function DuesList({ dues, years, section, notice }: Props) {
  const lines = [
    { label: "বাকি বেতন", note: "ধারা ১২৩", paisa: dues.unpaidPaisa },
    { label: "চাকরির ক্ষতিপূরণ", note: `পূর্ণ ${toBanglaDigits(years)} বছর, ${section}`, paisa: dues.compensationPaisa },
    { label: "নোটিশের বদলে টাকা", note: `${notice}, ${section}`, paisa: dues.noticePaisa },
  ];
  return (
    <dl className="list">
      {lines.map(({ label, note, paisa }) => (
        <div key={label}>
          <dt>{label} <span className="soft">{note}</span></dt>
          <dd>{formatTaka(paisa)}</dd>
        </div>
      ))}
    </dl>
  );
}
