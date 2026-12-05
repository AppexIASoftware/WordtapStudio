"use client";

import { Info } from "lucide-react";

interface InfoTooltipProps {
  title: string;
  description: string;
  example?: string;
  align?: "left" | "right";
}

/** Tooltip informativo ligero accesible al pasar el mouse o enfocar. */
export function InfoTooltip({
  title,
  description,
  example,
  align = "left",
}: InfoTooltipProps) {
  const alignClass = align === "right" ? "right-0" : "left-0";

  return (
    <span className="relative inline-flex items-center group shrink-0">
      <button
        type="button"
        aria-label={title}
        className="w-5 h-5 rounded-full bg-card border border-border-default text-slate-400 hover:text-emerald-brand hover:border-emerald-brand/50 flex items-center justify-center transition-colors cursor-help focus:outline-none focus:border-emerald-brand"
      >
        <Info size={12} />
      </button>
      <span
        role="tooltip"
        className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute ${alignClass} top-full mt-2 z-30 w-72 p-3 rounded-xl bg-canvas border border-border-default shadow-2xl text-[11px] leading-relaxed text-slate-300 font-sans normal-case tracking-normal space-y-1.5`}
      >
        <strong className="block text-white font-semibold">{title}</strong>
        <span className="block">{description}</span>
        {example && (
          <span className="block pt-1 border-t border-border-default/70 text-[10px] text-emerald-brand/90 font-mono">
            Ej: {example}
          </span>
        )}
      </span>
    </span>
  );
}
