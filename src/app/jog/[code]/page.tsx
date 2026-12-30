import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinForm } from "./join-form";

export const metadata: Metadata = { title: "দলে যোগ দিন" };

export default function JoinPage({ params }: PageProps<"/jog/[code]">) {
  return (
    <Suspense fallback={<p className="intro lead">দলের তথ্য আনা হচ্ছে…</p>}>
      {params.then(({ code }) => <JoinForm code={code} />)}
    </Suspense>
  );
}
