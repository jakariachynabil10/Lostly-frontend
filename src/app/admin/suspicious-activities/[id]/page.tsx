import { StaffActivityDetailPage } from "../../../../components/staff/StaffActivityDetailPage";

export default function AdminActivityDetailPage({
  params,
}: Readonly<{ params: { id: string } }>) {
  return <StaffActivityDetailPage adminOnly activityId={params.id} />;
}
