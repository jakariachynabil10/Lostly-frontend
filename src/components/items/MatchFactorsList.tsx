import React from "react";
import { MatchFactor } from "../../types";
import { Check, CircleHelp } from "lucide-react";

interface MatchFactorsListProps {
  factors: MatchFactor[];
}

export const MatchFactorsList: React.FC<MatchFactorsListProps> = ({ factors }) => {
  if (!factors || factors.length === 0) {
    return (
      <div className="py-4 text-sm text-secondary">
        No breakdown factors available.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h4 className="text-base font-semibold text-harbor">Matching factors</h4>
      <ul className="divide-y divide-hairline">
        {factors.map((factor, index) => {
          const isFull = factor.score >= 0.8;
          return (
            <li key={index} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2">
                  {isFull || factor.matched ? <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-moss" /> : <CircleHelp aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />}
                  <span className="text-sm font-semibold text-harbor">
                    {factor.factor}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-secondary">
                  {factor.earned} / {factor.weight} pts
                </span>
              </div>

              <p className="ml-6 mt-1 text-sm leading-6 text-secondary">
                {factor.details}
              </p>

            </li>
          );
        })}
      </ul>
    </div>
  );
};
