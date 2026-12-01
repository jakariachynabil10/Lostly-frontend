import { StaffUserDetailPage } from "../../../../components/staff/StaffUserDetailPage";

export default function ModeratorUserDetailPage({
  params,
}: Readonly<{ params: { id: string } }>) {
  return <StaffUserDetailPage userId={params.id} />;
}
