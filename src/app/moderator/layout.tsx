import { StaffShell } from "../../components/staff/StaffShell";
import { Nunito_Sans } from "next/font/google";

const staffFont = Nunito_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-staff-sans" });

export default function ModeratorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <StaffShell className={staffFont.variable}>{children}</StaffShell>;
}
