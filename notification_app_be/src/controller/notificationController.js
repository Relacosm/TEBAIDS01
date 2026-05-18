/**
 * notificationController.js
 * Handles HTTP request/response for notification endpoints.
 */

const { fetchNotifications, getPriorityInbox } = require("../service/notificationService");
const { getLogger } = require("../middleware/logger");

const log = getLogger("controller");

/**
 * GET /api/notifications
 * Query params: limit, page, notification_type, is_read
 */
async function getNotifications(req, res) {
  try {
    const { limit = 20, page = 1, notification_type } = req.query;
    await log.info(`GET /api/notifications — limit=${limit}, page=${page}, type=${notification_type || "all"}`);

    const data = await fetchNotifications({
      limit: parseInt(limit),
      page: parseInt(page),
      notification_type,
    });

    res.json({ success: true, ...data });
  } catch (err) {
    await log.error(`GET /api/notifications failed: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
}

/**
 * PATCH /api/notifications/:id/read
 * Marks a notification as read (client-side state; proxied if upstream supports it).
 */
async function markAsRead(req, res) {
  try {
    const { id } = req.params;
    await log.info(`PATCH /api/notifications/${id}/read`);
    // Upstream API does not expose a PATCH endpoint, so we acknowledge client-side.
    res.json({ success: true, message: `Notification ${id} marked as read.` });
  } catch (err) {
    await log.error(`PATCH /api/notifications/:id/read failed: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
}

/**
 * GET /api/notifications/priority
 * Returns the Priority Inbox — sorted by Placement > Result > Event > recency.
 * Query params: limit, page, notification_type
 */
async function getPriorityNotifications(req, res) {
  try {
    const { limit = 20, page = 1, notification_type } = req.query;
    await log.info(`GET /api/notifications/priority — limit=${limit}, page=${page}`);

    const data = await getPriorityInbox({
      limit: parseInt(limit),
      page: parseInt(page),
      notification_type,
    });

    res.json({ success: true, ...data });
  } catch (err) {
    await log.error(`GET /api/notifications/priority failed: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
}

async function postLog(req, res) {
  try {
    const { level, package: pkg, message } = req.body;
    // We can use the existing getLogger to forward this correctly
    const frontendLog = getLogger(pkg || "frontend");
    if (level === "error") await frontendLog.error(message);
    else if (level === "warn") await frontendLog.warn(message);
    else await frontendLog.info(message);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { getNotifications, markAsRead, getPriorityNotifications, postLog };
