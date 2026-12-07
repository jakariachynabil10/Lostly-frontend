import { StaffShell } from "../../components/staff/StaffShell";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <StaffShell adminOnly>{children}</StaffShell>;
}
