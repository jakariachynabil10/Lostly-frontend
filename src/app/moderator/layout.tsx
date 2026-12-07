import { StaffShell } from "../../components/staff/StaffShell";

export default function ModeratorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <StaffShell>{children}</StaffShell>;
}
