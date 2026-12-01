import { api } from "./api";

export async function requestPasswordReset(email: string): Promise<void> {
  await api.post("/auth/forgot-password", { email });
}

export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<void> {
  await api.post("/auth/reset-password", { token, newPassword });
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const refreshToken =
    typeof window !== "undefined"
      ? localStorage.getItem("lostly_refresh_token")
      : null;
  await api.patch(
    "/users/me/password",
    { currentPassword, newPassword },
    {
      headers: refreshToken ? { "X-Refresh-Token": refreshToken } : {},
    },
  );
}
