import { Suspense } from "react";
import { StaffUsersPage } from "../../../components/staff/StaffUsersPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function ModeratorUsersPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading user filters" />}>
      <StaffUsersPage />
    </Suspense>
  );
}
