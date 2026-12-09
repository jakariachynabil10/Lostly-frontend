import type { Metadata } from "next";
import { ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { PageContainer } from "../../components/layout/PageContainer";

export const metadata: Metadata = {
  title: "About Lostly",
  description:
    "Learn how Lostly helps people reconnect with lost belongings through community reports and careful verification.",
};

export default function AboutPage() {
  return (
    <PageContainer as="article" className="py-12 sm:py-16">
      <h1 className="max-w-[18ch] text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">A clearer path from lost to found</h1>
      <p className="mt-6 max-w-[68ch] text-lg leading-8 text-slate-600">
        Lostly brings people who have lost belongings together with people who have found them. Reports and
        matching suggestions help start a conversation while keeping sensitive identifying details private.
      </p>
      <section className="mt-10 grid gap-5 border-t border-slate-200 py-8 sm:grid-cols-3">
        {[{ title: "People decide", description: "Similarity scores help people find possible matches. They do not prove ownership.", icon: UsersRound }, { title: "Matching helps", description: "Report details can help connect a lost item with a found one.", icon: Sparkles }, { title: "Questions stay private", description: "Claim verification helps owners confirm item details before contact information is shared.", icon: ShieldCheck }].map(({ title, description, icon: Icon }) => <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><Icon aria-hidden="true" className="h-5 w-5 text-indigo-600" /><h2 className="mt-3 text-lg font-semibold text-slate-900">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></div>)}
      </section>
      <section className="mt-4 max-w-3xl border-t border-slate-200 py-6">
        <h2 className="text-xl font-semibold text-slate-900">People make the decision</h2>
        <p className="mt-3 leading-7 text-slate-600">
          Similarity scores are only suggestions based on report details. A score is never proof of ownership.
          Claim verification and direct review are important before an item is returned.
        </p>
      </section>
    </PageContainer>
  );
}
