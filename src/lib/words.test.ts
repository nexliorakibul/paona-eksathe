import { expect, it } from "vitest";
import { inWords } from "./words";

it("writes amounts in Bangla words", () => {
  expect(inWords(0)).toBe("শূন্য");
  expect(inWords(8_000)).toBe("আট হাজার");
  expect(inWords(80_000)).toBe("আশি হাজার");
  expect(inWords(12_500)).toBe("বারো হাজার পাঁচশ");
  expect(inWords(651_950)).toBe("ছয় লাখ একান্ন হাজার নয়শ পঞ্চাশ");
  expect(inWords(1_056_700)).toBe("দশ লাখ ছাপ্পান্ন হাজার সাতশ");
  expect(inWords(20_400_000)).toBe("দুই কোটি চার লাখ");
});

it("has one word for every number under a hundred", () => {
  const words = Array.from({ length: 100 }, (_, i) => inWords(i));
  expect(new Set(words).size).toBe(100);
  expect(words[99]).toBe("নিরানব্বই");
});
