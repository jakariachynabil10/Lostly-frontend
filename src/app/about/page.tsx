import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Lostly",
  description:
    "Learn how Lostly helps people reconnect with lost belongings through community reports and careful verification.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="max-w-[18ch] text-4xl font-bold tracking-tight text-harbor sm:text-5xl">A clearer path from lost to found</h1>
      <p className="prose-content mt-6 text-lg leading-8 text-secondary">
        Lostly brings people who have lost belongings together with people who have found them. Reports and
        matching suggestions help start a conversation while keeping sensitive identifying details private.
      </p>
      <section className="mt-10 max-w-3xl border-t border-hairline py-6">
        <h2 className="text-xl font-semibold text-harbor">People make the decision</h2>
        <p className="prose-content mt-3 leading-7 text-secondary">
          Similarity scores are only suggestions based on report details. A score is never proof of ownership.
          Claim verification and direct review are important before an item is returned.
        </p>
      </section>
    </article>
  );
}
