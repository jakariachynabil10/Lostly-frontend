"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, MapPin, MessageCircleQuestion, Plus, Search, ShieldCheck } from "lucide-react";
import { api } from "../lib/api";
import { ItemReport } from "../types";
import { ItemCard } from "../components/items/ItemCard";
import { MatchTag } from "../components/items/MatchTag";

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
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const targetPath = selectedType === "LOST" ? "/lost-items" : "/found-items";
    router.push(`${targetPath}?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="pb-20">
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto grid max-w-[1120px] items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <h1 className="max-w-[12ch] text-[2.45rem] font-bold leading-tight text-harbor sm:text-5xl">
              Let’s get your important things back.
            </h1>
            <p className="prose-content mt-5 text-base text-secondary">
              Share a lost or found report. Lostly looks for possible matches and keeps contact details private while owners verify their item.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/report/lost" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-tide px-5 py-3 text-sm font-semibold text-white hover:bg-harbor">
                <Plus aria-hidden="true" className="h-4 w-4" /> Report a lost item
              </Link>
              <Link href="/found-items" className="inline-flex min-h-11 items-center rounded-lg border border-hairline px-5 py-3 text-sm font-semibold text-harbor hover:bg-mist">
                Browse found items
              </Link>
            </div>
            <form onSubmit={handleSearchSubmit} className="mt-9 max-w-2xl rounded-xl border border-hairline bg-mist p-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex rounded-lg bg-white p-1">
                  {(["LOST", "FOUND"] as const).map((type) => (
                    <button key={type} type="button" aria-pressed={selectedType === type} onClick={() => setSelectedType(type)} className={`min-h-10 rounded-md px-3 text-sm font-semibold ${selectedType === type ? "bg-harbor text-white" : "text-secondary hover:bg-mist"}`}>
                      {type === "LOST" ? "Lost items" : "Found items"}
                    </button>
                  ))}
                </div>
                <label className="flex min-h-11 flex-1 items-center gap-2 rounded-lg bg-white px-3">
                  <Search aria-hidden="true" className="h-4 w-4 text-secondary" />
                  <span className="sr-only">Search item reports</span>
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search item reports" className="min-w-0 flex-1 bg-transparent text-sm text-harbor outline-none placeholder:text-secondary" />
                </label>
                <button type="submit" className="min-h-11 rounded-lg bg-harbor px-5 text-sm font-semibold text-white hover:bg-tide">Search</button>
              </div>
            </form>
          </div>
          <div className="lg:col-span-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-secondary"><ShieldCheck aria-hidden="true" className="h-5 w-5 text-tide" /> Your details stay private during verification</div>
            <div className="landing-tag-enter"><p className="mb-2 text-xs font-semibold text-secondary">Example</p><MatchTag lostItem="Example lost umbrella" foundItem="Example found umbrella" score={86} /></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 className="text-2xl font-bold">A clear path back</h2><p className="mt-3 text-sm text-secondary">Each step keeps the process simple and protects personal details.</p></div>
          <ol className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
            {["Share a report", "Find possible matches", "Request a claim", "Verify ownership privately"].map((step, index) => <li key={step} className="border-t-2 border-tide pt-3"><span className="text-sm font-semibold text-tide">0{index + 1}</span><h3 className="mt-2 text-lg font-semibold">{step}</h3></li>)}
          </ol>
        </div>
      </section>

      <section className="bg-harbor text-white">
        <div className="mx-auto grid max-w-[1120px] gap-8 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-8">
          <div><h2 className="text-2xl font-bold text-white">Private questions protect owners</h2><p className="mt-3 max-w-[60ch] text-sm text-slate-200">A claimant answers questions about details that are not public in the report. Contact details become available after the finder approves the claim.</p></div>
          <ul className="space-y-3 text-sm text-slate-100"><li className="flex gap-3"><Check aria-hidden="true" className="h-5 w-5 shrink-0 text-white" /> Only the people involved see claim answers.</li><li className="flex gap-3"><Check aria-hidden="true" className="h-5 w-5 shrink-0 text-white" /> Contact details are shared after approval.</li><li className="flex gap-3"><MapPin aria-hidden="true" className="h-5 w-5 shrink-0 text-white" /> Report locations help identify a match.</li></ul>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl font-bold">Recently reported lost items</h2><p className="mt-1 text-sm text-secondary">Browse the latest community reports.</p></div><Link href="/lost-items" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-tide hover:text-harbor">View all lost items <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
        {loadingLost ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading reports">{[1, 2, 3, 4].map((key) => <div key={key} className="h-56 animate-pulse rounded-xl bg-hairline" />)}</div> : lostData?.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{lostData.map((item) => <ItemCard key={item.id} item={item} />)}</div> : <p className="border-t border-hairline py-6 text-sm text-secondary">No lost items reported yet.</p>}
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl font-bold">Recently reported found items</h2><p className="mt-1 text-sm text-secondary">A finder may be waiting to reunite an item with its owner.</p></div><Link href="/found-items" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-tide hover:text-harbor">View all found items <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
        {loadingFound ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading reports">{[1, 2, 3, 4].map((key) => <div key={key} className="h-56 animate-pulse rounded-xl bg-hairline" />)}</div> : foundData?.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{foundData.map((item) => <ItemCard key={item.id} item={item} />)}</div> : <p className="border-t border-hairline py-6 text-sm text-secondary">No found items reported yet.</p>}
      </section>

      <section className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8"><div className="flex flex-col justify-between gap-6 rounded-xl bg-mist p-7 sm:flex-row sm:items-center sm:p-10"><div><h2 className="text-2xl font-bold">Have you found something?</h2><p className="mt-2 text-sm text-secondary">A report can help someone find what they have lost.</p></div><Link href="/report/found" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-tide px-5 py-3 text-sm font-semibold text-white hover:bg-harbor">Report a found item</Link></div></section>

      <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:px-8"><div className="grid gap-8 md:grid-cols-2"><div><MessageCircleQuestion aria-hidden="true" className="h-6 w-6 text-tide" /><h2 className="mt-3 text-2xl font-bold">Questions about Lostly?</h2><p className="mt-2 text-sm text-secondary">Learn how reports, matching, and private claim questions work.</p></div><div className="divide-y divide-hairline border-y border-hairline">{[["How do possible matches work?", "/how-it-works"], ["How does a claim work?", "/faq"], ["How can I contact the team?", "/contact"]].map(([question, href]) => <Link key={question} href={href} className="flex min-h-14 items-center justify-between gap-4 py-3 text-sm font-semibold text-harbor hover:text-tide">{question}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></Link>)}</div></div></section>
    </div>
  );
}
