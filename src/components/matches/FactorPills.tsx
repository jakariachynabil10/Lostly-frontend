"use client";

import { useState } from "react";
import { Check, CircleHelp, ChevronDown, ChevronUp } from "lucide-react";
import { MatchFactor } from "../../types";

interface FactorPillsProps {
  factors: MatchFactor[];
  id: string;
}

export function FactorPills({ factors, id }: FactorPillsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const visibleFactors = isExpanded ? factors : factors.slice(0, 3);
  const hiddenCount = Math.max(0, factors.length - 3);

  if (factors.length === 0) {
    return <p className="text-sm text-slate-600">No breakdown factors available.</p>;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-900">Matching factors</h3>
      <ul id={id} className="flex flex-wrap gap-2">
        {visibleFactors.map((factor, index) => (
          <li
            key={`${factor.factor}-${index}`}
            title={factor.factor}
            className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-800"
          >
            {factor.matched ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-emerald-800" />
            ) : (
              <CircleHelp aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-600" />
            )}
            <span className="break-words">{factor.factor}</span>
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={id}
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-indigo-700 transition-colors duration-150 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {isExpanded ? (
            <>
              <ChevronUp aria-hidden="true" className="h-4 w-4" />
              Show fewer
            </>
          ) : (
            <>
              +{hiddenCount} more
              <ChevronDown aria-hidden="true" className="h-4 w-4" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
