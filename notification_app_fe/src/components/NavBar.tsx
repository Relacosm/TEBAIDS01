"use client";

import {
  AppBar, Toolbar, Typography, Button, Box, Badge, IconButton,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavBar() {
  const pathname = usePathname();

  return (
    <AppBar position="sticky" elevation={2} sx={{ backgroundColor: "primary.main" }}>
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton color="inherit" size="small">
            <NotificationsIcon />
          </IconButton>
          <Typography variant="h6" fontWeight={700} letterSpacing={0.5}>
            Campus Notifications
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            id="nav-all"
            component={Link}
            href="/"
            color="inherit"
            startIcon={<NotificationsIcon />}
            variant={pathname === "/" ? "outlined" : "text"}
            sx={{ borderColor: "rgba(255,255,255,0.6)" }}
          >
            All
          </Button>
          <Button
            id="nav-priority"
            component={Link}
            href="/priority"
            color="inherit"
            startIcon={<StarIcon />}
            variant={pathname === "/priority" ? "outlined" : "text"}
            sx={{ borderColor: "rgba(255,255,255,0.6)" }}
          >
            Priority
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
