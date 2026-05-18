export interface Notification {
  id: string;
  title: string;
  message: string;
  notification_type: "Event" | "Result" | "Placement";
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  notifications: Notification[];
}

export type NotificationType = "Event" | "Result" | "Placement" | "all";
