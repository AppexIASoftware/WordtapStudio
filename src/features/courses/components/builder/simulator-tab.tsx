"use client";

import { useEffect, useRef } from "react";
import { Course, Lesson } from "@/features/courses/types";
import { PhoneFrame } from "@/features/games/components/phone-frame";
import { deterministicShuffle } from "@/features/games/components/sandbox-modes/sandbox-types";
import { BottomTabBar } from "./simulator/bottom-tab-bar";
import { GameScreen } from "./simulator/game-screen";
import { HomeScreen } from "./simulator/home-screen";
import { LessonScreen } from "./simulator/lesson-screen";

const SIM_SCREEN = {
  LESSON: "lesson",
  HOME: "home",
  GAME: "game",
} as const;

type SimScreen = (typeof SIM_SCREEN)[keyof typeof SIM_SCREEN];

const SCREEN_TABS: { id: SimScreen; label: string }[] = [
  { id: SIM_SCREEN.LESSON, label: "Lección" },
  { id: SIM_SCREEN.HOME, label: "Home" },
  { id: SIM_SCREEN.GAME, label: "Juego" },
];

interface SimulatorTabProps {
  currentCourse: Course;
  currentLesson: Lesson;
  simScreen: SimScreen;
  simTier: "free" | "premium";
  isSimLessonCompleted: boolean;
  simGameSelected: string | null;
  simGameMatched: string[];
  onSetSimScreen: (screen: SimScreen) => void;
  onToggleSimTier: () => void;
  onToggleSimLessonCompleted: () => void;
  onSelectSimLesson: (lessonId: string) => void;
  onSimGameCardClick: (cardId: string, matchId: string) => void;
  onResetSimGame: () => void;
  onSpeak: (text: string) => void;
}

export function SimulatorTab({
  currentCourse,
  currentLesson,
  simScreen,
  simTier,
  isSimLessonCompleted,
  simGameSelected,
  simGameMatched,
  onSetSimScreen,
  onToggleSimTier,
  onToggleSimLessonCompleted,
  onSelectSimLesson,
  onSimGameCardClick,
  onResetSimGame,
  onSpeak,
}: SimulatorTabProps) {
  const lessonIndex = currentCourse.lessons.findIndex((lesson) => lesson.id === currentLesson.id);
  const baseProgressPct =
    currentCourse.lessons.length > 0 && lessonIndex >= 0
      ? Math.round((lessonIndex / currentCourse.lessons.length) * 100)
      : 0;
  const progressPct = isSimLessonCompleted ? 100 : baseProgressPct;

  const totalCards = currentCourse.lessons.reduce((count, lesson) => count + (lesson.items?.length ?? 0), 0);
  const totalMinutes = currentCourse.lessons.reduce((sum, lesson) => {
    const minutes = parseInt((lesson.duration ?? "").replace(/\D/g, ""), 10);
    return sum + (Number.isNaN(minutes) ? 0 : minutes);
  }, 0);

  // Sin traducciones duplicadas (p. ej. Hello/Hola y Hi/Hola): harían el juego ambiguo.
  const seenTerms = new Set<string>();
  const seenTranslations = new Set<string>();
  const gamePairs = currentLesson.items
    .filter((item) => {
      const term = item.en?.trim().toLowerCase();
      const translation = item.es?.trim().toLowerCase();
      if (!term || !translation || seenTerms.has(term) || seenTranslations.has(translation)) return false;
      seenTerms.add(term);
      seenTranslations.add(translation);
      return true;
    })
    .slice(0, 3);

  const gameCards = deterministicShuffle(
    gamePairs.flatMap((pair, idx) => [
      { id: `en-${idx + 1}`, text: pair.en, matchId: `pair-${idx + 1}`, lang: "en" as const },
      { id: `es-${idx + 1}`, text: pair.es, matchId: `pair-${idx + 1}`, lang: "es" as const },
    ]),
    (card) => card.id,
    currentLesson.id,
  );

  const prevLessonIdRef = useRef(currentLesson.id);
  useEffect(() => {
    if (prevLessonIdRef.current !== currentLesson.id) {
      prevLessonIdRef.current = currentLesson.id;
      onResetSimGame();
    }
  }, [currentLesson.id, onResetSimGame]);

  // Proporción 9:19.5 (0.4615): el alto real del stage (95cqh) manda para que el teléfono se vea completo.
  const frameWidth = "min(420px, calc(95cqh * 0.4615), 94cqw)";

  return (
    <div className="w-full h-full min-h-0 flex bg-canvas">
      <div
        className="flex-1 min-h-0 min-w-0 relative flex items-center justify-center p-3 sm:p-4 overflow-hidden [container-type:size]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.08), transparent 62%), radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 20px 20px",
        }}
      >
        <PhoneFrame
          style={{ width: frameWidth, aspectRatio: "9 / 19.5" }}
          className="rounded-[40px] border-[6px] shrink-0 ring-1 ring-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
          showNotch
          showStatusBar
        >
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-hidden">
              {simScreen === SIM_SCREEN.LESSON && (
                <LessonScreen
                  lesson={currentLesson}
                  isPaidCourse={currentCourse.tier === "subscription" || currentCourse.price > 0}
                  simTier={simTier}
                  progressPct={progressPct}
                  isCompleted={isSimLessonCompleted}
                  onGoHome={() => onSetSimScreen(SIM_SCREEN.HOME)}
                  onStartGame={() => onSetSimScreen(SIM_SCREEN.GAME)}
                  onToggleCompleted={onToggleSimLessonCompleted}
                  onSpeak={onSpeak}
                />
              )}

              {simScreen === SIM_SCREEN.HOME && (
                <HomeScreen
                  course={currentCourse}
                  currentLesson={currentLesson}
                  simTier={simTier}
                  totalCards={totalCards}
                  totalMinutes={totalMinutes}
                  progressPct={progressPct}
                  onSelectLesson={onSelectSimLesson}
                />
              )}

              {simScreen === SIM_SCREEN.GAME && (
                <GameScreen
                  pairsCount={gamePairs.length}
                  cards={gameCards}
                  selectedCardId={simGameSelected}
                  matchedIds={simGameMatched}
                  onBackToLesson={() => onSetSimScreen(SIM_SCREEN.LESSON)}
                  onCardClick={onSimGameCardClick}
                  onSpeak={onSpeak}
                  onReset={onResetSimGame}
                />
              )}
            </div>

            {simScreen === SIM_SCREEN.HOME && <BottomTabBar />}
          </div>
        </PhoneFrame>
      </div>

      <aside className="w-36 sm:w-40 shrink-0 border-l border-border-default bg-card/70 p-3 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-1 p-1 bg-canvas/80 rounded-xl border border-border-default text-[11px] font-mono">
          {SCREEN_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSetSimScreen(tab.id)}
              className={`w-full px-3 py-1.5 rounded-lg text-left transition-all cursor-pointer ${
                simScreen === tab.id
                  ? "bg-emerald-brand text-canvas font-bold shadow-sm"
                  : "text-slate-muted hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleSimTier}
          className="w-full px-3 py-2 rounded-xl bg-canvas/80 border border-border-default text-[11px] font-mono text-slate-300 hover:border-emerald-brand transition-colors cursor-pointer text-center"
        >
          Simular:{" "}
          <strong className={simTier === "premium" ? "text-mint-brand" : "text-emerald-brand"}>
            {simTier === "premium" ? "Premium" : "Free"}
          </strong>
        </button>
      </aside>
    </div>
  );
}
