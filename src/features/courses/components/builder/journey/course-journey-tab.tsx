"use client";

import React, { useState, useMemo } from "react";
import { BookOpen, Gamepad2, Award, Sparkles, MapPin } from "lucide-react";
import { Course, Lesson } from "@/features/courses/types";
import { useCourseLessonGames } from "@/features/courses/hooks/use-course-lesson-games";
import { CourseJourneyNode, JOURNEY_NODE_TYPE } from "./journey-types";
import {
  generateCourseJourneyNodes,
  generateJourneySvgPath,
  JOURNEY_Y_GAP,
} from "./journey-generator";
import { JourneyPath } from "./journey-path";
import { JourneyNodeInspector } from "./journey-node-inspector";

interface CourseJourneyTabProps {
  course: Course;
  onSelectLesson: (lessonId: string) => void;
  onNavigateToCards: (lessonId: string) => void;
  onNavigateToGames: (lessonId: string) => void;
  onSpeak: (text: string) => void;
}

export function CourseJourneyTab({
  course,
  onSelectLesson,
  onNavigateToCards,
  onNavigateToGames,
  onSpeak,
}: CourseJourneyTabProps) {
  const { gamesByLesson } = useCourseLessonGames(course);

  const nodes = useMemo(
    () => generateCourseJourneyNodes(course, gamesByLesson),
    [course, gamesByLesson]
  );
  const svgPathD = useMemo(() => generateJourneySvgPath(nodes), [nodes]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activeNode = useMemo(() => {
    return nodes.find((n) => n.id === selectedNodeId) || nodes[0] || null;
  }, [nodes, selectedNodeId]);

  const activeLesson: Lesson | null = useMemo(() => {
    if (!activeNode) return null;
    return (course.lessons || []).find((l) => l.id === activeNode.lessonId) || null;
  }, [course.lessons, activeNode]);

  const totalLessons = course.lessons?.length || 0;
  const totalWords = (course.lessons || []).reduce(
    (acc, l) => acc + (l.items?.length || 0),
    0
  );
  // Total real de minijuegos calculados dinámicamente según la ruta
  const totalGames = useMemo(
    () => nodes.filter((n) => n.type === JOURNEY_NODE_TYPE.GAME).length,
    [nodes]
  );

  if (totalLessons === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-canvas">
        <div className="max-w-md w-full bg-card border border-border-default rounded-3xl p-8 space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-brand/10 border border-emerald-brand/30 flex items-center justify-center text-emerald-brand mx-auto">
            <MapPin className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-white">Ruta del Estudiante no disponible</h3>
          <p className="text-xs text-slate-muted">
            Este curso todavía no contiene lecciones estructuradas. Agrega tu primera lección en el panel lateral para visualizar la ruta pedagógica.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-5 space-y-4 overflow-y-auto">
      {/* Banner Superior de Resumen Didáctico */}
      <div className="p-4 rounded-2xl bg-card border border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold bg-emerald-brand/10 text-emerald-brand border border-emerald-brand/20 uppercase">
              Mapa de Ruta del Estudiante
            </span>
            <span className="text-[11px] font-mono text-slate-muted">
              Nivel {course.level}
            </span>
          </div>
          <h2 className="text-base font-bold text-white mt-1">{course.title}</h2>
          <p className="text-xs text-slate-muted">
            Secuencia interactiva tal como la experimentará el estudiante en la app móvil.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default flex items-center gap-1.5 text-slate-200">
            <BookOpen className="w-3.5 h-3.5 text-emerald-brand" />
            <span>{totalLessons} lecciones</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default flex items-center gap-1.5 text-slate-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{totalWords} tarjetas</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default flex items-center gap-1.5 text-slate-200">
            <Gamepad2 className="w-3.5 h-3.5 text-purple-400" />
            <span>{totalGames} {totalGames === 1 ? "juego" : "juegos"}</span>
          </div>
        </div>
      </div>

      {/* Grid: Trayectoria Curva Compacta (5 cols) + Inspector Didáctico Cómodo (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 flex justify-center">
          <JourneyPath
            nodes={nodes}
            svgPathD={svgPathD}
            activeNodeId={activeNode?.id || null}
            onSelectNode={(node) => {
              setSelectedNodeId(node.id);
              if (node.lessonId) {
                onSelectLesson(node.lessonId);
              }
            }}
          />
        </div>

        <div className="lg:col-span-7">
          <JourneyNodeInspector
            node={activeNode}
            lesson={activeLesson}
            onEditLessonCards={onNavigateToCards}
            onEditLessonGames={onNavigateToGames}
            onSpeak={onSpeak}
          />
        </div>
      </div>
    </div>
  );
}
