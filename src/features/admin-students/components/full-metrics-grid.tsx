"use client";

import {
  Bell,
  BookOpen,
  Flame,
  Gamepad2,
  Heart,
  Smartphone,
  Star,
  Trophy,
} from "lucide-react";
import type { ApiAdminStudentDetail } from "@/services/api";

interface FullMetricsGridProps {
  student: ApiAdminStudentDetail;
  showDeviceCounters: boolean;
}

export function FullMetricsGrid({
  student,
  showDeviceCounters,
}: FullMetricsGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div className="p-4 rounded-2xl bg-card border border-border-default">
        <div className="flex items-center gap-1.5 text-xs text-slate-muted">
          <Flame className="w-3.5 h-3.5 text-amber-brand" />
          <span>Racha / Máxima</span>
        </div>
        <p className="text-lg font-bold text-white mt-1">
          {student.current_streak_days} / {student.longest_streak_days} días
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-card border border-border-default">
        <div className="flex items-center gap-1.5 text-xs text-slate-muted">
          <Trophy className="w-3.5 h-3.5 text-purple-400" />
          <span>Puntos / Estrellas</span>
        </div>
        <p className="text-lg font-bold text-white mt-1 flex items-center gap-2">
          <span>{student.total_points.toLocaleString("es-ES")}</span>
          <span className="text-xs font-mono text-amber-400 inline-flex items-center gap-0.5">
            <Star className="w-3 h-3" /> {student.total_stars}
          </span>
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-card border border-border-default">
        <div className="flex items-center gap-1.5 text-xs text-slate-muted">
          <BookOpen className="w-3.5 h-3.5 text-emerald-brand" />
          <span>Lecciones / Juegos</span>
        </div>
        <p className="text-lg font-bold text-white mt-1 flex items-center gap-2">
          <span>{student.lessons_completed}</span>
          <span className="text-xs font-mono text-slate-muted inline-flex items-center gap-1">
            <Gamepad2 className="w-3 h-3" /> {student.games_completed}
          </span>
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-card border border-border-default">
        <div className="flex items-center gap-1.5 text-xs text-slate-muted">
          <Heart className="w-3.5 h-3.5 text-rose-400" />
          <span>
            {showDeviceCounters ? "Vidas / Push / Avisos" : "Vidas / Precisión"}
          </span>
        </div>
        <p className="text-sm font-bold text-white mt-1.5 flex items-center gap-3 font-mono">
          <span>{student.lives_remaining} vidas</span>
          {showDeviceCounters ? (
            <>
              <span className="inline-flex items-center gap-1 text-emerald-brand">
                <Smartphone className="w-3 h-3" /> {student.push_devices_count}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-muted">
                <Bell className="w-3 h-3" /> {student.notifications_sent_count}
              </span>
            </>
          ) : (
            <span className="text-emerald-brand">
              {Math.round(student.accuracy_percent)}% precisión
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
