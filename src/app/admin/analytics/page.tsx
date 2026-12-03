import { Suspense } from "react";
import { AdminAnalyticsPage } from "../../../components/staff/AdminAnalyticsPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading analytics filters" />}>
      <AdminAnalyticsPage />
    </Suspense>
  );
}
