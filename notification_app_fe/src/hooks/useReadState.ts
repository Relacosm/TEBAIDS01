/**
 * useReadState.ts — Custom hook to track read/unread state in localStorage.
 * This is the frontend implementation to distinguish viewed notifications
 * without a backend user account system.
 */

"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "campus_read_notifications";

export function useReadState() {
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setReadIds(new Set(JSON.parse(stored)));
    } catch {
      // ignore parse errors
    }
  }, []);

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, []);

  const isRead = useCallback(
    (id: string) => readIds.has(id),
    [readIds]
  );

  return { isRead, markRead };
}
