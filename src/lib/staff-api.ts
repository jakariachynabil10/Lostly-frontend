import { api } from "./api";
import { AdminStats, StaffOverview } from "../types";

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
