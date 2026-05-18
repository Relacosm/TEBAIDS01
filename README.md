# Campus Notification System

A full-stack application built for managing and viewing campus notifications with priority sorting.

## Architecture & Structure

This repository contains the following components:

- **`logging_middleware/`**: A custom, reusable Node.js logging middleware that posts strictly structured logs to the remote evaluation service.
- **`notification_app_be/`**: The Express.js backend application that handles API routing, caching, and the Priority Inbox sorting algorithm.
- **`notification_app_fe/`**: The Next.js (App Router) + Material UI frontend application providing an intuitive interface for viewing notifications.
- **`notification_system_design.md`**: Detailed system design documentation covering API contracts, database schema, query optimization, high-load caching strategies, and asynchronous notification architecture.

## Getting Started

### 1. Setup Logging Middleware
The middleware is imported by the backend. If you wish to test it in isolation:
```bash
cd logging_middleware
node test.js
```

### 2. Setup Backend
```bash
cd notification_app_be
npm install
npm run dev
```
The backend will run on `http://localhost:5000`.

### 3. Setup Frontend
```bash
cd notification_app_fe
npm install
npm run dev
```
The frontend will run on `http://localhost:3000`.

## Features

- **Priority Inbox**: An optimized `O(n log n)` sorting algorithm sorts notifications dynamically (Placement > Result > Event + recency).
- **Read/Unread Tracking**: Frontend integration gracefully handles visual distinction for read/unread state.
- **Caching**: The backend implements an in-memory TTL caching mechanism to significantly reduce external API load during heavy polling.
- **Custom Logger**: Fully integrated custom logging pipeline sending application logs securely over the network.
