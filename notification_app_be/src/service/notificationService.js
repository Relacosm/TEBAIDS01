/**
 * notificationService.js
 * Fetches notifications from the evaluation service and applies
 * in-memory caching + priority inbox logic.
 */

require("dotenv").config();
const axios = require("axios");
const { getAuthToken } = require("../auth/tokenManager");
const { getLogger } = require("../middleware/logger");

const log = getLogger("service");
const BASE_URL = process.env.EVAL_BASE_URL;

// ─── Simple in-memory cache ───────────────────────────────────────────────────
const CACHE_TTL_MS = 30 * 1000; // 30 seconds
let cache = { data: null, ts: 0, params: "" };

/**
 * Fetches notifications from the external API with pagination & filtering.
 * Results are cached for CACHE_TTL_MS to reduce upstream load.
 */
async function fetchNotifications({ limit = 10, page = 1, notification_type } = {}) {
  const cacheKey = JSON.stringify({ limit, page, notification_type });
  const now = Date.now();
  if (cache.data && cache.params === cacheKey && now - cache.ts < CACHE_TTL_MS) {
    await log.info(`Cache HIT for params: ${cacheKey}`);
    return cache.data;
  }

  await log.info(`Fetching notifications from upstream. Params: ${cacheKey}`);
  const token = await getAuthToken();

  const reqLimit = Math.min(limit, 10);
  const totalReqs = Math.ceil(limit / reqLimit);
  
  const promises = [];
  for (let i = 0; i < totalReqs; i++) {
    const params = { limit: reqLimit, page: ((page - 1) * totalReqs) + i + 1 };
    if (notification_type && notification_type !== "all") {
      params.notification_type = notification_type;
    }

    promises.push(
      axios.get(`${BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
        params,
      }).then(res => {
        const items = res.data.notifications || res.data || [];
        return items.map(item => ({
          id: item.ID || item.id,
          notification_type: item.Type || item.notification_type,
          message: item.Message || item.message,
          created_at: item.Timestamp || item.created_at,
          title: item.Type ? `${item.Type} Notification` : "Notification",
          is_read: false
        }));
      })
    );
  }

  const results = await Promise.all(promises);
  const allResults = results.flat();

  const finalData = {
    total: allResults.length, // approximation
    notifications: allResults.slice(0, limit),
  };

  cache = { data: finalData, ts: now, params: cacheKey };
  return finalData;
}

// ─── Priority Inbox Logic ─────────────────────────────────────────────────────

const PRIORITY_MAP = { Placement: 3, Result: 2, Event: 1 };

/**
 * Sorts an array of notifications into a Priority Inbox:
 *   1. Unread before read.
 *   2. Within same read-status: Placement > Result > Event.
 *   3. Within same type: newest first (created_at desc).
 *
 * Handles 100+ notifications efficiently with a single .sort() call — O(n log n).
 *
 * @param {Array} notifications
 * @returns {Array} sorted notifications
 */
function buildPriorityInbox(notifications) {
  if (!Array.isArray(notifications)) return [];

  return [...notifications].sort((a, b) => {
    // 1. Unread always before read
    const aRead = a.is_read ? 1 : 0;
    const bRead = b.is_read ? 1 : 0;
    if (aRead !== bRead) return aRead - bRead;

    // 2. Higher priority type first
    const aPri = PRIORITY_MAP[a.notification_type] ?? 0;
    const bPri = PRIORITY_MAP[b.notification_type] ?? 0;
    if (aPri !== bPri) return bPri - aPri;

    // 3. Within same type: most recent first
    return new Date(b.created_at) - new Date(a.created_at);
  });
}

/**
 * Returns the top-n priority notifications with optional type filter.
 */
async function getPriorityInbox({ limit = 20, page = 1, notification_type } = {}) {
  const raw = await fetchNotifications({ limit: 100, page: 1, notification_type });
  const notifications = raw.notifications || raw.data || raw;
  const sorted = buildPriorityInbox(notifications);

  const start = (page - 1) * limit;
  return {
    total: sorted.length,
    page,
    limit,
    notifications: sorted.slice(start, start + limit),
  };
}

module.exports = { fetchNotifications, buildPriorityInbox, getPriorityInbox };
