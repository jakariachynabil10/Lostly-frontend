import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, PackageSearch } from "lucide-react";
import { MyMatchItem, ReportType } from "../../types";
import { RequestClaimButton } from "../claims/RequestClaimButton";
import { Badge } from "../ui/Badge";
import { ClaimStatus } from "./ClaimStatus";
import { FactorPills } from "./FactorPills";
import { ScoreRing } from "./ScoreRing";

interface MyMatchCardProps {
  match: MyMatchItem;
  isSignedIn: boolean;
}

function ReportTypeBadge({ type }: { type: ReportType }) {
  return (
    <Badge variant={type === "LOST" ? "lost" : "found"} size="sm">
      {type === "LOST" ? "Lost" : "Found"}
    </Badge>
  );
}

function ReportSummary({
  report,
  heading,
}: {
  report: MyMatchItem["myItem"] | MyMatchItem["matchedItem"];
  heading: string;
}) {
  return (
    <section className="flex min-w-0 items-start gap-3" aria-label={heading}>
      <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-lg border border-slate-300 bg-slate-100 sm:w-24">
        {report.imageUrl ? (
          <Image
            src={report.imageUrl}
            alt={`${report.itemName} photo`}
            fill
            sizes="96px"
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-slate-600">
            <PackageSearch aria-hidden="true" className="h-7 w-7" />
            <span className="sr-only">No photo available</span>
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-xs font-semibold text-slate-600">{heading}</p>
        <h3
          title={report.itemName}
          className="line-clamp-2 break-words text-base font-semibold leading-5 text-slate-900"
        >
          {report.itemName}
        </h3>
        <ReportTypeBadge type={report.type} />
        <div className="space-y-1 text-xs leading-5 text-slate-700">
          <p className="flex min-w-0 items-start gap-1.5">
            <MapPin aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
            <span className="break-words">{report.location}</span>
          </p>
          <p className="flex items-center gap-1.5 tabular-nums">
            <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-600" />
            {new Date(report.date).toLocaleDateString()}
          </p>
        </div>
      </div>
    </section>
  );
}

export function MyMatchCard({ match, isSignedIn }: MyMatchCardProps) {
  const isLostOwner = match.myItem.type === "LOST";
  const factorListId = `match-factors-${match.id}`;

  return (
    <article className="min-w-0 rounded-xl border border-slate-300 bg-white p-4 shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none sm:p-5">
      <div className="grid min-w-0 items-center gap-4 md:grid-cols-[minmax(0,1fr)_128px_minmax(0,1fr)] md:gap-5">
        <ReportSummary
          report={match.myItem}
          heading={isLostOwner ? "Your lost item" : "Your found item"}
        />
        <div className="md:order-none">
          <ScoreRing score={match.similarityScore} />
        </div>
        <ReportSummary
          report={match.matchedItem}
          heading={isLostOwner ? "Matched found report" : "Matched lost report"}
        />
      </div>

      <div className="mt-5 border-t border-slate-300 pt-4">
        <FactorPills factors={match.matchingFactors} id={factorListId} />
      </div>

      <footer className="mt-4 flex flex-col gap-3 border-t border-slate-300 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <ClaimStatus claim={match.claim} />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            href={`/${match.matchedItem.type === "LOST" ? "lost-items" : "found-items"}/${match.matchedItem.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-indigo-700 transition-colors duration-150 hover:bg-indigo-50 hover:text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            View matched item
          </Link>
          {isSignedIn && (isLostOwner ? !match.claim : true) && (
            <span className="block sm:inline-block [&_button]:min-h-11 [&_button]:w-full [&_button]:justify-center [&_button]:rounded-lg [&_button]:text-sm">
              <RequestClaimButton
                matchId={match.id}
                itemName={match.matchedItem.itemName}
                claim={match.claim}
                claimsReceivedCount={match.claimsReceivedCount}
                role={isLostOwner ? "claimant" : "finder"}
                buttonLabel="Request claim"
              />
            </span>
          )}
        </div>
      </footer>
    </article>
  );
}
