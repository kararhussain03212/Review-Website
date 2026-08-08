export type UserRole = "owner" | "admin" | "employee";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId: string;
  subscriptionId: string;
  isAuthenticated: true;
}
