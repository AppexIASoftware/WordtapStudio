"use client";

import { useMemo, useState } from "react";
import { RestrictToElement } from "@dnd-kit/dom/modifiers";

// Keeps the dragged row inside its own list container.
export const RESTRICT_TO_SORTABLE_PARENT = RestrictToElement.configure({
  element: (operation) => operation.source?.element?.parentElement ?? null,
});

// Grouped drag state shared by the course and game ordering lists.
export function useGroupedOrderList<T extends { id: string }>(
  buildInitial: () => Record<string, T[]>
) {
  const [initialGroups] = useState<Record<string, T[]>>(buildInitial);
  const [groups, setGroups] = useState<Record<string, T[]>>(initialGroups);

  const isDirty = useMemo(
    () =>
      Object.keys(initialGroups).some((key) =>
        (groups[key] ?? []).some((item, index) => initialGroups[key][index]?.id !== item.id)
      ),
    [groups, initialGroups]
  );

  const moveItem = (groupKey: string, from: number, to: number) => {
    if (from === to) return;
    setGroups((prev) => {
      const list = [...(prev[groupKey] ?? [])];
      const [moved] = list.splice(from, 1);
      if (!moved) return prev;
      list.splice(to, 0, moved);
      return { ...prev, [groupKey]: list };
    });
  };

  const resetGroups = () => setGroups(initialGroups);

  return { initialGroups, groups, isDirty, moveItem, resetGroups };
}
