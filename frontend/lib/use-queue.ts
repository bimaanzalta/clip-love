'use client';

import { useCallback, useEffect, useState } from 'react';
import type { HookSuggestion } from '@/types';

const STORAGE_KEY = 'cliplove_queue';

export interface QueuedHook {
  hook: HookSuggestion;
  projectTitle: string;
  projectUrl: string;
  queuedAt: string;
}

function readQueue(): QueuedHook[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as QueuedHook[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedHook[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useQueue() {
  const [queue, setQueue] = useState<QueuedHook[]>([]);

  useEffect(() => {
    setQueue(readQueue());
  }, []);

  const enqueue = useCallback((hook: HookSuggestion, projectTitle: string, projectUrl: string) => {
    setQueue((prev) => {
      if (prev.some((item) => item.hook.id === hook.id)) return prev;
      const next: QueuedHook[] = [
        ...prev,
        { hook, projectTitle, projectUrl, queuedAt: new Date().toISOString() },
      ];
      writeQueue(next);
      return next;
    });
  }, []);

  const enqueueAll = useCallback(
    (hooks: HookSuggestion[], projectTitle: string, projectUrl: string) => {
      setQueue((prev) => {
        const existingIds = new Set(prev.map((item) => item.hook.id));
        const newItems: QueuedHook[] = hooks
          .filter((h) => !existingIds.has(h.id))
          .map((h) => ({
            hook: h,
            projectTitle,
            projectUrl,
            queuedAt: new Date().toISOString(),
          }));
        const next = [...prev, ...newItems];
        writeQueue(next);
        return next;
      });
    },
    [],
  );

  const dequeue = useCallback((hookId: string) => {
    setQueue((prev) => {
      const next = prev.filter((item) => item.hook.id !== hookId);
      writeQueue(next);
      return next;
    });
  }, []);

  const clearQueue = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setQueue([]);
  }, []);

  const isQueued = useCallback(
    (hookId: string) => queue.some((item) => item.hook.id === hookId),
    [queue],
  );

  return { queue, enqueue, enqueueAll, dequeue, clearQueue, isQueued };
}
