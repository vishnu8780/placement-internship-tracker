export type AppStatus =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn";

export interface ApplicationData {
  id: bigint;
  company: string;
  role: string;
  appType: string;
  status: AppStatus;
  appliedDate: string;
  interviewDate?: string;
  contactName: string;
  contactEmail: string;
  notes: string;
  createdAt: bigint;
  updatedAt: bigint;
}

export interface DashboardStats {
  total: bigint;
  applied: bigint;
  screening: bigint;
  interview: bigint;
  offer: bigint;
  rejected: bigint;
  withdrawn: bigint;
}

export const STATUS_LABELS: Record<AppStatus, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export const STATUS_COLORS: Record<AppStatus, string> = {
  applied: "status-applied",
  screening: "status-screening",
  interview: "status-interview",
  offer: "status-offer",
  rejected: "status-rejected",
  withdrawn: "status-withdrawn",
};

export const STATUS_HEX: Record<AppStatus, string> = {
  applied: "#3B82F6",
  screening: "#10B981",
  interview: "#22C55E",
  offer: "#F59E0B",
  rejected: "#EF4444",
  withdrawn: "#8B5CF6",
};

export const ALL_STATUSES: AppStatus[] = [
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
];
