"use client";

import { Info } from "lucide-react";

interface InfoTooltipProps {
  title: string;
  description: string;
}

/** Tooltip informativo ligero accesible al pasar el mouse o enfocar. */
export function InfoTooltip({ title, description }: InfoTooltipProps) {
  return (
    <span className="relative inline-flex items-center group">
      <button
        type="button"
        aria-label={title}
        className="w-5 h-5 rounded-full bg-card border border-border-default text-slate-400 hover:text-emerald-brand hover:border-emerald-brand/50 flex items-center justify-center transition-colors cursor-help focus:outline-none focus:border-emerald-brand"
      >
        <Info size={12} />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-full mt-2 z-30 w-72 p-3 rounded-xl bg-canvas border border-border-default shadow-2xl text-[11px] leading-relaxed text-slate-300 font-sans normal-case tracking-normal"
      >
        <strong className="block text-white font-semibold mb-1">{title}</strong>
        {description}
      </span>
    </span>
  );
}
