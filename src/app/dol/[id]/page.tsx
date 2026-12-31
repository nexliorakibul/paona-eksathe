import type { Metadata } from "next";
import { Suspense } from "react";
import { Message } from "@/components/message";
import { Shell } from "@/components/shell";
import { claimPath } from "@/lib/path";
import { GroupPage } from "./group-page";

export const metadata: Metadata = { title: "দলের পাতা", robots: { index: false } };

export default function Page({ params }: PageProps<"/dol/[id]">) {
  return (
    <Suspense fallback={<Shell at="group" path={claimPath(null, null)}><Message title="দলের পাতা" isLoading>দলের তথ্য আনা হচ্ছে…</Message></Shell>}>
      {params.then(({ id }) => <GroupPage id={id} />)}
    </Suspense>
  );
}
