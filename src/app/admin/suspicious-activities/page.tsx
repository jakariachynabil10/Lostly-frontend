import { Suspense } from "react";
import { StaffActivitiesPage } from "../../../components/staff/StaffActivitiesPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function AdminActivitiesPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading activity filters" />}>
      <StaffActivitiesPage adminOnly />
    </Suspense>
  );
}
