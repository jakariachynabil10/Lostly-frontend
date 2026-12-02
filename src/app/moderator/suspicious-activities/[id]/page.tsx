import { StaffActivityDetailPage } from "../../../../components/staff/StaffActivityDetailPage";

export default function ModeratorActivityDetailPage({
  params,
}: Readonly<{ params: { id: string } }>) {
  return <StaffActivityDetailPage activityId={params.id} />;
}
