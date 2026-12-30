import { useCallback, useEffect, useState } from 'react';
import type { VisibilityState } from '@tanstack/react-table';

/**
 * Column visibility state persisted per table id in localStorage.
 * `undefined` means visible; `false` means hidden.
 */
export function useColumnVisibility(tableId: string) {
  const storageKey = `vetyx-table-columns:${tableId}`;
  const [visibility, setVisibility] = useState<VisibilityState>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as VisibilityState) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(visibility));
    } catch {
      // Storage unavailable: keep the in-memory state only.
    }
  }, [storageKey, visibility]);

  const toggleColumn = useCallback((id: string) => {
    setVisibility((previous) => ({ ...previous, [id]: previous[id] === false }));
  }, []);

  return { visibility, setVisibility, toggleColumn };
}
