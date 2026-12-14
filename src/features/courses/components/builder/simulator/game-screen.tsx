"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";

export interface SimGameCard {
  id: string;
  text: string;
  matchId: string;
  lang: "en" | "es";
}

interface GameScreenProps {
  pairsCount: number;
  cards: SimGameCard[];
  selectedCardId: string | null;
  matchedIds: string[];
  onBackToLesson: () => void;
  onCardClick: (cardId: string, matchId: string) => void;
  onSpeak: (text: string) => void;
  onReset: () => void;
}

export function GameScreen({
  pairsCount,
  cards,
  selectedCardId,
  matchedIds,
  onBackToLesson,
  onCardClick,
  onSpeak,
  onReset,
}: GameScreenProps) {
  const isRoundComplete = pairsCount > 0 && matchedIds.length === pairsCount;

  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const wrongTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wrongTimeoutRef.current !== null) window.clearTimeout(wrongTimeoutRef.current);
    };
  }, []);

  const handleCardClick = (card: SimGameCard) => {
    // Feedback de error dentro del dispositivo antes de delegar el match al hook.
    if (selectedCardId && selectedCardId !== card.id) {
      const selected = cards.find((candidate) => candidate.id === selectedCardId);
      if (selected && selected.matchId !== card.matchId) {
        setWrongIds([selectedCardId, card.id]);
        if (wrongTimeoutRef.current !== null) window.clearTimeout(wrongTimeoutRef.current);
        wrongTimeoutRef.current = window.setTimeout(() => setWrongIds([]), 700);
      }
    }

    // Primero se registra la selección; la pronunciación nunca debe bloquear el juego.
    onCardClick(card.id, card.matchId);
    if (card.lang === "en") {
      try {
        onSpeak(card.text);
      } catch {
        // La selección ya quedó registrada arriba.
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-hidden text-[#0F172A]">
      <div className="bg-[#00A86B] pt-[10.5cqw] px-[3.8cqw] pb-[3cqw] rounded-b-[24px] shadow-[0_3px_6px_rgba(6,78,59,0.12)] flex-shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToLesson}
            aria-label="Volver a la lección"
            className="w-[8.2cqw] h-[8.2cqw] rounded-full bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[4cqw] h-[4cqw]" />
          </button>
          <div className="flex-1 min-w-0">
            <h3 className="text-[4.4cqw] font-black text-white tracking-[-0.3px] leading-tight">Word Match</h3>
            <p className="flex items-center gap-1.5 mt-0.5 text-[3cqw] font-bold text-[#E6FFFA] truncate">
              <span className="w-[1.6cqw] h-[1.6cqw] rounded-full bg-[#00E5D0] shrink-0" />
              <span className="truncate">Empareja Español ↔ Inglés</span>
            </p>
          </div>
          <span className="shrink-0 bg-white rounded-full px-[2.4cqw] py-[1cqw] text-[2.9cqw] font-extrabold text-[#064E3B] tabular-nums">
            {matchedIds.length}/{pairsCount}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-[3.5cqw] pb-[7cqw] flex flex-col justify-between gap-3">
        {isRoundComplete ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-3 space-y-3">
            <div className="w-[15cqw] h-[15cqw] rounded-full bg-[#D1FAE5] text-[#00A86B] flex items-center justify-center text-[7cqw] font-black">
              ✓
            </div>
            <div className="space-y-1">
              <p className="text-[4.6cqw] font-black text-[#064E3B]">¡Excelente trabajo!</p>
              <p className="text-[3.1cqw] text-[#047857] leading-relaxed">
                Completaste las {pairsCount} parejas de esta ronda.
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="px-[4.5cqw] py-[2.5cqw] bg-[#00A86B] hover:bg-[#008756] text-white text-[3.3cqw] font-extrabold rounded-xl shadow-sm cursor-pointer"
            >
              Jugar de nuevo
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-2.5">
            {pairsCount === 0 ? (
              <p className="text-center text-[3.4cqw] text-[#64748B] py-6">
                Esta lección todavía no tiene tarjetas con traducción para jugar.
              </p>
            ) : (
              <>
                <p className="text-center text-[3cqw] font-semibold text-[#64748B]">
                  Toca una palabra y luego su traducción correcta:
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {cards.map((card) => {
                    const isMatched = matchedIds.includes(card.matchId);
                    const isSelected = selectedCardId === card.id;
                    const isWrong = wrongIds.includes(card.id);

                    return (
                      <button
                        key={card.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => handleCardClick(card)}
                        className={`min-h-[21cqw] rounded-[18px] border-2 shadow-sm transition-all p-[2.6cqw] flex flex-col items-center justify-between gap-1.5 cursor-pointer ${
                          isWrong
                            ? "bg-[#FEF2F2] border-[#EF4444]"
                            : isMatched
                              ? "bg-[#ECFDF5] border-[#00A86B] opacity-55"
                              : isSelected
                                ? "bg-[#F5F3FF] border-[#7C3AED] scale-[1.02]"
                                : card.lang === "en"
                                  ? "bg-white border-[#BFDBFE] hover:border-[#60A5FA]"
                                  : "bg-white border-[#A7F3D0] hover:border-[#34D399]"
                        }`}
                      >
                        <span className="w-full flex items-center justify-between">
                          <span
                            className={`px-1.5 py-0.5 rounded-[7px] text-[2.4cqw] font-black tracking-wide ${
                              isMatched
                                ? "bg-[#A7F3D0] text-[#064E3B]"
                                : card.lang === "en"
                                  ? "bg-[#DBEAFE] text-[#1D4ED8]"
                                  : "bg-[#D1FAE5] text-[#047857]"
                            }`}
                          >
                            {card.lang === "en" ? "EN" : "ES"}
                          </span>
                          <Volume2 className="w-[3.2cqw] h-[3.2cqw] text-[#64748B] opacity-60" />
                        </span>
                        <span
                          className={`text-[4.3cqw] text-center leading-tight ${
                            card.lang === "en" ? "font-black text-[#0F172A]" : "font-bold text-[#064E3B]"
                          }`}
                        >
                          {card.text}
                        </span>
                        <span className="h-[1cqw]" />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
