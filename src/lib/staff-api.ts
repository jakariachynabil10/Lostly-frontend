import { api } from "./api";
import {
  AccountStatus,
  AdminStats,
  StaffOverview,
  StaffUserDetails,
  StaffUserList,
  UserRole,
  TrustStatus,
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

export async function setAdminTrustStatus(
  userId: string,
  status: TrustStatus,
  reason: string,
): Promise<void> {
  await api.patch(`/admin/trust/${encodeURIComponent(userId)}`, {
    status,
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

export interface AuditLogList {
  auditLogs: Array<{
    id: string;
    actorId: string | null;
    actor: { id: string; name: string; email: string } | null;
    action: string;
    targetType: string;
    targetId: string;
    description: string;
    metadata: unknown;
    createdAt: string;
  }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getAuditLogs(query: string): Promise<AuditLogList> {
  const response = await api.get<ApiResponse<AuditLogList>>(
    `/admin/audit-logs${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export interface SuspiciousActivityItem {
  id: string;
  userId: string;
  reportId: string | null;
  type: string;
  riskLevel: string;
  description: string;
  evidence: unknown;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityList {
  items: SuspiciousActivityItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function listStaffActivities(query: string): Promise<ActivityList> {
  const response = await api.get<ApiResponse<ActivityList>>(
    `/staff/suspicious-activities${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function getStaffActivity(id: string): Promise<SuspiciousActivityItem> {
  const response = await api.get<ApiResponse<SuspiciousActivityItem>>(
    `/staff/suspicious-activities/${encodeURIComponent(id)}`,
  );
  return response.data.data;
}

export async function reviewStaffActivity(
  id: string,
  action: "start_review" | "clear" | "escalate" | "dismiss",
  notes: string,
): Promise<void> {
  await api.post(`/staff/suspicious-activities/${encodeURIComponent(id)}/review`, {
    action,
    notes,
  });
}

export async function resolveEscalatedActivity(
  activityId: string,
  decision: "CONFIRM_FRAUD" | "CLEAR",
  reason: string,
): Promise<void> {
  await api.post("/admin/trust/review", { activityId, decision, reason });
}

export async function getTrustHistory(
  userId: string,
  page = 1,
): Promise<{
  items: StaffUserDetails["trustHistory"]["items"];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const response = await api.get<ApiResponse<{
    items: StaffUserDetails["trustHistory"]["items"];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>>(`/trust/${encodeURIComponent(userId)}/history?page=${page}&limit=25`);
  return response.data.data;
}

export async function listActivityNotes(
  activityId: string,
  page = 1,
): Promise<{
  items: StaffUserDetails["staffNotes"];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const query = new URLSearchParams({
    targetType: "ACTIVITY",
    targetId: activityId,
    page: String(page),
    pageSize: "25",
  });
  const response = await api.get<ApiResponse<{
    items: StaffUserDetails["staffNotes"];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }>>(`/staff/notes?${query.toString()}`);
  return response.data.data;
}

export interface TrustOverview {
  counts: Record<"GOOD" | "POTENTIAL_FRAUD" | "FRAUD", number>;
  users: StaffUserList["users"];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getStaffTrustOverview(query: string): Promise<TrustOverview> {
  const response = await api.get<ApiResponse<TrustOverview>>(
    `/staff/trust-overview${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export interface AdminCategory {
  id: string;
  name: string;
  isActive: boolean;
  usageCount: number;
}

export interface AdminCategoryList {
  categories: AdminCategory[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function listAdminCategories(query: string): Promise<AdminCategoryList> {
  const response = await api.get<ApiResponse<AdminCategoryList>>(
    `/admin/categories${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function createAdminCategory(name: string, reason: string): Promise<void> {
  await api.post("/admin/categories", { name, reason });
}

export async function updateAdminCategory(
  id: string,
  changes: { name?: string; isActive?: boolean },
  reason: string,
): Promise<void> {
  await api.patch(`/admin/categories/${encodeURIComponent(id)}`, { ...changes, reason });
}

export interface StaffReport {
  id: string;
  type: "LOST" | "FOUND";
  itemName: string;
  brand: string | null;
  color: string | null;
  description: string;
  location: string;
  date: string;
  status: string;
  createdAt: string;
  category: { id: string; name: string };
  user: { id: string; name: string; email: string };
}

export interface StaffReportList {
  reports: StaffReport[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface StaffReportDetail extends StaffReport {
  identifyingFeatures: string | null;
  imageUrl: string | null;
  lostMatches: Array<{
    id: string;
    similarityScore: number;
    status: string;
    foundReport: { id: string; itemName: string; status: string };
  }>;
  foundMatches: Array<{
    id: string;
    similarityScore: number;
    status: string;
    lostReport: { id: string; itemName: string; status: string };
  }>;
}

export async function listStaffReports(query: string): Promise<StaffReportList> {
  const response = await api.get<ApiResponse<StaffReportList>>(
    `/staff/reports${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function getStaffReport(id: string): Promise<StaffReportDetail> {
  const response = await api.get<ApiResponse<StaffReportDetail>>(
    `/staff/reports/${encodeURIComponent(id)}`,
  );
  return response.data.data;
}

export async function updateStaffReport(
  id: string,
  action: "reject" | "remove" | "restore" | "close" | "resolve",
  reason: string,
  markFalseReport = false,
): Promise<void> {
  await api.patch(`/staff/reports/${encodeURIComponent(id)}`, {
    action,
    reason,
    ...(markFalseReport ? { markFalseReport: true } : {}),
  });
}

export interface StaffClaim {
  id: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  claimant: { id: string; name: string; email: string; trustStatus: TrustStatus };
  finder: { id: string; name: string; email: string; trustStatus: TrustStatus };
  match: {
    id: string;
    similarityScore: number;
    status: string;
    lostReport: { id: string; itemName: string; status: string };
    foundReport: { id: string; itemName: string; status: string };
  };
  _count: { questions: number };
  flagged?: boolean;
}

export interface StaffClaimList {
  claims: StaffClaim[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface StaffClaimDetail extends StaffClaim {
  reviewedAt: string | null;
  completedAt: string | null;
  questions: Array<{
    id: string;
    question: string;
    answers: Array<{
      id: string;
      claimantId: string;
      answer: string;
      reviewStatus: string;
      createdAt: string;
    }>;
  }>;
  history: Array<{
    id: string;
    action: string;
    description: string;
    metadata: unknown;
    createdAt: string;
    actor: { id: string; name: string } | null;
  }>;
  staffNotes: Array<{
    id: string;
    body: string;
    createdAt: string;
    author: { id: string; name: string };
  }>;
}

export async function listStaffClaims(query: string): Promise<StaffClaimList> {
  const response = await api.get<ApiResponse<StaffClaimList>>(
    `/staff/claims${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function getStaffClaim(id: string): Promise<StaffClaimDetail> {
  const response = await api.get<ApiResponse<StaffClaimDetail>>(
    `/staff/claims/${encodeURIComponent(id)}`,
  );
  return response.data.data;
}

export async function forceCancelStaffClaim(id: string, reason: string): Promise<void> {
  await api.patch(`/staff/claims/${encodeURIComponent(id)}`, {
    action: "force_cancel",
    reason,
  });
}

export interface StaffMatch {
  id: string;
  status: "ACTIVE" | "DISMISSED";
  similarityScore: number;
  createdAt: string;
  lostReport: {
    id: string;
    itemName: string;
    user: { id: string; name: string; email: string };
  };
  foundReport: {
    id: string;
    itemName: string;
    user: { id: string; name: string; email: string };
  };
}

export interface StaffMatchList {
  matches: StaffMatch[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function listStaffMatches(query: string): Promise<StaffMatchList> {
  const response = await api.get<ApiResponse<StaffMatchList>>(
    `/staff/matches${query ? `?${query}` : ""}`,
  );
  return response.data.data;
}

export async function updateAdminMatch(
  id: string,
  action: "dismiss" | "restore",
  reason: string,
): Promise<void> {
  await api.patch(`/admin/matches/${encodeURIComponent(id)}`, { action, reason });
}

export async function recomputeAdminReportMatches(
  reportId: string,
  reason: string,
): Promise<void> {
  await api.post(
    `/admin/reports/${encodeURIComponent(reportId)}/recompute-matches`,
    { reason },
  );
}

export interface AdminAnalytics {
  range: "30d" | "90d" | "365d";
  totals: { reports: number; claims: number; recoveries: number };
  reportsPerMonth: Array<{ month: string; lost: number; found: number }>;
  recoveriesPerMonth: Array<{ month: string; recoveries: number }>;
  topCategories: Array<{ name: string; count: number }>;
  topLocations: Array<{ location: string; count: number }>;
  claimStats: {
    byStatus: Array<{ status: string; count: number }>;
    approvalRate: number;
    averageHoursToCompletion: number;
  };
  trustStatusDistribution: Array<{ status: string; count: number }>;
  suspiciousActivityTrend: Array<{ week: string; risk: string; count: number }>;
}

export async function getAdminAnalytics(
  range: AdminAnalytics["range"],
): Promise<AdminAnalytics> {
  const response = await api.get<ApiResponse<AdminAnalytics>>(
    `/admin/analytics?range=${range}`,
  );
  return response.data.data;
}

export interface AdminSystemSettings {
  MIN_MATCH_SCORE_TO_STORE: number;
  MATCH_NOTIFY_THRESHOLD: number;
  MAX_ACTIVE_CLAIMS_PER_USER: number;
  SUSPICIOUS_CLAIM_BURST_24H_MEDIUM: number;
  SUSPICIOUS_CLAIM_BURST_24H_HIGH: number;
  SUSPICIOUS_REJECTIONS_7D_MEDIUM: number;
  SUSPICIOUS_REJECTIONS_7D_HIGH: number;
  SUSPICIOUS_FAILED_VERIFICATION_7D_MEDIUM: number;
  SUSPICIOUS_FAILED_VERIFICATION_7D_HIGH: number;
  SUSPICIOUS_NEW_ACCOUNT_HOURS: number;
  SUSPICIOUS_NEW_ACCOUNT_CLAIMS: number;
  SUSPICIOUS_MULTIPLE_CLAIMS_ON_ITEM: number;
  SUSPICIOUS_USER_REPORTED_30D: number;
}

export async function getAdminSettings(): Promise<AdminSystemSettings> {
  const response = await api.get<ApiResponse<AdminSystemSettings>>("/admin/settings");
  return response.data.data;
}

export async function updateAdminSettings(
  settings: AdminSystemSettings,
  reason: string,
): Promise<AdminSystemSettings> {
  const response = await api.patch<ApiResponse<AdminSystemSettings>>(
    "/admin/settings",
    { settings, reason },
  );
  return response.data.data;
}
