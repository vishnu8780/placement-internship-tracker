import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Application {
    id: bigint;
    status: Status;
    contactName: string;
    appType: string;
    createdAt: bigint;
    role: string;
    user: Principal;
    updatedAt: bigint;
    company: string;
    interviewDate?: string;
    appliedDate: string;
    notes: string;
    contactEmail: string;
}
export interface Notification {
    id: bigint;
    createdAt: bigint;
    read: boolean;
    message: string;
    companyName: string;
    recipientPrincipal: Principal;
    companyId: bigint;
}
export interface DashboardStats {
    total: bigint;
    offer: bigint;
    screening: bigint;
    interview: bigint;
    applied: bigint;
    rejected: bigint;
    withdrawn: bigint;
}
export interface Company {
    id: bigint;
    ctc: string;
    appType: string;
    name: string;
    createdAt: bigint;
    role: string;
    description: string;
    deadline: string;
    eligibilityCriteria: string;
}
export interface UserProfile {
    name: string;
}
export enum Status {
    offer = "offer",
    screening = "screening",
    interview = "interview",
    applied = "applied",
    rejected = "rejected",
    withdrawn = "withdrawn"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createApplication(application: Application): Promise<bigint>;
    createCompany(company: Company): Promise<bigint>;
    deleteApplication(id: bigint): Promise<void>;
    deleteCompany(id: bigint): Promise<void>;
    getAllApplications(): Promise<Array<Application>>;
    getAllCompanies(): Promise<Array<Company>>;
    getApplication(id: bigint): Promise<Application>;
    getApplicationsByStatus(status: string): Promise<Array<Application>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<DashboardStats>;
    getMyNotifications(): Promise<Array<Notification>>;
    getUnreadNotificationCount(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markNotificationRead(id: bigint): Promise<void>;
    registerCaller(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendNotification(companyId: bigint, message: string, recipientPrincipals: Array<Principal>): Promise<void>;
    updateApplication(id: bigint, updatedApplication: Application): Promise<void>;
}
