/** 0 to 99. Bangla has a word of its own for every one of them. */
const UNDER_HUNDRED = `শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ
বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ
চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বায়ান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট
ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি
আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই`.split(/\s+/);

/** "আট হাজার পাঁচশ". Reading an amount in words catches a zero too many. */
export function inWords(taka: number): string {
  if (taka < 100) return UNDER_HUNDRED[taka];
  const crore = Math.floor(taka / 10_000_000);
  const parts = [
    crore > 0 && `${inWords(crore)} কোটি`,
    count(taka, 100_000, "লাখ"),
    count(taka, 1_000, "হাজার"),
    Math.floor(taka / 100) % 10 > 0 && `${UNDER_HUNDRED[Math.floor(taka / 100) % 10]}শ`,
    taka % 100 > 0 && UNDER_HUNDRED[taka % 100],
  ];
  return parts.filter(Boolean).join(" ");
}

function count(taka: number, unit: number, name: string): string | false {
  const number = Math.floor(taka / unit) % 100;
  return number > 0 && `${UNDER_HUNDRED[number]} ${name}`;
}
