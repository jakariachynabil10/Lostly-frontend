import type { Metadata } from "next";
import { MapPin, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { PageContainer } from "../../components/layout/PageContainer";
import { PageStyleFrame } from "../../components/layout/PageStyleFrame";

export const metadata: Metadata = {
  title: "About Lostly",
  description:
    "Learn how Lostly helps people reconnect with lost belongings through community reports and careful verification.",
};

export default function AboutPage() {
  return (
    <PageStyleFrame>
    <PageContainer as="article" className="page-about-page py-12 sm:py-16">
      <div className="page-intro-grid page-about-intro">
        <div>
          <h1 className="max-w-[18ch] text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">A clearer path from lost to found</h1>
          <p className="mt-6 max-w-[68ch] text-lg leading-8 text-slate-600">
            Lostly brings people who have lost belongings together with people who have found them. Reports and
            matching suggestions help start a conversation while keeping sensitive identifying details private.
          </p>
        </div>
        <div className="page-artwork page-about-artwork" aria-hidden="true">
          <div className="page-art-orbit page-art-orbit-one" />
          <div className="page-art-orbit page-art-orbit-two" />
          <div className="page-art-token page-art-token-pin"><MapPin /></div>
          <div className="page-art-token page-art-token-spark"><Sparkles /></div>
          <div className="page-art-token page-art-token-shield"><ShieldCheck /></div>
          <div className="page-art-bag-scene">
            <span className="page-art-bag-handle" />
            <span className="page-art-bag-pocket" />
            <span className="page-art-bag-tag">L</span>
          </div>
          <div className="page-art-caption"><span className="page-art-caption-dot" />A little closer to home</div>
        </div>
      </div>
      <section className="mt-10 grid gap-5 border-t border-slate-200 py-8 sm:grid-cols-3">
        {[{ title: "People decide", description: "Similarity scores help people find possible matches. They do not prove ownership.", icon: UsersRound }, { title: "Matching helps", description: "Report details can help connect a lost item with a found one.", icon: Sparkles }, { title: "Questions stay private", description: "Claim verification helps owners confirm item details before contact information is shared.", icon: ShieldCheck }].map(({ title, description, icon: Icon }) => <div key={title} className="page-about-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><span className="page-about-icon"><Icon aria-hidden="true" className="h-5 w-5" /></span><h2 className="mt-3 text-lg font-semibold text-slate-900">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></div>)}
      </section>
      <section className="mt-4 max-w-3xl border-t border-slate-200 py-6">
        <h2 className="text-xl font-semibold text-slate-900">People make the decision</h2>
        <p className="mt-3 leading-7 text-slate-600">
          Similarity scores are only suggestions based on report details. A score is never proof of ownership.
          Claim verification and direct review are important before an item is returned.
        </p>
      </section>
    </PageContainer>
    </PageStyleFrame>
  );
}
