/**
 * notificationRoutes.js
 * REST routes for the notification system.
 *
 * GET  /api/notifications           — fetch all notifications (paginated, filtered)
 * GET  /api/notifications/priority  — priority inbox (sorted)
 * PATCH /api/notifications/:id/read — mark as read
 */

const express = require("express");
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  getPriorityNotifications,
} = require("../controller/notificationController");

router.get("/", getNotifications);
router.get("/priority", getPriorityNotifications);
router.patch("/:id/read", markAsRead);

module.exports = router;
