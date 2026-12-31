import type { Metadata } from "next";
import { Suspense } from "react";
import { Message } from "@/components/message";
import { Shell } from "@/components/shell";
import { claimPath } from "@/lib/path";
import { LetterPage } from "./letter-page";

export const metadata: Metadata = { title: "দাবিপত্র", robots: { index: false } };

export default function Page({ params }: PageProps<"/dol/[id]/dabipotro">) {
  return (
    <Suspense fallback={<Shell at="group" path={claimPath(null, null)}><Message title="দাবিপত্র" isLoading>দাবিপত্র তৈরি হচ্ছে…</Message></Shell>}>
      {params.then(({ id }) => <LetterPage id={id} />)}
    </Suspense>
  );
}
