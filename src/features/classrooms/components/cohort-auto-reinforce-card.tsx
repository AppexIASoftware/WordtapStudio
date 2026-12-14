"use client";

import { Bot } from "lucide-react";
import { REINFORCE_GAME_MODES } from "@/features/reinforcement/constants";

interface CohortAutoReinforceCardProps {
  enabled: boolean;
  minFail: number;
  cooldownHours: number;
  gameKey: string;
  lastRunAt?: string | null;
  isEditing: boolean;
  onChangeEnabled: (enabled: boolean) => void;
  onChangeMinFail: (minFail: number) => void;
  onChangeCooldown: (hours: number) => void;
  onChangeGameKey: (gameKey: string) => void;
}

/** Card 4 on Classroom General Settings: optional automated SM-2 reinforcement for struggling students. */
export function CohortAutoReinforceCard({
  enabled,
  minFail,
  cooldownHours,
  gameKey,
  lastRunAt,
  isEditing,
  onChangeEnabled,
  onChangeMinFail,
  onChangeCooldown,
  onChangeGameKey,
}: CohortAutoReinforceCardProps) {
  return (
    <div className="p-6 rounded-2xl bg-card border border-border-default space-y-4 shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border-default pb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center font-mono text-[11px] font-bold">
            4
          </span>
          <Bot className="w-4 h-4 text-purple-400" />
          <span>Automatización de Refuerzo SM-2</span>
        </h3>

        <button
          type="button"
          disabled={!isEditing}
          onClick={() => onChangeEnabled(!enabled)}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
            enabled
              ? "bg-emerald-brand/15 text-emerald-brand border-emerald-brand/40"
              : "bg-canvas text-slate-muted border-border-default"
          } ${isEditing ? "cursor-pointer" : "opacity-60 cursor-default"}`}
        >
          {enabled ? "Activa en esta aula" : "Desactivada"}
        </button>
      </div>

      <p className="text-[11px] text-slate-muted">
        Cuando está activa, la plataforma revisa periódicamente los términos críticos de esta aula y
        programa refuerzos automáticos solo para alumnos con fallos o menos de 75% de precisión.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
          <span className="text-[11px] text-slate-muted block">
            Umbral de fallo (20% – 80%)
          </span>
          <input
            type="number"
            min={20}
            max={80}
            step={5}
            disabled={!isEditing || !enabled}
            value={minFail}
            onChange={(e) => onChangeMinFail(Math.min(80, Math.max(20, Number(e.target.value) || 40)))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-50"
          />
        </label>

        <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
          <span className="text-[11px] text-slate-muted block">Frecuencia mínima</span>
          <select
            disabled={!isEditing || !enabled}
            value={cooldownHours}
            onChange={(e) => onChangeCooldown(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white disabled:opacity-50"
          >
            <option value={24}>Cada 24 horas</option>
            <option value={48}>Cada 48 horas</option>
            <option value={72}>Cada 72 horas</option>
            <option value={168}>Cada 7 días</option>
          </select>
        </label>

        <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
          <span className="text-[11px] text-slate-muted block">Modo recomendado</span>
          <select
            disabled={!isEditing || !enabled}
            value={gameKey}
            onChange={(e) => onChangeGameKey(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white disabled:opacity-50"
          >
            {REINFORCE_GAME_MODES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {lastRunAt && (
        <p className="text-[11px] font-mono text-slate-500">
          Último envío automático: {new Date(lastRunAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}
