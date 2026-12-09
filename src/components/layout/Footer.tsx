"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Shield, Sparkles } from "lucide-react";

export const Footer: React.FC = () => {
  const pathname = usePathname();

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }
  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Compass className="w-4 h-4 text-white stroke-[2.2]" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">Lostly</span>
            </div>
            <p className="max-w-[42ch] text-sm leading-6 text-slate-300">
              Automated multi-factor similarity matching platform bridging the gap between lost belongings and honest finders.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">
              Explore
            </h4>
            <ul className="space-y-1 text-sm text-slate-300">
              <li>
                <Link href="/lost-items" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  Lost Items Directory
                </Link>
              </li>
              <li>
                <Link href="/found-items" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  Found Items Directory
                </Link>
              </li>
              <li>
                <Link href="/report/lost" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  File Lost Report
                </Link>
              </li>
              <li>
                <Link href="/report/found" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  File Found Report
                </Link>
              </li>
              <li>
                <Link href="/about" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  About Lostly
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/faq" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  Frequently asked questions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="min-h-11 items-center py-2 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Matching Engine Specs */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">
              Matching intelligence
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Jaro-Winkler & Token Similarity
              </li>
              <li className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Location Distance Weighting
              </li>
              <li className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Color Taxonomy Analysis
              </li>
              <li className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-400" /> Automated Verification
              </li>
            </ul>
          </div>

          {/* Platform Status */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">
              Platform status
            </h4>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800 text-[11px] text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              Matching Engine Active (Phase 1)
            </div>
            <p className="text-xs leading-5 text-slate-400">
              Protected by JWT session authentication and encrypted tokens.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Lostly Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with modern full-stack TypeScript & Next.js
          </p>
        </div>
      </div>
    </footer>
  );
};
