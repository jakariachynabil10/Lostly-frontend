"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Clock3, Sparkles } from "lucide-react";
import { Pagination } from "../../components/ui/Pagination";
import { MyMatchCard } from "../../components/matches/MyMatchCard";
import { useAuth } from "../../context/AuthContext";
import { useMyMatches } from "../../lib/claims-api";

const PAGE_SIZE = 10;

function MatchCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-slate-300 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_128px_minmax(0,1fr)] md:items-center md:gap-5">
        <div className="flex min-w-0 gap-3">
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-lg bg-slate-200 sm:h-24 sm:w-24" />
          <div className="min-w-0 flex-1 space-y-2 py-1">
            <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
            <div className="h-3 w-3/5 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
        <div className="mx-auto h-28 w-28 animate-pulse rounded-full border-[7px] border-slate-300" />
        <div className="flex min-w-0 gap-3">
            <div className="h-20 w-20 shrink-0 animate-pulse rounded-lg bg-slate-200 sm:h-24 sm:w-24" />
            <div className="min-w-0 flex-1 space-y-2 py-1">
              <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
              <div className="h-3 w-3/5 animate-pulse rounded bg-slate-200" />
            </div>
        </div>
      </div>
      <div className="mt-5 border-t border-slate-300 pt-4">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 flex gap-2">
          <div className="h-9 w-28 animate-pulse rounded-full bg-slate-200" />
          <div className="h-9 w-32 animate-pulse rounded-full bg-slate-200" />
          <div className="h-9 w-24 animate-pulse rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

function StatChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Sparkles;
  label: string;
  value: number;
}) {
  return (
    <div className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">
      <Icon aria-hidden="true" className="h-4 w-4 text-indigo-700" />
      <span>{label}</span>
      <span className="tabular-nums font-bold text-slate-900">{value}</span>
    </div>
  );
}

export default function MyMatchesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const matchesQuery = useMyMatches(Boolean(user) && !authLoading);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?redirect=/my-matches");
  }, [authLoading, router, user]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "My matches | Lostly";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const matches = matchesQuery.data ?? [];
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const visibleMatches = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const strongMatchCount = matches.filter((match) => match.similarityScore >= 75).length;
  const inProgressClaimCount = matches.filter(
    (match) => match.claim && !["REJECTED", "CANCELLED", "COMPLETED"].includes(match.claim.status),
  ).length;

  if (authLoading || (!user && !matchesQuery.isError)) {
    return (
      <main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:space-y-5 sm:px-6 sm:py-8" aria-label="Loading matches">
        <div className="space-y-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-white px-4 py-6 sm:px-6">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-3/4 max-w-md animate-pulse rounded bg-slate-200" />
          <div className="flex flex-wrap gap-2 pt-2">
            {[0, 1, 2].map((item) => <div key={item} className="h-11 w-36 animate-pulse rounded-full bg-slate-200" />)}
          </div>
        </div>
        <div className="space-y-4">
          {[0, 1, 2].map((item) => <MatchCardSkeleton key={item} />)}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8">
      <header className="space-y-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-indigo-50/70 to-white px-4 py-6 sm:px-6 sm:py-7">
        <div className="flex items-center gap-2 text-indigo-700">
          <Sparkles aria-hidden="true" className="h-5 w-5" />
          <span className="text-sm font-semibold">Matches from your reports</span>
        </div>
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">My matches</h1>
          <p className="max-w-[68ch] text-sm leading-6 text-slate-700 sm:text-base">
            Possible matches for your lost and found reports. Start a claim to prove ownership.
          </p>
        </div>
        {!matchesQuery.isLoading && !matchesQuery.isError && (
          <div className="flex flex-wrap gap-2 pt-1" aria-label="Match summary">
            <StatChip icon={Sparkles} label="Total matches" value={matches.length} />
            <StatChip icon={CheckCircle2} label="Strong matches" value={strongMatchCount} />
            <StatChip icon={Clock3} label="Claims in progress" value={inProgressClaimCount} />
          </div>
        )}
      </header>

      {matchesQuery.isError ? (
        <section
          role="alert"
          aria-live="polite"
          className="flex flex-col items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
            <p className="text-sm text-rose-900">Your matches could not be loaded. Try again.</p>
          </div>
          <button
            type="button"
            onClick={() => void matchesQuery.refetch()}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-rose-700 px-4 text-sm font-semibold text-rose-800 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </section>
      ) : matchesQuery.isLoading ? (
        <div className="space-y-4" aria-label="Loading matches">
          {[0, 1, 2].map((item) => <MatchCardSkeleton key={item} />)}
        </div>
      ) : matches.length === 0 ? (
        <section className="rounded-xl border border-dashed border-slate-400 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">No matches yet</h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-6 text-slate-700">
            When a report of yours matches another, it will show up here.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/report/lost"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-rose-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Report a lost item <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/report/found"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Report a found item <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="space-y-4">
            {visibleMatches.map((match) => (
              <MyMatchCard key={match.id} match={match} isSignedIn={Boolean(user)} />
            ))}
          </div>
          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3"
          />
        </>
      )}
    </main>
  );
}
