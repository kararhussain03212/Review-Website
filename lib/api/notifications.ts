import { Bell } from "lucide-react";
import { apiFetch } from "./client";
import type { NotificationItem } from "@/lib/dashboard/types";

interface BackendNotification {
  _id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

function toNotification(doc: BackendNotification): NotificationItem {
  return {
    id: doc._id,
    title: doc.title,
    description: doc.description,
    timestamp: doc.timestamp,
    read: doc.read,
    icon: Bell,
  };
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  const docs = await apiFetch<BackendNotification[]>("/api/notifications");
  return docs.map(toNotification);
}

export async function fetchUnreadCount(): Promise<number> {
  const { count } = await apiFetch<{ count: number }>("/api/notifications/unread-count");
  return count;
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiFetch("/api/notifications/read-all", { method: "PATCH" });
}
