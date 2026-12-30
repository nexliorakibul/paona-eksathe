import type { Metadata } from "next";
import { Suspense } from "react";
import { LetterPage } from "./letter-page";

export const metadata: Metadata = { title: "দাবিপত্র" };

export default function Page({ params }: PageProps<"/dol/[id]/dabipotro">) {
  return (
    <Suspense fallback={<p className="intro lead">দাবিপত্র তৈরি হচ্ছে…</p>}>
      {params.then(({ id }) => <LetterPage id={id} />)}
    </Suspense>
  );
}
