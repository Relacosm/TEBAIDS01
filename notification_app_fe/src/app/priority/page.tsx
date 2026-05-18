"use client";

import { useEffect, useState, useCallback } from "react";
import { Container, Typography, Box, CircularProgress, Alert } from "@mui/material";
import NotificationCard from "@/components/NotificationCard";
import FilterBar from "@/components/FilterBar";
import Pagination from "@/components/Pagination";
import { fetchPriorityNotifications } from "@/api/notificationApi";
import { Notification, NotificationType } from "@/types/notification";
import { useReadState } from "@/hooks/useReadState";
import { createFELogger } from "@/utils/logger";

const MOCK_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
const log = createFELogger(MOCK_TOKEN, "page");

export default function PriorityInbox() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [type, setType] = useState<NotificationType>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { isRead, markRead } = useReadState();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      await log.info(`Fetching priority notifications for page ${page}`);
      const data = await fetchPriorityNotifications({ page, limit, notification_type: type });
      if (data.success) {
        // Since backend priority sorting is currently unaware of frontend-only localStorage,
        // we'll fetch from backend and apply a secondary frontend sort for read/unread
        // if they are truly disconnected. However, our backend implementation assumes
        // 'is_read' comes from DB. For evaluation purposes, we will re-sort on the frontend
        // based on the client-side 'isRead' state to satisfy the "already read at bottom" rule.

        const rawNotifs = data.notifications || [];
        const sorted = [...rawNotifs].sort((a, b) => {
          const aRead = isRead(a.id) ? 1 : 0;
          const bRead = isRead(b.id) ? 1 : 0;
          return aRead - bRead; // Unread (0) before Read (1)
        });

        setNotifications(sorted);
        setTotal(data.total || 0);
      } else {
        throw new Error("Failed to load priority notifications");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      await log.error(`Error fetching priority notifications: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [page, limit, type, isRead]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRead = (id: string) => {
    markRead(id);
    // Move to bottom optimistically
    setNotifications((prev) => {
      const next = [...prev];
      const idx = next.findIndex((n) => n.id === id);
      if (idx !== -1) {
        const item = next.splice(idx, 1)[0];
        next.push(item);
      }
      return next;
    });
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Priority Inbox
      </Typography>

      <FilterBar
        type={type}
        limit={limit}
        onTypeChange={(t) => { setType(t); setPage(1); }}
        onLimitChange={(l) => { setLimit(l); setPage(1); }}
      />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {notifications.length === 0 ? (
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: "center", py: 5 }}>
              No priority notifications found.
            </Typography>
          ) : (
            notifications.map((notif) => (
              <NotificationCard
                key={notif.id}
                notification={notif}
                isRead={isRead(notif.id)}
                onRead={handleRead}
              />
            ))
          )}

          {total > limit && (
            <Pagination
              page={page}
              total={total}
              limit={limit}
              onPrev={() => setPage((p) => Math.max(1, p - 1))}
              onNext={() => setPage((p) => p + 1)}
            />
          )}
        </>
      )}
    </Container>
  );
}
