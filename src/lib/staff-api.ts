import { api } from "./api";
import {
  AccountStatus,
  AdminStats,
  StaffOverview,
  StaffUserDetails,
  StaffUserList,
  UserRole,
} from "../types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function getStaffOverview(): Promise<StaffOverview> {
  const response = await api.get<ApiResponse<StaffOverview>>("/staff/overview");
  return response.data.data;
}

export async function getAdminStats(): Promise<AdminStats> {
  const response = await api.get<ApiResponse<AdminStats>>("/admin/stats");
  return response.data.data;
}

export async function listStaffUsers(query: string): Promise<StaffUserList> {
  const response = await api.get<ApiResponse<StaffUserList>>(
    `/staff/users${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function getStaffUser(
  userId: string,
  query: string,
): Promise<StaffUserDetails> {
  const response = await api.get<ApiResponse<StaffUserDetails>>(
    `/staff/users/${encodeURIComponent(userId)}${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function setAdminUserStatus(
  userId: string,
  accountStatus: AccountStatus,
  reason: string,
): Promise<void> {
  await api.patch(`/admin/users/${encodeURIComponent(userId)}/account-status`, {
    accountStatus,
    reason,
  });
}

export async function setAdminUserRole(
  userId: string,
  role: UserRole,
  reason: string,
): Promise<void> {
  await api.patch(`/admin/users/${encodeURIComponent(userId)}/role`, {
    role,
    reason,
  });
}

export async function addStaffNote(input: {
  targetType: "USER" | "CLAIM" | "REPORT" | "ACTIVITY";
  targetId: string;
  body: string;
}): Promise<void> {
  await api.post("/staff/notes", input);
}
