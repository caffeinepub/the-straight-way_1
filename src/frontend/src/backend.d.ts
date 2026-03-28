import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface DrivingSession {
    id: bigint;
    distanceKm: number;
    bestStreak: bigint;
    timestamp: Time;
    flowTimeSeconds: bigint;
}
export interface AggregateStats {
    personalBestStreak: bigint;
    totalDistance: number;
    totalFlowSeconds: bigint;
    sessionCount: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getMyAggregateStats(): Promise<AggregateStats>;
    getMySessions(): Promise<Array<DrivingSession>>;
    isCallerAdmin(): Promise<boolean>;
    recordSession(distanceKm: number, flowTimeSeconds: bigint, bestStreak: bigint): Promise<void>;
}
