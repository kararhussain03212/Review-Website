import { apiFetch } from "./client";

export async function setAccountPassword(newPassword: string): Promise<void> {
  await apiFetch("/api/account/set-password", {
    method: "POST",
    body: JSON.stringify({ newPassword }),
  });
}
