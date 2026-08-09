"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertCircle, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageTransition } from "@/components/dashboard/page-transition";
import { DataTable } from "@/components/dashboard/data-table/data-table";
import { DataTableToolbar } from "@/components/dashboard/data-table/data-table-toolbar";
import { buildEmployeesColumns } from "@/components/dashboard/data-table/columns/employees-columns";
import { InviteEmployeeDialog } from "@/components/dashboard/invite-employee-dialog";
import { fetchEmployees, cancelInvitation, setEmployeeStatus } from "@/lib/api/employees";
import { ApiError } from "@/lib/api/client";

export default function EmployeesPage() {
  const queryClient = useQueryClient();

  const { data: rows, isPending, isError, error, refetch } = useQuery({
    queryKey: ["employees"],
    queryFn: fetchEmployees,
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "suspended" }) =>
      setEmployeeStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success("Employee status updated");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not update status"),
  });

  const cancelInviteMutation = useMutation({
    mutationFn: cancelInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success("Invitation cancelled");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not cancel invitation"),
  });

  const columns = useMemo(
    () =>
      buildEmployeesColumns({
        onToggleStatus: (id) => {
          const row = rows?.find((r) => r.id === id);
          if (!row) return;
          toggleStatusMutation.mutate({ id, status: row.status === "active" ? "suspended" : "active" });
        },
        onCancelInvite: (id) => cancelInviteMutation.mutate(id),
      }),
    [rows, toggleStatusMutation, cancelInviteMutation]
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
          {isPending ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
              <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
              <p className="text-sm font-medium text-foreground">Couldn&apos;t load your team</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {error instanceof ApiError ? error.message : "Something went wrong. Please try again."}
              </p>
              <button
                onClick={() => refetch()}
                className="text-sm font-medium text-foreground underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : rows && rows.length === 0 ? (
            <EmptyState
              icon={UserPlus}
              title="No team members yet"
              description="Invite your employees to help manage your business."
            />
          ) : (
            <DataTable
              columns={columns}
              data={rows ?? []}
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
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
