import { apiFetch } from "./client";
import type { ActivityItem } from "@/lib/dashboard/types";

interface BackendActivity {
  _id: string;
  type: ActivityItem["type"];
  title: string;
  description: string;
  timestamp: string;
}

export async function fetchActivity(): Promise<ActivityItem[]> {
  const docs = await apiFetch<BackendActivity[]>("/api/activity");
  return docs.map((d) => ({
    id: d._id,
    type: d.type,
    title: d.title,
    description: d.description,
    timestamp: d.timestamp,
  }));
}
