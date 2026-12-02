"use client";

import Link from "next/link";
import { AlertCircle, Send } from "lucide-react";
import { REINFORCE_GAME_MODES } from "../constants";

interface ReinforceCampaignPanelProps {
  mode: "classroom" | "global";
  backHref: string;
  selectedGame: string;
  onSelectGame: (gameId: string) => void;
  targetAudience: "all" | "struggling";
  onSelectAudience: (target: "all" | "struggling") => void;
  allAudienceLabel: string;
  strugglingLabel: string;
  targetDuration: string;
  onSelectDuration: (duration: string) => void;
  customMessage: string;
  onChangeMessage: (message: string) => void;
  selectedCount: number;
  isSubmitting: boolean;
  error: string | null;
  onLaunch: () => void;
}

/** Sticky configuration panel for selecting minigame, audience, and launching bulk SM-2 reinforcement. */
export function ReinforceCampaignPanel({
  mode,
  backHref,
  selectedGame,
  onSelectGame,
  targetAudience,
  onSelectAudience,
  allAudienceLabel,
  strugglingLabel,
  targetDuration,
  onSelectDuration,
  customMessage,
  onChangeMessage,
  selectedCount,
  isSubmitting,
  error,
  onLaunch,
}: ReinforceCampaignPanelProps) {
  const accentBorder = mode === "global" ? "border-purple-500/30" : "border-amber-500/30";

  return (
    <div className={`lg:col-span-5 lg:sticky lg:top-6 p-5 rounded-2xl bg-card border ${accentBorder} space-y-5`}>
      <div className="space-y-2">
        <label className="text-xs font-bold text-white block">
          Modo de Juego de Práctica
        </label>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {REINFORCE_GAME_MODES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGame(g.id)}
              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all text-[11px] ${
                selectedGame === g.id
                  ? "bg-emerald-brand/10 border-emerald-brand text-white font-bold"
                  : "bg-canvas border-border-default text-slate-400 hover:text-white"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-white block">
          Audiencia del Refuerzo
        </label>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => onSelectAudience("struggling")}
            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all text-[11px] ${
              targetAudience === "struggling"
                ? "bg-amber-500/15 border-amber-400 text-white font-bold"
                : "bg-canvas border-border-default text-slate-400 hover:text-white"
            }`}
          >
            {strugglingLabel}
          </button>
          <button
            type="button"
            onClick={() => onSelectAudience("all")}
            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all text-[11px] ${
              targetAudience === "all"
                ? "bg-amber-500/15 border-amber-400 text-white font-bold"
                : "bg-canvas border-border-default text-slate-400 hover:text-white"
            }`}
          >
            {allAudienceLabel}
          </button>
        </div>
        <p className="text-[11px] text-slate-muted">
          {targetAudience === "all"
            ? "Se programará en el repaso diario de todos los alumnos incluidos en el filtro actual."
            : "Se enviará únicamente a quienes fallaron estos términos o tienen menos de 75% de precisión."}
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-white block">
          Tiempo Límite de la Práctica
        </label>
        <select
          value={targetDuration}
          onChange={(e) => onSelectDuration(e.target.value)}
          className="w-full px-3 py-2 bg-canvas border border-border-default rounded-xl text-xs text-white outline-none focus:border-emerald-brand"
        >
          <option value="3">3 Minutos (Rápido)</option>
          <option value="5">5 Minutos (Recomendado)</option>
          <option value="10">10 Minutos (Intensivo)</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-white block">
          Mensaje para los Alumnos (opcional)
        </label>
        <textarea
          rows={2}
          value={customMessage}
          onChange={(e) => onChangeMessage(e.target.value)}
          placeholder={`Se programaron ${selectedCount} término(s) críticos para repasar hoy.`}
          className="w-full px-3 py-2 bg-canvas border border-border-default rounded-xl text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-brand resize-none"
        />
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-2 border-t border-border-default space-y-2">
        <button
          type="button"
          disabled={isSubmitting || selectedCount === 0}
          onClick={onLaunch}
          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-canvas font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>
            {isSubmitting
              ? "Programando refuerzo..."
              : `Lanzar Desafío (${selectedCount} término${selectedCount === 1 ? "" : "s"})`}
          </span>
        </button>
        <Link
          href={backHref}
          className="w-full py-2 rounded-xl bg-canvas border border-border-default text-slate-300 hover:text-white font-semibold text-xs flex items-center justify-center transition-colors"
        >
          Cancelar
        </Link>
      </div>
    </div>
  );
}
