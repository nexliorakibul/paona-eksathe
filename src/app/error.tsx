"use client";

import { Message } from "@/components/message";
import { Shell } from "@/components/shell";

/** Shown when a page breaks. The menu stays, so nobody is stuck. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Shell>
      <Message
        title="পাতাটি খোলা গেল না"
        action={<button className="btn btn-next" type="button" onClick={() => retry()}>আবার চেষ্টা করুন</button>}
      >
        সমস্যাটি আমাদের, আপনার নয়। একটু পরে আবার চেষ্টা করুন।
      </Message>
    </Shell>
  );
}
