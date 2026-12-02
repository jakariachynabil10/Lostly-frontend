import { Suspense } from "react";
import { AdminCategoriesPage } from "../../../components/staff/AdminCategoriesPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function AdminCategoriesRoute() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading category filters" />}>
      <AdminCategoriesPage />
    </Suspense>
  );
}
