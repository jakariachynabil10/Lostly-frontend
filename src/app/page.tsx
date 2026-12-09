"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, CircleHelp, Clock3, MapPin, PackageCheck, Search, ShieldCheck, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { ItemReport, PublicStats } from "../types";
import { ItemCard } from "../components/items/ItemCard";
import { Badge } from "../components/ui/Badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/Accordion";
import { PageContainer, SectionHeader } from "../components/layout/PageContainer";

const steps = [
  { title: "Report", description: "Share what you lost or found, with the details that can help identify it.", icon: Search },
  { title: "Match", description: "Lostly compares reports and brings possible matches together.", icon: Sparkles },
  { title: "Verify", description: "Answer private questions so the owner can confirm the item.", icon: ShieldCheck },
  { title: "Recover", description: "Once a claim is approved, arrange a safe handoff.", icon: PackageCheck },
];

const commonQuestions = [
  ["How do possible matches work?", "Lostly compares details in lost and found reports and suggests reports that may describe the same item."],
  ["How does a claim work?", "The claimant answers private questions about details that are not public in the report. The finder can review the answers before approving a claim."],
  ["When are contact details shared?", "Contact details are shared through the claim after it is approved."],
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"LOST" | "FOUND">("LOST");
  const { data: lostData, isLoading: loadingLost } = useQuery({
    queryKey: ["recent-lost"],
    queryFn: async () => {
      const res = await api.get("/reports", { params: { type: "LOST", limit: 4, sortBy: "createdAt", sortOrder: "desc" } });
      return res.data?.data?.reports as ItemReport[];
    },
  });
  const { data: foundData, isLoading: loadingFound } = useQuery({
    queryKey: ["recent-found"],
    queryFn: async () => {
      const res = await api.get("/reports", { params: { type: "FOUND", limit: 4, sortBy: "createdAt", sortOrder: "desc" } });
      return res.data?.data?.reports as ItemReport[];
    },
  });
  const { data: publicStats, isLoading: loadingStats } = useQuery({
    queryKey: ["public-stats"],
    queryFn: async () => {
      const res = await api.get("/public/stats");
      return res.data?.data as PublicStats;
    },
    staleTime: 60 * 1000,
  });

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!searchQuery.trim()) return;
    const targetPath = selectedType === "LOST" ? "/lost-items" : "/found-items";
    router.push(`${targetPath}?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="pb-16">
      <section className="landing-hero border-b border-slate-200">
        <PageContainer className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="landing-hero-enter lg:col-span-7">
            <h1 className="max-w-[13ch] text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">Find your way back to what matters.</h1>
            <p className="mt-5 max-w-[60ch] text-base leading-7 text-slate-600 sm:text-lg">Lostly helps connect lost and found reports, with private questions that help owners verify their belongings.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/report/lost" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"><Search aria-hidden="true" className="h-4 w-4" />Report a lost item</Link>
              <Link href="/found-items" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50">Browse found items</Link>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-8 max-w-2xl rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div role="group" aria-label="Choose report type" className="flex shrink-0 rounded-lg bg-slate-100 p-1">
                  {(["LOST", "FOUND"] as const).map((type) => <button key={type} type="button" aria-pressed={selectedType === type} onClick={() => setSelectedType(type)} className={`min-h-10 flex-1 rounded-md px-3 text-sm font-semibold transition-colors sm:flex-none ${selectedType === type ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>{type === "LOST" ? "Lost items" : "Found items"}</button>)}
                </div>
                <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-transparent px-3 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100">
                  <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500" />
                  <span className="sr-only">Search reports</span>
                  <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search reports" className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none focus:ring-0" />
                </label>
                <button type="submit" className="min-h-11 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800">Search</button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="landing-hero-enter rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div><p className="text-xs font-semibold text-slate-500">Example</p><h2 className="mt-1 text-lg font-semibold text-slate-900">A possible match</h2></div>
                <Badge variant="possible">Possible match</Badge>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3"><div className="min-w-0"><Badge variant="lost">Lost</Badge><p className="mt-2 truncate text-sm font-semibold text-slate-900">Example blue backpack</p></div><MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-700" /></div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3"><div className="min-w-0"><Badge variant="found">Found</Badge><p className="mt-2 truncate text-sm font-semibold text-slate-900">Example backpack</p></div><Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-800" /></div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4"><span className="text-sm text-slate-600">Similarity score</span><span className="tabular-nums text-2xl font-bold text-indigo-700">86%</span></div>
              <p className="mt-3 text-xs leading-5 text-slate-500">Example only. A score suggests a possible match; it does not prove ownership.</p>
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer>
        <section className="border-b border-slate-200 py-8" aria-label="Community statistics">
          {loadingStats ? (
            <div role="status" aria-label="Loading community statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((key) => (
                <div key={key} className="h-24 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          ) : publicStats &&
            (publicStats.totalReports > 0 ||
              publicStats.activeReports > 0 ||
              publicStats.recoveries > 0 ||
              publicStats.categoriesCount > 0) ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total reports", value: publicStats.totalReports },
                { label: "Active reports", value: publicStats.activeReports },
                { label: "Successful recoveries", value: publicStats.recoveries },
                { label: "Categories covered", value: publicStats.categoriesCount },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{label}</p>
                  <p className="mt-2 tabular-nums text-3xl font-bold text-slate-900">{value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <CircleHelp aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Community updates</h2>
                <p className="mt-1 text-sm text-slate-600">Be the first to report a lost or found item and help grow the community.</p>
              </div>
            </div>
          )}
        </section>

        <section className="py-14 sm:py-16">
          <SectionHeader title="A clear path from report to recovery" description="Four steps guide each item from a report to a safe handoff." />
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ title, description, icon: Icon }, index) => <li key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"><Icon aria-hidden="true" className="h-5 w-5" /></div><p className="mt-4 text-xs font-semibold tabular-nums text-indigo-700">0{index + 1}</p><h3 className="mt-1 text-lg font-semibold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></li>)}
          </ol>
        </section>
      </PageContainer>

      <section className="bg-slate-900 text-white">
        <PageContainer className="grid gap-8 py-12 md:grid-cols-2 md:items-center sm:py-14">
          <div><h2 className="text-2xl font-bold text-white sm:text-3xl">Your private details stay private.</h2><p className="mt-3 max-w-[60ch] text-sm leading-6 text-slate-300">Owners can ask questions about details not shown in a public report. Contact details are shared through the claim after approval.</p></div>
          <ul className="space-y-3 text-sm text-slate-200"><li className="flex items-start gap-3"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />Verification questions stay within the claim.</li><li className="flex items-start gap-3"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />A similarity score is only a suggestion.</li><li className="flex items-start gap-3"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />Contact details are shared after approval.</li></ul>
        </PageContainer>
      </section>

      <PageContainer>
        <section className="space-y-6 py-14 sm:py-16">
          <SectionHeader title="Recently reported lost items" description="Explore recent reports from the community." action={<Link href="/lost-items" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">View all lost items<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>} />
          {loadingLost ? <div role="status" aria-label="Loading lost reports" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((key) => <div key={key} className="h-64 animate-pulse rounded-xl bg-slate-200" />)}</div> : lostData?.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{lostData.map((item) => <ItemCard key={item.id} item={item} />)}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">No lost items reported yet. <Link href="/report/lost" className="font-semibold text-indigo-700 underline">Report a lost item</Link>.</p>}
        </section>
        <section className="space-y-6 border-t border-slate-200 py-14 sm:py-16">
          <SectionHeader title="Recently reported found items" description="A found report may help an owner get their item back." action={<Link href="/found-items" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">View all found items<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>} />
          {loadingFound ? <div role="status" aria-label="Loading found reports" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((key) => <div key={key} className="h-64 animate-pulse rounded-xl bg-slate-200" />)}</div> : foundData?.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{foundData.map((item) => <ItemCard key={item.id} item={item} />)}</div> : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">No found items reported yet. <Link href="/report/found" className="font-semibold text-indigo-700 underline">Report a found item</Link>.</p>}
        </section>

        <section className="mb-14 rounded-xl bg-indigo-600 px-6 py-8 text-white shadow-sm sm:mb-16 sm:px-10 sm:py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-2xl font-bold text-white">Found something that belongs to someone?</h2><p className="mt-2 max-w-[60ch] text-sm leading-6 text-indigo-100">Share a report so the owner can find it and verify their claim.</p></div><Link href="/report/found" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">Report a found item</Link></div>
        </section>

        <section className="grid gap-8 border-t border-slate-200 py-14 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:py-16">
          <div><h2 className="text-2xl font-bold text-slate-900">Frequently asked questions</h2><p className="mt-2 text-sm leading-6 text-slate-600">Learn about matching, claims, and privacy.</p><Link href="/faq" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">Visit the help center<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
          <Accordion type="single" collapsible className="divide-y divide-slate-200 border-y border-slate-200">{commonQuestions.map(([question, answer], index) => <AccordionItem key={question} value={`question-${index}`} className="border-0"><AccordionTrigger>{question}</AccordionTrigger><AccordionContent className="pb-4 leading-6">{answer}</AccordionContent></AccordionItem>)}</Accordion>
        </section>
      </PageContainer>
    </div>
  );
}
