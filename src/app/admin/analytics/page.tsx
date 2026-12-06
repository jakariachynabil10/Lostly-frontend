"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

const AdminAnalyticsPage = dynamic(
  () =>
    import("../../../components/staff/AdminAnalyticsPage").then(
      (module) => module.AdminAnalyticsPage,
    ),
  { ssr: false, loading: () => <StaffSkeleton label="Loading analytics" /> },
);

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading analytics filters" />}>
      <AdminAnalyticsPage />
    </Suspense>
  );
}
