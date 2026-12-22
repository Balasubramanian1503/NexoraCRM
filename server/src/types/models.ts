export type UserRole = "ADMIN" | "USER";
export type CustomerStatus = "LEAD" | "ACTIVE" | "INACTIVE";
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
