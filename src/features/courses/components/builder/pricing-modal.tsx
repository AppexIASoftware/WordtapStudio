"use client";

import { useState } from "react";
import { DollarSign, Crown, Gift, AlertTriangle } from "lucide-react";
import { Course } from "@/features/courses/types";
import { PricingTierFields, CourseAccessTier, MIN_TEACHER_COURSE_PRICE } from "../pricing-tier-fields";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";

interface PricingModalProps {
  isOpen: boolean;
  course: Course;
  isAdmin?: boolean;
  onClose: () => void;
  onSavePrice: (newPrice: number, tier?: "free" | "course" | "subscription") => void;
}

export function PricingModal({
  isOpen,
  course,
  isAdmin = false,
  onClose,
  onSavePrice,
}: PricingModalProps) {
  const [selectedTier, setSelectedTier] = useState<CourseAccessTier>(
    isAdmin
      ? course.tier === "subscription"
        ? "subscription"
        : "free"
      : course.tier === "subscription"
      ? "subscription"
      : "course"
  );
  const [price, setPrice] = useState(
    !isAdmin
      ? course.price && course.price > 0
        ? course.price
        : 20.00
      : course.price || 0
  );
  const [error, setError] = useState<string | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [isSavingPrice, setIsSavingPrice] = useState(false);

  if (!isOpen) return null;

  const isBelowMin = !isAdmin && price < MIN_TEACHER_COURSE_PRICE;

  const initialTier: CourseAccessTier = isAdmin
    ? course.tier === "subscription"
      ? "subscription"
      : "free"
    : course.tier === "subscription"
    ? "subscription"
    : "course";
  const initialPrice = !isAdmin
    ? course.price && course.price > 0
      ? course.price
      : 20.0
    : course.price || 0;
  const isDirty = selectedTier !== initialTier || price !== initialPrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;
    if (!isAdmin && price < MIN_TEACHER_COURSE_PRICE) {
      setError(`La tarifa mínima fijada por la administración es S/ ${MIN_TEACHER_COURSE_PRICE.toFixed(2)} PEN.`);
      return;
    }
    setShowSaveConfirm(true);
  };

  const executeSave = async () => {
    setIsSavingPrice(true);
    setError(null);
    try {
      if (isAdmin) {
        if (selectedTier === "subscription") {
          await onSavePrice(0, "subscription");
        } else {
          await onSavePrice(0, "free");
        }
      } else {
        await onSavePrice(price, "course");
      }
      setShowSaveConfirm(false);
      onClose();
    } finally {
      setIsSavingPrice(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border-default rounded-3xl p-6 text-xs space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-default pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            {selectedTier === "subscription" ? (
              <Crown className="w-4 h-4 text-amber-400" />
            ) : selectedTier === "course" ? (
              <DollarSign className="w-4 h-4 text-emerald-brand" />
            ) : (
              <Gift className="w-4 h-4 text-emerald-400" />
            )}
            <span>
              {isAdmin ? "Modelo de Acceso del Curso (Admin)" : "Configurar Tarifa Docente"}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-muted hover:text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="p-3 rounded-xl bg-canvas border border-border-default space-y-1">
            <span className="text-[10px] font-mono text-slate-subtle uppercase">Curso seleccionado:</span>
            <p className="font-bold text-white text-xs">{course.title}</p>
          </div>

          {!isAdmin && course.tier === "subscription" ? (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
              <span className="font-bold block">Asignado a Suscripción Pro</span>
              <p className="text-[11px] text-amber-200/80 mt-1">
                Este curso forma parte de la membresía Pro gestionada por la Administración.
              </p>
            </div>
          ) : (
            <PricingTierFields
              isAdmin={isAdmin}
              accessTier={selectedTier}
              onAccessTierChange={setSelectedTier}
              price={price}
              onPriceChange={(nextPrice) => {
                setPrice(nextPrice);
                setError(null);
              }}
            />
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-border-default">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-canvas border border-border-default text-slate-300 font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isBelowMin || !isDirty}
              className={`px-4 py-2 rounded-xl font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                selectedTier === "subscription"
                  ? "bg-amber-500 text-black hover:bg-amber-400"
                  : "bg-emerald-brand text-canvas hover:bg-mint-brand shadow-glow-emerald"
              }`}
            >
              Guardar Configuración
            </button>
          </div>
        </form>
      </div>

      <ConfirmActionModal
        isOpen={showSaveConfirm}
        title="Guardar configuración de precio"
        entityLabel={course.title}
        description={
          selectedTier === "subscription"
            ? "El curso quedará incluido en la Suscripción Pro Mensual."
            : selectedTier === "course"
            ? `La tarifa del curso será de S/ ${price.toFixed(2)} PEN.`
            : "El curso será gratuito para los estudiantes."
        }
        confirmLabel="Guardar configuración"
        submittingLabel="Guardando..."
        variant={
          selectedTier === "subscription"
            ? CONFIRM_ACTION_VARIANT.WARNING
            : CONFIRM_ACTION_VARIANT.SUCCESS
        }
        isSubmitting={isSavingPrice}
        errorMsg={error}
        onClose={() => setShowSaveConfirm(false)}
        onConfirm={executeSave}
      />
    </div>
  );
}
