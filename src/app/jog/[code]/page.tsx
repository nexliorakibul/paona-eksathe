import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinLoading, JoinPage } from "./join-page";

export const metadata: Metadata = {
  title: "দলে যোগ দিন",
  // WhatsApp shows this under the link.
  description: "নিজের তথ্য দিন। দুজন সহকর্মী চিনলে আপনার পাওনা দলের দাবিপত্রে উঠবে। লগইন বা ফোন নম্বর লাগে না।",
  robots: { index: false },
};

export default function Page({ params }: PageProps<"/jog/[code]">) {
  return (
    <Suspense fallback={<JoinLoading />}>
      {params.then(({ code }) => <JoinPage code={code} />)}
    </Suspense>
  );
}
