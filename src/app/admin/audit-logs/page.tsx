import { Suspense } from "react";
import { AuditLogsPage } from "../../../components/staff/AuditLogsPage";
import { StaffSkeleton } from "../../../components/staff/StaffStates";

export default function AdminAuditLogsPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading audit filters" />}>
      <AuditLogsPage />
    </Suspense>
  );
}
