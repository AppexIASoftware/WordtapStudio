"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSpeak } from "@/hooks/use-speak";
import { SandboxEngineProps, deterministicShuffle } from "./sandbox-types";
import { Volume2, VolumeX, Sparkles } from "lucide-react";

export function SandboxListening({
  wordPairs,
  onCorrect,
  onMistake,
  onWin,
}: SandboxEngineProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const currentPair = wordPairs[currentIndex] || wordPairs[0];

  const playAudio = useSpeak({
    rate: 0.85,
    onStart: () => setIsPlayingAudio(true),
    onEnd: () => setIsPlayingAudio(false),
  });

  // Reproducir automáticamente al cambiar de palabra
  useEffect(() => {
    if (currentPair) {
      playAudio(currentPair.term);
    }
  }, [currentIndex, currentPair, playAudio]);

  const options = useMemo(() => {
    if (!currentPair) return [];
    const others = wordPairs.filter((p) => p.term !== currentPair.term);
    const shuffledOthers = deterministicShuffle(others, (p) => p.term, currentPair.term).slice(0, 3);
    return deterministicShuffle([currentPair, ...shuffledOthers], (p) => p.translation, currentPair.term);
  }, [wordPairs, currentPair]);

  const [selected, setSelected] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleSelect = (translation: string) => {
    if (selected !== null) return;
    setSelected(translation);
    const isCorrect = translation === currentPair.translation;
    if (isCorrect) {
      onCorrect(15);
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
        <span>Desafío Auditivo: Pregunta {currentIndex + 1} de {wordPairs.length}</span>
        <span className="text-mint-brand flex items-center gap-1 font-mono text-[10px]">
          <Sparkles className="w-3 h-3" /> Audio Pronunciation
        </span>
      </div>

      <div className="py-4">
        <button
          type="button"
          onClick={() => playAudio(currentPair.term)}
          className={`w-20 h-20 mx-auto rounded-3xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer shadow-lg ${
            isPlayingAudio
              ? "bg-mint-brand text-canvas ring-4 ring-mint-brand/30 scale-105"
              : "bg-emerald-brand text-canvas hover:bg-mint-brand shadow-glow-emerald"
          }`}
          title="Escuchar pronunciación"
        >
          {isPlayingAudio ? (
            <Volume2 className="w-8 h-8 animate-bounce" />
          ) : (
            <Volume2 className="w-8 h-8" />
          )}
          <span className="text-[9px] font-bold uppercase tracking-wider font-mono">
            {isPlayingAudio ? "Sonando..." : "Escuchar"}
          </span>
        </button>
        <p className="text-[11px] text-slate-muted mt-2">
          Haz clic para volver a escuchar el audio en inglés
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        {options.map((opt) => (
          <button
            key={opt.translation}
            type="button"
            disabled={selected !== null}
            onClick={() => handleSelect(opt.translation)}
            className={`p-3 rounded-xl border font-bold text-xs transition-colors cursor-pointer disabled:cursor-not-allowed ${
              selected === opt.translation
                ? opt.translation === currentPair.translation
                  ? "bg-emerald-brand/20 border-emerald-brand text-white shadow-sm"
                  : "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
                : selected !== null && opt.translation === currentPair.translation
                  ? "bg-emerald-brand/10 border-emerald-brand/50 text-emerald-brand"
                  : "bg-card border-border-default hover:border-mint-brand text-slate-200 hover:text-white"
            }`}
          >
            {opt.translation}
          </button>
        ))}
      </div>
    </div>
  );
}
