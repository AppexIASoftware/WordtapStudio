"use client";

import { useMemo, useState } from "react";
import { SandboxEngineProps, deterministicShuffle } from "./sandbox-types";
import { Sparkles } from "lucide-react";

const FALLBACK_ITEMS = [
  { root: "Take", missing: "off", meaning: "Despegar (avión) o quitarse prenda" },
  { root: "Get", missing: "up", meaning: "Levantarse de la cama por la mañana" },
  { root: "Give", missing: "up", meaning: "Rendirse o abandonar una meta" },
  { root: "Keep", missing: "on", meaning: "Continuar a pesar de la dificultad" },
  { root: "Find", missing: "out", meaning: "Enterarse o descubrir un hecho" },
];

interface PhrasalQuestion {
  root: string;
  missing: string;
  meaning: string;
  options: string[];
}

export function SandboxPhrasal({
  wordPairs,
  onCorrect,
  onMistake,
  onWin,
}: SandboxEngineProps) {
  const questions = useMemo<PhrasalQuestion[]>(() => {
    const derived = wordPairs
      .map((pair) => {
        const tokens = pair.term.trim().split(/\s+/).filter(Boolean);
        if (tokens.length < 2) return null;
        return {
          root: tokens.slice(0, tokens.length - 1).join(" "),
          missing: tokens[tokens.length - 1],
          meaning: pair.translation,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const items = derived.length >= 2 ? derived : FALLBACK_ITEMS;
    const allMissing = items.map((item) => item.missing);

    return items.map((item) => {
      const distractors = deterministicShuffle(
        allMissing.filter((candidate) => candidate !== item.missing),
        (candidate) => candidate,
        `${item.root}-${item.missing}`
      ).slice(0, 3);
      return {
        ...item,
        options: deterministicShuffle(
          Array.from(new Set([item.missing, ...distractors])),
          (candidate) => candidate,
          `${item.root}-options`
        ),
      };
    });
  }, [wordPairs]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const current = questions[currentIndex] || questions[0];

  const handleSelect = (choice: string) => {
    if (choice === current.missing) {
      onCorrect(20);
      if (currentIndex + 1 >= questions.length) {
        onWin();
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    } else {
      onMistake();
    }
  };

  return (
    <div className="w-full space-y-4 text-center">
      <div className="flex justify-between items-center text-slate-muted text-[11px] font-semibold px-1">
        <span>Phrasal Verbs: Reto {currentIndex + 1} de {questions.length}</span>
        <span className="text-amber-300 font-mono text-[10px] flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Verbo + Partícula
        </span>
      </div>

      <div className="p-4 bg-canvas/80 rounded-2xl border border-border-default/60 space-y-2">
        <span className="text-[10px] text-slate-muted uppercase font-mono block">Significado Pedagógico</span>
        <p className="text-sm font-bold text-white">&quot;{current.meaning}&quot;</p>
        <p className="text-lg font-mono font-black text-white">
          {current.root}{" "}
          <span className="inline-block px-3 py-0.5 rounded-lg border-2 border-dashed border-mint-brand text-mint-brand">
            _____
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        {current.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleSelect(opt)}
            className="p-3 rounded-xl bg-card border border-border-default hover:border-mint-brand text-slate-200 hover:text-white font-bold text-xs transition-all cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
