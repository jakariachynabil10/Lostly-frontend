import { StaffUserDetailPage } from "../../../../components/staff/StaffUserDetailPage";

export default function AdminUserDetailPage({
  params,
}: Readonly<{ params: { id: string } }>) {
  return <StaffUserDetailPage adminOnly userId={params.id} />;
}
