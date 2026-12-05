import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ClaimSummary } from "../../types";
import { ClaimStatusBadge } from "../claims/ClaimStatusBadge";

interface MatchClaimStatusProps {
  claim?: ClaimSummary | null;
}

export function ClaimStatus({ claim }: MatchClaimStatusProps) {
  if (!claim) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ClaimStatusBadge status={claim.status} />
      <Link
        href={`/claims/${claim.id}`}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-indigo-700 transition-colors duration-150 hover:bg-indigo-50 hover:text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Open claim
        <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  );
}
