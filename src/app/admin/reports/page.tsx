import { Suspense } from "react";
import { StaffReportsPage } from "../../../components/staff/StaffReportsPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading report filters" />}>
      <StaffReportsPage adminOnly />
    </Suspense>
  );
}
