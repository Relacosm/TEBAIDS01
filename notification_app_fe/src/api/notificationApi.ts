/**
 * notificationApi.ts — API layer for the frontend.
 * Calls the local backend (port 5000), which proxies the evaluation service.
 */

import axios from "axios";
import { NotificationsResponse, NotificationType } from "@/types/notification";

const BE_BASE = "http://localhost:5000/api";

export interface FetchParams {
  page?: number;
  limit?: number;
  notification_type?: NotificationType;
}

export async function fetchNotifications(
  params: FetchParams = {}
): Promise<NotificationsResponse> {
  const query: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
  };
  if (params.notification_type && params.notification_type !== "all") {
    query.notification_type = params.notification_type;
  }

  const res = await axios.get<NotificationsResponse>(
    `${BE_BASE}/notifications`,
    { params: query }
  );
  return res.data;
}

export async function fetchPriorityNotifications(
  params: FetchParams = {}
): Promise<NotificationsResponse> {
  const query: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
  };
  if (params.notification_type && params.notification_type !== "all") {
    query.notification_type = params.notification_type;
  }

  const res = await axios.get<NotificationsResponse>(
    `${BE_BASE}/notifications/priority`,
    { params: query }
  );
  return res.data;
}

export async function markNotificationRead(id: string): Promise<void> {
  await axios.patch(`${BE_BASE}/notifications/${id}/read`);
}
