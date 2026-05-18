# Notification System Design

## Stage 1: API Design Contracts

### `GET /notifications`

Fetches a paginated, optionally-filtered list of notifications.

**Request**
```
GET /api/notifications?page=1&limit=20&notification_type=Placement
Authorization: Bearer <token>
```

**Query Parameters**

| Parameter           | Type    | Required | Description                                |
|---------------------|---------|----------|--------------------------------------------|
| `page`              | integer | No       | Page number (default: 1)                   |
| `limit`             | integer | No       | Items per page (default: 20, max: 100)     |
| `notification_type` | string  | No       | Filter by type: `Event`, `Result`, `Placement` |
| `is_read`           | boolean | No       | Filter by read status                      |

**Response — 200 OK**
```json
{
  "success": true,
  "total": 150,
  "page": 1,
  "limit": 20,
  "notifications": [
    {
      "id": "uuid",
      "title": "Placement Drive — TCS",
      "message": "TCS is visiting campus on 25th May 2026.",
      "notification_type": "Placement",
      "is_read": false,
      "created_at": "2026-05-18T08:00:00Z"
    }
  ]
}
```

**Error Responses**

| Status | Reason                          |
|--------|---------------------------------|
| 400    | Invalid query parameters        |
| 401    | Missing or invalid Bearer token |
| 500    | Internal server error           |

---

### `PATCH /notifications/:id/read`

Marks a specific notification as read for the authenticated student.

**Request**
```
PATCH /api/notifications/uuid-123/read
Authorization: Bearer <token>
```

**Response — 200 OK**
```json
{
  "success": true,
  "message": "Notification uuid-123 marked as read."
}
```

**Error Responses**

| Status | Reason                        |
|--------|-------------------------------|
| 404    | Notification not found        |
| 401    | Unauthorised                  |
| 500    | Internal server error         |

---

## Stage 2: Database Schema & Query

### Choice: PostgreSQL (SQL)

**Why SQL over NoSQL?**

| Factor                  | SQL (PostgreSQL)                                    | NoSQL (MongoDB)                            |
|-------------------------|-----------------------------------------------------|--------------------------------------------|
| Data structure          | Structured, relational — notifications map to users | Flexible schema, better for unstructured   |
| Read/Write balance      | Excellent with indexing for our read-heavy workload | Good, but JOIN equivalents are slower      |
| Transactions            | ACID — safe for marking read/unread atomically      | Eventually consistent by default           |
| Querying                | Rich SQL with CTEs, window functions, indexes       | Aggregation pipeline is more complex       |
| Scaling reads           | Read replicas + connection pooling (PgBouncer)      | Horizontal sharding native                 |

**Verdict**: SQL is the right choice here. The schema is well-defined, read patterns are predictable, and atomic PATCH operations (mark as read) benefit from ACID guarantees.

---

### Schema Script

```sql
-- Students table
CREATE TABLE students (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(150)  NOT NULL UNIQUE,
    roll_no     VARCHAR(50)   NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title               VARCHAR(200)  NOT NULL,
    message             TEXT          NOT NULL,
    notification_type   VARCHAR(20)   NOT NULL CHECK (notification_type IN ('Event', 'Result', 'Placement')),
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Junction table — tracks per-student read status
CREATE TABLE student_notifications (
    student_id          UUID        NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    notification_id     UUID        NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    is_read             BOOLEAN     NOT NULL DEFAULT FALSE,
    read_at             TIMESTAMPTZ,
    PRIMARY KEY (student_id, notification_id)
);

-- Indexes (see Stage 3 for rationale)
CREATE INDEX idx_notifications_type_created
    ON notifications(notification_type, created_at DESC);

CREATE INDEX idx_sn_student_read
    ON student_notifications(student_id, is_read);
```

---

### Sample Query — Unread Notifications for a Student

```sql
SELECT
    n.id,
    n.title,
    n.message,
    n.notification_type,
    n.created_at,
    sn.is_read
FROM notifications n
JOIN student_notifications sn
    ON sn.notification_id = n.id
WHERE sn.student_id   = $1       -- bind: student UUID
  AND sn.is_read      = FALSE
ORDER BY n.created_at DESC
LIMIT 20
OFFSET 0;
```

---

## Stage 3: SQL Query Optimization

### Naive Query Problem

A typical naive query performs a **full table scan** on `student_notifications` (100k+ rows), then joins and filters — resulting in ~5 second response times.

```sql
-- SLOW — no indexes, scans entire table
SELECT * FROM notifications n
JOIN student_notifications sn ON sn.notification_id = n.id
WHERE sn.student_id = 'abc' AND sn.is_read = false;
```

### Bottlenecks

1. No index on `student_notifications(student_id, is_read)` → full scan.
2. `SELECT *` fetches unnecessary columns, inflating network transfer.
3. No LIMIT — returns all rows even if UI only shows 20.
4. JOIN evaluated after full scan instead of being pushed down.

### Optimized Query with CTE

```sql
-- FAST — uses composite index + CTE for readability and planner hints
WITH unread AS (
    SELECT notification_id
    FROM   student_notifications
    WHERE  student_id = $1       -- uses idx_sn_student_read
      AND  is_read    = FALSE
)
SELECT
    n.id,
    n.title,
    n.message,
    n.notification_type,
    n.created_at
FROM notifications n
JOIN unread u ON u.notification_id = n.id
ORDER BY n.created_at DESC
LIMIT  $2
OFFSET $3;
```

### Role of Composite Indexes

A composite index `(student_id, is_read)` on `student_notifications`:

- The **leading column** `student_id` narrows the search to a single student's rows instantly.
- The **trailing column** `is_read` further filters within that small set without a table scan.
- The B-tree index can satisfy the entire WHERE clause from the index alone (index-only scan), avoiding a heap fetch.
- **Order matters**: `(student_id, is_read)` is far more selective than `(is_read, student_id)` because student_id has high cardinality.

---

## Stage 4: High Load & Caching Strategies

### Caching Architecture — Redis

```
Student Browser → Next.js Frontend → Express Backend → Redis Cache → PostgreSQL
                                                              ↑
                                                         Cache Miss Only
```

### Cache Strategy

| Strategy       | Use Case                                                          |
|----------------|-------------------------------------------------------------------|
| **Read-Through** | On cache miss, backend fetches from DB, populates Redis, returns |
| **TTL (30s)**   | Notification list cached for 30 seconds — acceptable staleness   |
| **Write-Through** | On PATCH `/read`, invalidate that student's cache key immediately |

**Redis Key Design:**
```
notifications:{student_id}:page:{page}:limit:{limit}:type:{type}
```

### Cache Stampede Prevention

When cache expires simultaneously for 10k students (thundering herd):

1. **Probabilistic Early Expiry** (`PER`): Randomly refresh cache slightly before TTL expires, so not all requests hit DB at once.
2. **Mutex Lock (SETNX)**: First request acquires a Redis lock and rehydrates cache. Subsequent requests wait or serve stale data.
3. **Staggered TTL**: Add a small random jitter to TTL (e.g. 30s ± 5s) so keys expire at different times.

---

## Stage 5: Asynchronous Notification Architecture

### Problem

Synchronous `notify_all(50k students)` in a single loop: request times out, memory spikes, single failure kills entire batch.

### Redesigned Architecture

```
Admin triggers notification
         ↓
[Producer Service] → [Message Queue: BullMQ / RabbitMQ]
                              ↓
              [Consumer Workers: N parallel workers]
              ├── Worker 1: students 1–5000   → Email Provider (SES/SendGrid)
              ├── Worker 2: students 5001–10000 → Push Provider (FCM)
              └── Worker N: ...
```

### Queue Design (BullMQ example)

```js
// Producer — enqueues one job per batch of 500 students
for (const batch of chunks(students, 500)) {
  await notificationQueue.add("send-batch", { batch, notificationId });
}

// Consumer — processes each batch independently
notificationQueue.process("send-batch", async (job) => {
  const { batch, notificationId } = job.data;
  for (const student of batch) {
    await sendEmail(student.email, notificationId);
  }
});
```

### Failure Recovery Strategy

| Failure Scenario                  | Recovery Mechanism                                                                         |
|-----------------------------------|-------------------------------------------------------------------------------------------|
| Email provider goes down mid-send | BullMQ auto-retries with exponential backoff (3 attempts, 2s → 4s → 8s)                  |
| Worker process crashes            | Job stays in queue with `WAITING` state; re-picked by next healthy worker on restart       |
| Entire provider outage            | Dead Letter Queue (DLQ) captures failed jobs; operator can replay when provider recovers  |
| Duplicate sends on retry          | Idempotency key per `(student_id, notification_id)` prevents double-delivery              |

---

## Stage 6: Priority Inbox Implementation

### Algorithm

**Priority Inbox Sort Rules:**
1. Unread notifications appear before read ones.
2. Within the same read-status: `Placement (3) > Result (2) > Event (1)`.
3. Within the same type: most recent (`created_at` DESC) first.

**Implementation** — `notification_app_be/src/service/notificationService.js`

```js
const PRIORITY_MAP = { Placement: 3, Result: 2, Event: 1 };

function buildPriorityInbox(notifications) {
  return [...notifications].sort((a, b) => {
    // Rule 1: unread before read
    const readDiff = (a.is_read ? 1 : 0) - (b.is_read ? 1 : 0);
    if (readDiff !== 0) return readDiff;

    // Rule 2: higher priority type first
    const priDiff = (PRIORITY_MAP[b.notification_type] ?? 0)
                  - (PRIORITY_MAP[a.notification_type] ?? 0);
    if (priDiff !== 0) return priDiff;

    // Rule 3: recency — newest first
    return new Date(b.created_at) - new Date(a.created_at);
  });
}
```

**Complexity:** `O(n log n)` — handles 100+ notifications in < 1ms. The spread operator `[...notifications]` ensures the original array is not mutated.

### Execution Screenshot

> Screenshot of priority inbox output will be added after running the backend server with live data from the evaluation API.

---

## Stage 7: Frontend Application

**Stack:** Next.js 14 (App Router) + Material UI v5  
**Port:** `http://localhost:3000`

### Pages

| Route            | Description                                                      |
|------------------|------------------------------------------------------------------|
| `/`              | All Notifications — paginated list with read/unread distinction  |
| `/priority`      | Priority Inbox — sorted view with top-n limit & type filter      |

### Features

- Pagination controls (next/prev page, limit selector)
- Filter by notification type (`Event`, `Result`, `Placement`)
- Visual distinction between read (muted) and unread (highlighted) notifications
- Mark as read on click (persisted in localStorage)
- Responsive layout — desktop sidebar + mobile stacked cards
- Error boundary + loading skeletons
- Custom logging middleware integrated for all API calls
