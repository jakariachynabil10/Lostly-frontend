import { Suspense } from "react";
import { StaffClaimsPage } from "../../../components/staff/StaffClaimsPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function ModeratorClaimsPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading claim filters" />}>
      <StaffClaimsPage />
    </Suspense>
  );
}
