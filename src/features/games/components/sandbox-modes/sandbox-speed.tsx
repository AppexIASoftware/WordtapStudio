"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SandboxEngineProps } from "./sandbox-types";
import { Check, X, Zap } from "lucide-react";

export function SandboxSpeed({
  wordPairs,
  onCorrect,
  onMistake,
  onWin,
}: SandboxEngineProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPair = wordPairs[currentIndex] || wordPairs[0];

  // Determinar si la traducción mostrada es la real o una trampa (determinista y puro)
  const { isMatchChallenge, displayedTranslation } = useMemo(() => {
    if (!currentPair) return { isMatchChallenge: true, displayedTranslation: "" };
    const others = wordPairs.filter((p) => p.term !== currentPair.term);
    const shouldMatch = others.length === 0 || currentIndex % 2 === 0;
    const displayedTranslation = shouldMatch
      ? currentPair.translation
      : others[currentIndex % others.length].translation;
    return { isMatchChallenge: shouldMatch, displayedTranslation };
  }, [currentIndex, currentPair, wordPairs]);

  const [selected, setSelected] = useState<boolean | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleAnswer = (userSaysMatch: boolean) => {
    if (selected !== null) return;
    setSelected(userSaysMatch);
    const isCorrect = userSaysMatch === isMatchChallenge;
    if (isCorrect) {
      onCorrect(10);
      timeoutRef.current = window.setTimeout(() => {
        setSelected(null);
        if (currentIndex + 1 >= wordPairs.length) {
          onWin();
        } else {
          setCurrentIndex((prev) => prev + 1);
        }
      }, 800);
    } else {
      timeoutRef.current = window.setTimeout(() => {
        setSelected(null);
        onMistake();
      }, 800);
    }
  };

  if (!currentPair) return null;

  return (
    <div className="w-full space-y-4 text-center">
      <div className="flex justify-between items-center text-slate-muted text-[11px] font-semibold px-1">
        <span>Ronda Rápida {currentIndex + 1} de {wordPairs.length}</span>
        <span className="text-amber-300 flex items-center gap-1 font-mono text-[10px]">
          <Zap className="w-3 h-3 fill-current" /> Speed Match
        </span>
      </div>

      <div className="p-6 bg-canvas/80 rounded-2xl border border-border-default/60 space-y-2">
        <h4 className="text-2xl font-black text-white font-mono tracking-wider">
          {currentPair.term}
        </h4>
        <div className="text-xs text-slate-muted font-mono">=</div>
        <p className="text-lg font-bold text-mint-brand">
          &quot;{displayedTranslation}&quot;
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          disabled={selected !== null}
          onClick={() => handleAnswer(false)}
          className={`p-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:cursor-not-allowed ${
            selected === false
              ? !isMatchChallenge
                ? "bg-emerald-brand border-emerald-brand text-white shadow-sm"
                : "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
              : selected !== null
                ? "bg-rose-500/10 border-rose-500/30 text-rose-300/50"
                : "bg-rose-500/15 border-rose-500/40 hover:bg-rose-500/25 text-rose-300"
          }`}
        >
          <X className="w-4 h-4 stroke-[3]" />
          <span>Falso</span>
        </button>
        <button
          type="button"
          disabled={selected !== null}
          onClick={() => handleAnswer(true)}
          className={`p-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:cursor-not-allowed ${
            selected === true
              ? isMatchChallenge
                ? "bg-emerald-brand border-emerald-brand text-white shadow-sm"
                : "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
              : selected !== null
                ? "bg-emerald-brand/10 border-emerald-brand/30 text-emerald-brand/50"
                : "bg-emerald-brand/15 border-emerald-brand/40 hover:bg-emerald-brand/25 text-emerald-brand"
          }`}
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Correcto</span>
        </button>
      </div>
    </div>
  );
}
