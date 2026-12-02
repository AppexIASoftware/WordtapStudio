"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

interface CollapseToggleButtonProps {
  collapsed: boolean;
  onToggle: () => void;
  labelCollapsed?: string;
  labelExpanded?: string;
}

/** Compact header button to collapse/expand diagnostics cards and save vertical viewport space. */
export function CollapseToggleButton({
  collapsed,
  onToggle,
  labelCollapsed = "Expandir",
  labelExpanded = "Comprimir",
}: CollapseToggleButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className="px-2.5 py-1.5 rounded-xl bg-canvas border border-border-default text-slate-300 hover:text-white hover:border-slate-500 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
    >
      {collapsed ? (
        <>
          <ChevronDown className="w-3.5 h-3.5" />
          <span>{labelCollapsed}</span>
        </>
      ) : (
        <>
          <ChevronUp className="w-3.5 h-3.5" />
          <span>{labelExpanded}</span>
        </>
      )}
    </button>
  );
}
