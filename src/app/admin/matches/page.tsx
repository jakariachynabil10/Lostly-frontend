import { Suspense } from "react";
import { StaffMatchesPage } from "../../../components/staff/StaffMatchesPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function AdminMatchesPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading match filters" />}>
      <StaffMatchesPage />
    </Suspense>
  );
}
