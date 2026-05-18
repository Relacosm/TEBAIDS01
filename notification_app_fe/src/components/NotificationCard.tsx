"use client";

import {
  Card, CardContent, CardActionArea, Typography, Chip, Box, Stack,
} from "@mui/material";
import {
  Event as EventIcon,
  EmojiEvents as PlacementIcon,
  Assessment as ResultIcon,
  FiberManualRecord as DotIcon,
} from "@mui/icons-material";
import { Notification } from "@/types/notification";

const TYPE_CONFIG = {
  Placement: { color: "success" as const, icon: <PlacementIcon fontSize="small" /> },
  Result:    { color: "warning" as const, icon: <ResultIcon fontSize="small" /> },
  Event:     { color: "info"    as const, icon: <EventIcon fontSize="small" /> },
};

interface Props {
  notification: Notification;
  isRead: boolean;
  onRead: (id: string) => void;
}

export default function NotificationCard({ notification, isRead, onRead }: Props) {
  const { id, title, message, notification_type, created_at } = notification;
  const config = TYPE_CONFIG[notification_type] ?? TYPE_CONFIG.Event;
  const formattedDate = new Date(created_at).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2,
        backgroundColor: isRead ? "#f5f5f5" : "#ffffff",
        border: "1px solid #000000",
        transition: "none",
        "&:hover": { backgroundColor: isRead ? "#f5f5f5" : "#eeeeee" },
      }}
    >
      <CardActionArea onClick={() => !isRead && onRead(id)} disabled={isRead} sx={{ p: 1 }}>
        <CardContent sx={{ p: 2 }}>
          <Stack sx={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
            <Stack sx={{ flexDirection: "row", gap: 1, alignItems: "center" }}>
              {!isRead && (
                <DotIcon sx={{ fontSize: 12, color: "#000000" }} />
              )}
              <Typography
                variant="subtitle1"
                fontWeight={isRead ? 400 : 700}
                color="#000000"
              >
                {title}
              </Typography>
            </Stack>
            <Chip
              label={notification_type}
              size="small"
              variant={isRead ? "outlined" : "filled"}
              sx={{ 
                borderRadius: 0, 
                border: "1px solid #000", 
                backgroundColor: isRead ? "transparent" : "#000",
                color: isRead ? "#000" : "#fff",
                fontWeight: "bold",
                fontFamily: "'Courier New', Courier, monospace"
              }}
            />
          </Stack>
          <Typography variant="body2" color="#000000" mb={3}>
            {message}
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="caption" color="#555555">
              {formattedDate}
            </Typography>
            {isRead && (
              <Typography variant="caption" color="#000000" fontWeight="bold">
                READ
              </Typography>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
