"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SandboxEngineProps, deterministicShuffle } from "./sandbox-types";
import { Check } from "lucide-react";

interface MatchPair {
  id: string;
  term: string;
  translation: string;
}

interface MatchAttempt {
  termId: string;
  translationId: string;
  correct: boolean;
}

export function SandboxMatch({
  wordPairs,
  onCorrect,
  onMistake,
  onWin,
}: SandboxEngineProps) {
  const pairs = useMemo<MatchPair[]>(
    () =>
      wordPairs.map((pair, index) => ({
        id: pair.id ?? `${index}-${pair.term}-${pair.translation}`,
        term: pair.term,
        translation: pair.translation,
      })),
    [wordPairs]
  );

  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [selectedTranslationId, setSelectedTranslationId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [attempt, setAttempt] = useState<MatchAttempt | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const shuffledTranslations = useMemo(
    () => deterministicShuffle(pairs, (p) => p.id, "match"),
    [pairs]
  );

  const pairById = useMemo(
    () => new Map(pairs.map((pair) => [pair.id, pair])),
    [pairs]
  );

  const isLocked = attempt !== null;

  const verifyMatch = useCallback(
    (termId: string, translationId: string) => {
      const correct = termId === translationId;

      if (correct) {
        const nextMatched = [...matchedIds, termId];
        setMatchedIds(nextMatched);
        setAttempt({ termId, translationId, correct: true });
        setSelectedTermId(null);
        setSelectedTranslationId(null);
        onCorrect(10);

        timeoutRef.current = window.setTimeout(() => setAttempt(null), 900);

        if (nextMatched.length === pairs.length) {
          onWin();
        }
      } else {
        setAttempt({ termId, translationId, correct: false });
        timeoutRef.current = window.setTimeout(() => {
          setAttempt(null);
          setSelectedTermId(null);
          setSelectedTranslationId(null);
          onMistake();
        }, 1200);
      }
    },
    [matchedIds, onCorrect, onMistake, onWin, pairs.length]
  );

  const handleTermClick = (pair: MatchPair) => {
    if (isLocked || matchedIds.includes(pair.id)) return;
    setSelectedTermId(pair.id);
    if (selectedTranslationId) {
      verifyMatch(pair.id, selectedTranslationId);
    }
  };

  const handleTranslationClick = (pair: MatchPair) => {
    if (isLocked || matchedIds.includes(pair.id)) return;
    setSelectedTranslationId(pair.id);
    if (selectedTermId) {
      verifyMatch(selectedTermId, pair.id);
    }
  };

  const errorTerm = attempt && !attempt.correct ? pairById.get(attempt.termId) : undefined;
  const errorTranslation =
    attempt && !attempt.correct ? pairById.get(attempt.translationId) : undefined;

  return (
    <div className="w-full space-y-3">
      <div className="flex justify-between text-slate-muted text-[11px] font-semibold px-1">
        <span>Término en Inglés</span>
        <span className="text-mint-brand font-mono">
          Parejas {matchedIds.length}/{pairs.length}
        </span>
        <span>Traducción en Español</span>
      </div>

      {errorTerm && errorTranslation && (
        <p
          role="alert"
          className="text-center text-[11px] font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-1.5 animate-pulse"
        >
          «{errorTerm.term}» no coincide con «{errorTranslation.translation}»
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {/* Términos */}
        <div className="space-y-2">
          {pairs.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedTermId === pair.id;
            const isError = attempt !== null && !attempt.correct && attempt.termId === pair.id;
            const isCorrectFlash = attempt !== null && attempt.correct && attempt.termId === pair.id;

            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched || isLocked}
                onClick={() => handleTermClick(pair)}
                className={`w-full p-2.5 rounded-xl font-bold text-xs text-left transition-all border cursor-pointer flex items-center justify-between gap-2 ${
                  isError
                    ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
                    : isMatched
                      ? "bg-emerald-brand/15 border-emerald-brand/50 text-emerald-brand"
                      : isCorrectFlash
                        ? "bg-emerald-brand/20 border-emerald-brand text-white shadow-sm"
                        : isSelected
                          ? "bg-mint-brand/20 border-mint-brand text-white shadow-sm"
                          : "bg-card border-border-default text-slate-200 hover:border-slate-500"
                }`}
              >
                <span>{pair.term}</span>
                {isMatched && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Traducciones */}
        <div className="space-y-2">
          {shuffledTranslations.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedTranslationId === pair.id;
            const isError = attempt !== null && !attempt.correct && attempt.translationId === pair.id;
            const isCorrectFlash = attempt !== null && attempt.correct && attempt.translationId === pair.id;

            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched || isLocked}
                onClick={() => handleTranslationClick(pair)}
                className={`w-full p-2.5 rounded-xl font-bold text-xs text-left transition-all border cursor-pointer flex items-center justify-between gap-2 ${
                  isError
                    ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
                    : isMatched
                      ? "bg-emerald-brand/15 border-emerald-brand/50 text-emerald-brand"
                      : isCorrectFlash
                        ? "bg-emerald-brand/20 border-emerald-brand text-white shadow-sm"
                        : isSelected
                          ? "bg-mint-brand/20 border-mint-brand text-white shadow-sm"
                          : "bg-card border-border-default text-slate-200 hover:border-slate-500"
                }`}
              >
                <span>{pair.translation}</span>
                {isMatched && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
