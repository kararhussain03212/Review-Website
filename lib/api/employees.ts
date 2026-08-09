import { apiFetch } from "./client";
import type { Employee, EmployeeStatus } from "@/lib/dashboard/types";

export interface EmployeePermissions {
  reviews: boolean;
  analytics: boolean;
  qrCodes: boolean;
  businessProfile: boolean;
  billing: boolean;
}

export type EmployeeRow = Employee & { kind: "employee" | "invitation"; permissions?: EmployeePermissions };

interface BackendEmployee {
  _id: string;
  name: string;
  initials: string;
  role: string;
  email: string;
  status: EmployeeStatus;
  reviewsHandled: number;
  joinedDate: string;
  permissions?: EmployeePermissions;
}

interface BackendInvitation {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  permissions: EmployeePermissions;
}

function initialsOf(name: string) {
  return (
    name
      .split(" ")
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "IN"
  );
}

export async function fetchEmployees(): Promise<EmployeeRow[]> {
  const [employees, invitations] = await Promise.all([
    apiFetch<BackendEmployee[]>("/api/employees"),
    apiFetch<BackendInvitation[]>("/api/invitations"),
  ]);

  const employeeRows: EmployeeRow[] = employees.map((e) => ({
    id: e._id,
    name: e.name,
    initials: e.initials,
    role: e.role,
    email: e.email,
    status: e.status,
    reviewsHandled: e.reviewsHandled,
    joinedDate: e.joinedDate,
    permissions: e.permissions,
    kind: "employee",
  }));

  const invitationRows: EmployeeRow[] = invitations.map((i) => ({
    id: i._id,
    name: i.name,
    initials: initialsOf(i.name),
    role: i.role,
    email: i.email,
    status: "invited",
    reviewsHandled: 0,
    joinedDate: i.createdAt,
    permissions: i.permissions,
    kind: "invitation",
  }));

  return [...employeeRows, ...invitationRows];
}

export async function inviteEmployee(input: {
  name: string;
  email: string;
  role: "manager" | "staff";
  permissions: EmployeePermissions;
}): Promise<void> {
  await apiFetch("/api/invitations", { method: "POST", body: JSON.stringify(input) });
}

export async function cancelInvitation(id: string): Promise<void> {
  await apiFetch(`/api/invitations/${id}`, { method: "DELETE" });
}

export async function setEmployeeStatus(id: string, status: EmployeeStatus): Promise<void> {
  await apiFetch(`/api/employees/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
}
