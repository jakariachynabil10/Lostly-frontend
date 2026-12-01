import axios from "axios";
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

export interface UserReportInput {
  claimId: string;
  reason: string;
  details: string;
}

export async function reportUser(
  userId: string,
  input: UserReportInput,
): Promise<void> {
  await api.post(`/users/${encodeURIComponent(userId)}/report`, input);
}

export async function flagClaim(
  claimId: string,
  reason: string,
): Promise<void> {
  await api.patch(`/claims/${encodeURIComponent(claimId)}`, {
    action: "flag",
    reason,
  });
}

export function getFriendlyTrustActionError(
  error: unknown,
  action: "report" | "flag",
): string {
  const status = axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.status
    : undefined;
  const message = axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || ""
    : error instanceof Error
      ? error.message
      : "";
  const normalized = message.toLowerCase();

  if (status === 409) {
    return "You have already sent a concern about this person for this claim.";
  }
  if (status === 429) {
    return "There have been too many submissions. Please wait before trying again.";
  }
  if (normalized.includes("participant") || normalized.includes("unauthorized")) {
    return "Only participants in this claim can take this action.";
  }
  if (normalized.includes("restricted accounts cannot")) {
    return "Your account cannot submit this request at this time.";
  }
  return message || `Could not ${action === "report" ? "send the concern" : "flag the claim"}. Please try again.`;
}

export function getFriendlyRestrictedActionMessage(
  error: unknown,
  action: "claims" | "answers" | "reports",
): string | null {
  if (!axios.isAxiosError<{ message?: string }>(error)) return null;

  const expectedMessages = {
    claims: "Restricted accounts cannot create claims",
    answers: "Restricted accounts cannot submit verification answers",
    reports: "Restricted accounts cannot create reports",
  };
  if (
    error.response?.status !== 403 ||
    error.response.data?.message !== expectedMessages[action]
  ) {
    return null;
  }

  return `Your account cannot ${action === "claims" ? "request claims" : action === "answers" ? "submit verification answers" : "create reports"} at this time.`;
}
