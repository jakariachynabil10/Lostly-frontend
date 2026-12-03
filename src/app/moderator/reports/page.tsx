import { Suspense } from "react";
import { StaffReportsPage } from "../../../components/staff/StaffReportsPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function ModeratorReportsPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading report filters" />}>
      <StaffReportsPage />
    </Suspense>
  );
}
