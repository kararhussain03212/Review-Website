"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/dashboard/page-transition";
import { DataTable } from "@/components/dashboard/data-table/data-table";
import { DataTableToolbar } from "@/components/dashboard/data-table/data-table-toolbar";
import { buildEmployeesColumns } from "@/components/dashboard/data-table/columns/employees-columns";
import { InviteEmployeeDialog } from "@/components/dashboard/invite-employee-dialog";
import { employees as mockEmployees } from "@/lib/dashboard/mock-employees";
import type { Employee } from "@/lib/dashboard/types";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);

  const columns = useMemo(
    () =>
      buildEmployeesColumns((id) => {
        setEmployees((prev) =>
          prev.map((e) =>
            e.id === id ? { ...e, status: e.status === "active" ? "suspended" : "active" } : e
          )
        );
        toast.success("Employee status updated");
      }),
    []
  );

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Employees
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage who has access to your ReviewHub workspace.
          </p>
        </div>
        <InviteEmployeeDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="sr-only">Team</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={employees}
            pageSize={8}
            emptyLabel="No employees match your filters."
            toolbar={(table) => (
              <DataTableToolbar
                table={table}
                searchPlaceholder="Search by name or email..."
                filters={[
                  {
                    columnId: "status",
                    placeholder: "Status",
                    options: [
                      { label: "Active", value: "active" },
                      { label: "Invited", value: "invited" },
                      { label: "Suspended", value: "suspended" },
                    ],
                  },
                ]}
              />
            )}
          />
        </CardContent>
      </Card>
    </PageTransition>
  );
}
