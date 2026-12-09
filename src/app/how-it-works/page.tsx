import type { Metadata } from "next";
import { ClipboardList, GitCompareArrows, MessageSquareText, PackageCheck } from "lucide-react";
import { PageContainer } from "../../components/layout/PageContainer";
import { PageStyleFrame } from "../../components/layout/PageStyleFrame";

export const metadata: Metadata = {
  title: "How Lostly Works",
  description:
    "See how Lostly reports, matching suggestions, verification, and safe recovery work together.",
};

const steps = [
  ["Report", "Post a lost or found item with useful details such as category, color, date, and general location."],
  ["Match", "Lostly compares reports and suggests possible matches. Suggestions help people find one another; they do not prove ownership."],
  ["Verify", "A claimant answers private questions from the finder about details that are not public in the report."],
  ["Recover", "When the finder is satisfied, arrange a safe handoff and confirm the item has been returned."],
];

export default function HowItWorksPage() {
  return (
    <PageStyleFrame>
    <PageContainer as="article" className="page-how-page py-12 sm:py-16">
      <div className="page-intro-grid page-how-intro">
        <h1 className="max-w-[18ch] text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Four steps toward recovery</h1>
        <div className="page-artwork page-how-artwork" aria-hidden="true">
          <svg className="page-flow-svg" viewBox="0 0 500 200" fill="none">
            <path className="page-flow-track" d="M48 116C112 116 108 57 174 57s63 86 128 86 65-66 150-66" />
            <path className="page-flow-light" d="M48 116C112 116 108 57 174 57s63 86 128 86 65-66 150-66" />
          </svg>
          <div className="page-flow-node page-flow-node-one"><span><ClipboardList /></span><small>Report</small></div>
          <div className="page-flow-node page-flow-node-two"><span><GitCompareArrows /></span><small>Match</small></div>
          <div className="page-flow-node page-flow-node-three"><span><MessageSquareText /></span><small>Verify</small></div>
          <div className="page-flow-node page-flow-node-four"><span><PackageCheck /></span><small>Recover</small></div>
          <div className="page-flow-glint">✦</div>
        </div>
      </div>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {steps.map(([title, description], index) => {
          const StepIcon = [ClipboardList, GitCompareArrows, MessageSquareText, PackageCheck][index];
          return (
          <li key={title} className="page-step-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center gap-1 rounded-lg bg-indigo-50 font-semibold tabular-nums text-indigo-700"><span>0{index + 1}</span><StepIcon aria-hidden="true" className="h-4 w-4" /></div>
            <div>
              <h2 className="mt-3 text-xl font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 max-w-[68ch] leading-7 text-slate-600">{description}</p>
            </div>
          </li>
          );
        })}
      </ol>
      <section className="mt-8 max-w-3xl rounded-xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
        <h2 className="font-semibold text-slate-900">Trust and safety</h2>
        <p className="mt-2 leading-7 text-slate-700">
          Keep serial numbers, unique marks, and other proof private for verification. Meet in a safe public
          place, and remember that a similarity score is never proof that someone owns an item.
        </p>
      </section>
    </PageContainer>
    </PageStyleFrame>
  );
}
