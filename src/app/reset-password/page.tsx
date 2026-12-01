import { Suspense } from "react";
import { StaffSkeleton } from "../../components/staff/StaffStates";
import ResetPasswordForm from "./reset-password-form";

export const metadata = {
  referrer: "no-referrer",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<StaffSkeleton label="Loading password reset form" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
