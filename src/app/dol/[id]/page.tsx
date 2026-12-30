import type { Metadata } from "next";
import { Suspense } from "react";
import { GroupPage } from "./group-page";

export const metadata: Metadata = { title: "দলের পাতা" };

export default function Page({ params }: PageProps<"/dol/[id]">) {
  return (
    <Suspense fallback={<p className="intro lead">দলের তথ্য আনা হচ্ছে…</p>}>
      {params.then(({ id }) => <GroupPage id={id} />)}
    </Suspense>
  );
}
