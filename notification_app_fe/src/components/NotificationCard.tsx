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
      elevation={isRead ? 0 : 3}
      sx={{
        mb: 1.5,
        borderLeft: isRead ? "4px solid #e0e0e0" : `4px solid`,
        borderLeftColor: isRead ? "#e0e0e0" : `${config.color}.main`,
        backgroundColor: isRead ? "grey.50" : "background.paper",
        transition: "all 0.2s ease",
        "&:hover": { elevation: 4, transform: "translateY(-1px)" },
      }}
    >
      <CardActionArea onClick={() => !isRead && onRead(id)} disabled={isRead}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={0.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              {!isRead && (
                <DotIcon sx={{ fontSize: 10, color: `${config.color}.main` }} />
              )}
              <Typography
                variant="subtitle1"
                fontWeight={isRead ? 400 : 700}
                color={isRead ? "text.secondary" : "text.primary"}
              >
                {title}
              </Typography>
            </Stack>
            <Chip
              icon={config.icon}
              label={notification_type}
              color={config.color}
              size="small"
              variant={isRead ? "outlined" : "filled"}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={1}>
            {message}
          </Typography>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="caption" color="text.disabled">
              {formattedDate}
            </Typography>
            {isRead && (
              <Typography variant="caption" color="text.disabled">
                Read
              </Typography>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
