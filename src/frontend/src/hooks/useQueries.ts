import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Application,
  Company,
  DashboardStats,
  UserRole,
} from "../backend.d";
import type { Status } from "../backend.d";
import type { AppStatus, ApplicationData } from "../types/application";
import { useActor } from "./useActor";

function toAppStatus(status: Status): AppStatus {
  return status as unknown as AppStatus;
}

function fromAppStatus(status: AppStatus): Status {
  return status as unknown as Status;
}

function mapApplication(app: Application): ApplicationData {
  return {
    id: app.id,
    company: app.company,
    role: app.role,
    appType: app.appType,
    status: toAppStatus(app.status),
    appliedDate: app.appliedDate,
    interviewDate: app.interviewDate,
    contactName: app.contactName,
    contactEmail: app.contactEmail,
    notes: app.notes,
    createdAt: app.createdAt,
    updatedAt: app.updatedAt,
  };
}

export function useApplications() {
  const { actor, isFetching } = useActor();
  return useQuery<ApplicationData[]>({
    queryKey: ["applications"],
    queryFn: async () => {
      if (!actor) return [];
      const apps = await actor.getAllApplications();
      return apps.map(mapApplication);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApplicationsWithUser() {
  const { actor, isFetching } = useActor();
  return useQuery<(ApplicationData & { user: string })[]>({
    queryKey: ["applicationsWithUser"],
    queryFn: async () => {
      if (!actor) return [];
      const apps = await actor.getAllApplications();
      return apps.map((app) => ({
        ...mapApplication(app),
        user: app.user.toString(),
      }));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor)
        return {
          total: 0n,
          applied: 0n,
          screening: 0n,
          interview: 0n,
          offer: 0n,
          rejected: 0n,
          withdrawn: 0n,
        };
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return "user" as UserRole;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateApplication() {
  const { actor, identity } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      data: Omit<ApplicationData, "id" | "createdAt" | "updatedAt">,
    ) => {
      if (!actor) throw new Error("Not connected");
      if (!identity) throw new Error("Not authenticated");
      const now = BigInt(Date.now()) * 1_000_000n;
      const callerPrincipal = identity.getPrincipal();
      const app: Application = {
        id: 0n,
        company: data.company,
        role: data.role,
        appType: data.appType,
        status: fromAppStatus(data.status),
        appliedDate: data.appliedDate,
        interviewDate: data.interviewDate,
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        notes: data.notes,
        user: callerPrincipal,
        createdAt: now,
        updatedAt: now,
      };
      return actor.createApplication(app);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateApplication() {
  const { actor, identity } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: bigint;
      data: Omit<ApplicationData, "id" | "createdAt" | "updatedAt">;
    }) => {
      if (!actor) throw new Error("Not connected");
      if (!identity) throw new Error("Not authenticated");
      const now = BigInt(Date.now()) * 1_000_000n;
      const callerPrincipal = identity.getPrincipal();
      const app: Application = {
        id,
        company: data.company,
        role: data.role,
        appType: data.appType,
        status: fromAppStatus(data.status),
        appliedDate: data.appliedDate,
        interviewDate: data.interviewDate,
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        notes: data.notes,
        user: callerPrincipal,
        createdAt: now,
        updatedAt: now,
      };
      return actor.updateApplication(id, app);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useDeleteApplication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteApplication(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useAssignUserRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: {
      user: any;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["applicationsWithUser"] });
    },
  });
}

// ─── Company hooks ───────────────────────────────────────────────────────────

export function useCompanies() {
  const { actor, isFetching } = useActor();
  return useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCompanies();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateCompany() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Company, "id" | "createdAt">) => {
      if (!actor) throw new Error("Not connected");
      const company: Company = {
        id: 0n,
        createdAt: BigInt(Date.now()) * 1_000_000n,
        ...data,
      };
      return actor.createCompany(company);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["companies"] });
    },
  });
}

export function useDeleteCompany() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteCompany(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["companies"] });
    },
  });
}

// ─── Notification hooks ───────────────────────────────────────────────────────

export function useMyNotifications() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myNotifications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyNotifications();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useUnreadNotificationCount() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["unreadNotificationCount"],
    queryFn: async () => {
      if (!actor) return 0n;
      return actor.getUnreadNotificationCount();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useMarkNotificationRead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.markNotificationRead(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myNotifications"] });
      qc.invalidateQueries({ queryKey: ["unreadNotificationCount"] });
    },
  });
}

export function useSendNotification() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      companyId,
      message,
      recipientPrincipals,
    }: {
      companyId: bigint;
      message: string;
      recipientPrincipals: any[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.sendNotification(companyId, message, recipientPrincipals);
    },
  });
}
