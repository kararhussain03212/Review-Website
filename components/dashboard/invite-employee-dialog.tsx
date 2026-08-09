"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  inviteEmployeeSchema,
  type InviteEmployeeValues,
} from "@/lib/dashboard/employee-schema";
import { inviteEmployee } from "@/lib/api/employees";
import { ApiError } from "@/lib/api/client";

const PERMISSION_FIELDS = [
  { key: "reviews", label: "Reviews" },
  { key: "analytics", label: "Analytics" },
  { key: "qrCodes", label: "QR Codes" },
  { key: "businessProfile", label: "Business Profile" },
  { key: "billing", label: "Billing" },
] as const;

export function InviteEmployeeDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<InviteEmployeeValues>({
    resolver: zodResolver(inviteEmployeeSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "staff",
      permissions: { reviews: true, analytics: false, qrCodes: false, businessProfile: false, billing: false },
    },
  });

  const mutation = useMutation({
    mutationFn: inviteEmployee,
    onSuccess: (_data, values) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      setOpen(false);
      reset();
      toast.success("Invitation sent", {
        description: `${values.name} will receive an email to join your team.`,
      });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not send invitation"),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <UserPlus />
        Invite employee
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate className="contents">
          <DialogHeader>
            <DialogTitle>Invite an employee</DialogTitle>
            <DialogDescription>
              They&apos;ll receive an email invite to join your ReviewHub workspace.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="employee-name">Full name</Label>
              <Input id="employee-name" {...register("name")} aria-invalid={!!errors.name} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="employee-email">Email</Label>
              <Input id="employee-email" type="email" {...register("email")} aria-invalid={!!errors.email} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="employee-role">Role</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="employee-role" className="w-full">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Permissions</Label>
              <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
                {PERMISSION_FIELDS.map(({ key, label }) => (
                  <Controller
                    key={key}
                    control={control}
                    name={`permissions.${key}`}
                    render={({ field }) => (
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`permission-${key}`}
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                        <Label htmlFor={`permission-${key}`} className="text-sm font-normal">
                          {label}
                        </Label>
                      </div>
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" />}
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
