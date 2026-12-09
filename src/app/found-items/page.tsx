"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "../../lib/api";
import { usePageTitle } from "../../lib/use-page-title";
import { Category, PaginatedReports } from "../../types";
import { ItemCard } from "../../components/items/ItemCard";
import {
  Search,
  Filter,
  Sparkles,
  MapPin,
  Layers,
  RotateCcw,
} from "lucide-react";
import { Pagination } from "../../components/ui/Pagination";
import { PageStyleFrame } from "../../components/layout/PageStyleFrame";

function FoundItemsContent() {
  usePageTitle("Found Items | Lostly");
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
    }
  }, [initialSearch]);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data?.data;
    },
  });

  const { data, isLoading } = useQuery<PaginatedReports>({
    queryKey: ["found-items", { search, categoryId, location, status, page }],
    queryFn: async () => {
      const res = await api.get("/reports", {
        params: {
          type: "FOUND",
          search: search || undefined,
          categoryId: categoryId || undefined,
          location: location || undefined,
          status: status || undefined,
          page,
          limit: 12,
        },
      });
      return res.data?.data;
    },
  });

  const handleResetFilters = () => {
    setSearch("");
    setCategoryId("");
    setLocation("");
    setStatus("");
    setPage(1);
  };

  return (
    <PageStyleFrame>
    <div className="page-directory page-found-directory mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
        <div className="page-directory-header flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles aria-hidden="true" className="h-5 w-5 text-emerald-700" />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Found Items Directory
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Browse discovered items waiting to be reunited with their rightful owners.
          </p>
        </div>

        <Link
          href="/report/found"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          Report found item
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="page-directory-filters sticky top-16 z-30 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="found-search"
              aria-label="Search found item reports"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, brand, features..."
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              aria-label="Filter found item reports by category"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="min-h-11 w-full appearance-none rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <option value="">All categories</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="found-location"
              aria-label="Filter found item reports by location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by location (e.g. Metro Station)"
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              aria-label="Filter found item reports by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="min-h-11 w-full appearance-none rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active (Unclaimed)</option>
              <option value="MATCH_FOUND">Match Found</option>
              <option value="RESOLVED">Resolved / Claimed</option>
            </select>
          </div>
        </div>

        {/* Clear Filters helper */}
        {(search || categoryId || location || status) && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 text-sm">
            <span className="text-slate-500">
              Showing filtered results ({data?.total || 0} items)
            </span>
            <button
              onClick={handleResetFilters}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-900"
            >
              <RotateCcw className="w-3 h-3" />
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Grid or Loader */}
      {isLoading ? (
        <div className="page-directory-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : data?.reports && data.reports.length > 0 ? (
        <div className="page-directory-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.reports.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="page-empty-state mx-auto max-w-lg space-y-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-10">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
            <Sparkles className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No found item reports match</h3>
          <p className="text-sm leading-6 text-slate-600">
            Adjust your filters or report the item you found.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={handleResetFilters}
              className="min-h-11 rounded-lg bg-slate-100 px-4 text-sm font-medium text-slate-800 hover:bg-slate-200"
            >
              Reset filters
            </button>
            <Link
              href="/report/found"
              className="min-h-11 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Report found item
            </Link>
          </div>
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <Pagination page={page} pageCount={data.totalPages} onPageChange={setPage} className="border-t border-slate-200 pt-4" />
      )}
    </div>
    </PageStyleFrame>
  );
}

export default function FoundItemsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen py-12 text-center text-slate-500">Loading found items...</div>}>
      <FoundItemsContent />
    </Suspense>
  );
}
