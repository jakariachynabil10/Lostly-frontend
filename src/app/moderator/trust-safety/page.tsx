import { Suspense } from "react";
import { StaffTrustOverviewPage } from "../../../components/staff/StaffTrustOverviewPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function ModeratorTrustSafetyPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading trust filters" />}>
      <StaffTrustOverviewPage />
    </Suspense>
  );
}
