import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { TrustOwnerStatus, TrustPublicBadge } from "../types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export async function getOwnerTrustStatus(): Promise<TrustOwnerStatus> {
  const response = await api.get<ApiResponse<TrustOwnerStatus>>("/trust/me");
  return response.data.data;
}

export async function getPublicTrustBadge(
  userId: string,
): Promise<TrustPublicBadge> {
  const response = await api.get<ApiResponse<TrustPublicBadge>>(
    `/trust/${encodeURIComponent(userId)}`,
  );
  return response.data.data;
}

export function useOwnerTrustStatus(enabled = true) {
  return useQuery({
    queryKey: ["trust-status", "me"],
    queryFn: getOwnerTrustStatus,
    enabled,
  });
}

export function usePublicTrustBadge(userId: string, enabled = true) {
  return useQuery({
    queryKey: ["trust-status", "public", userId],
    queryFn: () => getPublicTrustBadge(userId),
    enabled: Boolean(userId) && enabled,
    retry: false,
  });
}
