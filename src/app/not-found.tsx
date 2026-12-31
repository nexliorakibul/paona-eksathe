import type { Metadata } from "next";
import Link from "next/link";
import { Message } from "@/components/message";
import { Shell } from "@/components/shell";

export const metadata: Metadata = { title: "পাতাটি নেই" };

export default function NotFound() {
  return (
    <Shell>
      <Message title="পাতাটি পাওয়া যায়নি" action={<Link className="btn btn-next" href="/">হোমে ফিরুন</Link>}>
        লিংকটি ভুল হতে পারে, অথবা পাতাটি সরানো হয়েছে।
      </Message>
    </Shell>
  );
}
