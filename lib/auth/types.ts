export type UserRole = "owner" | "admin" | "employee";

export interface MockUserRecord {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  businessId: string;
  subscriptionId: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId: string;
  subscriptionId: string;
  isAuthenticated: true;
}
