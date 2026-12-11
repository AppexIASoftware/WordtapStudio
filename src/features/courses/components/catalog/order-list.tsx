"use client";

import { useMemo, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable, isSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Loader2 } from "lucide-react";
import type { ApiCourse, ReorderCourseItemPayload } from "@/services/api";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";
import {
  CATALOG_ORDER_GROUPS,
  groupCourses,
  tierOfCourse,
  type CatalogOrderTier,
  type GroupedCourses,
} from "../../utils/catalog-order";

interface SortableCourseRowProps {
  course: ApiCourse;
  index: number;
  groupId: string;
  disabled: boolean;
}

function SortableCourseRow({ course, index, groupId, disabled }: SortableCourseRowProps) {
  const { ref, handleRef } = useSortable({
    id: course.id,
    index,
    group: groupId,
    type: groupId,
    accept: groupId,
    disabled,
  });

  return (
    <article
      ref={ref}
      className="flex items-center gap-3 rounded-2xl border border-border-default bg-card p-3 shadow-card-soft"
    >
      <button
        ref={handleRef}
        type="button"
        disabled={disabled}
        aria-label={`Arrastrar ${course.title} para reordenarlo`}
        title="Arrastrar para reordenar"
        className="flex-shrink-0 cursor-grab active:cursor-grabbing touch-none rounded-lg p-1.5 text-slate-muted hover:text-white disabled:opacity-40"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-emerald-brand/10 text-emerald-brand text-[11px] font-mono font-bold flex items-center justify-center">
        {index + 1}
      </span>
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-bold text-white truncate">{course.title}</h4>
        <p className="text-[10px] text-slate-muted">
          {course.level} · Orden actual: {course.sort_order}
        </p>
      </div>
    </article>
  );
}

interface CourseOrderListProps {
  courses: ApiCourse[];
  publishedEntityLabel?: string;
  orderRuleNote?: string;
  onSave: (items: ReorderCourseItemPayload[]) => Promise<void>;
  onSaved: () => void;
  onCancel: () => void;
}

export function CourseOrderList({
  courses,
  publishedEntityLabel = "cursos publicados de plataforma",
  orderRuleNote,
  onSave,
  onSaved,
  onCancel,
}: CourseOrderListProps) {
  const [initialGroups] = useState<GroupedCourses>(() => groupCourses(courses));
  const [groups, setGroups] = useState<GroupedCourses>(initialGroups);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const courseTierById = useMemo(() => {
    const map = new Map<string, CatalogOrderTier>();
    for (const course of courses) map.set(course.id, tierOfCourse(course));
    return map;
  }, [courses]);

  const isDirty = CATALOG_ORDER_GROUPS.some(({ tier }) =>
    groups[tier].some((course, index) => initialGroups[tier][index]?.id !== course.id)
  );

  const handleSave = async () => {
    const items = CATALOG_ORDER_GROUPS.flatMap(({ tier }) =>
      groups[tier].map((course, index) => ({ id: course.id, sort_order: (index + 1) * 10 }))
    );
    setSaveError(null);
    setIsSaving(true);
    try {
      await onSave(items);
      setShowSaveConfirm(false);
      onSaved();
    } catch (err: unknown) {
      // The confirmation modal stays open with the error inside it; the
      // dragged order is only discarded when the admin closes it.
      setSaveError(
        err instanceof Error ? err.message : "No se pudo guardar el nuevo orden. Revisá la conexión e intentá de nuevo."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseSaveConfirm = () => {
    if (isSaving) return;
    setShowSaveConfirm(false);
    if (saveError) {
      setGroups(initialGroups);
      setSaveError(null);
    }
  };

  const groupSummary = CATALOG_ORDER_GROUPS.filter(({ tier }) => groups[tier].length > 0)
    .map(({ tier, label }) => `${label}: ${groups[tier].length}`)
    .join(" · ");

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-default bg-card/40 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-white">No hay cursos publicados para ordenar</p>
        <p className="text-xs text-slate-muted">
          Cuando publiques cursos, vas a poder definir acá el orden en que se ven en la app.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl border border-border-default text-xs font-bold text-slate-muted hover:text-white cursor-pointer"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-card border border-border-default p-4 space-y-1">
        <h3 className="text-sm font-bold text-white">Reordenar cursos en la app</h3>
        <p className="text-xs text-slate-muted">
          Arrastrá cada curso dentro de su grupo con la manito. Los gratuitos siempre van antes que los de pago, y estos antes que los de la Suscripción Pro. Cuando termines, guardá el orden.
        </p>
        {orderRuleNote && (
          <p className="text-xs text-slate-muted">
            <span className="font-bold text-slate-300">En el aula:</span> {orderRuleNote}
          </p>
        )}
      </div>

      <DragDropProvider
        onDragEnd={(event) => {
          if (event.canceled) return;
          const { source } = event.operation;
          if (!isSortable(source)) return;
          const { initialIndex, index, id } = source;
          if (initialIndex === index) return;
          const tier = courseTierById.get(String(id));
          if (!tier) return;
          setGroups((prev) => {
            const list = [...prev[tier]];
            const [moved] = list.splice(initialIndex, 1);
            if (!moved) return prev;
            list.splice(index, 0, moved);
            return { ...prev, [tier]: list };
          });
          setSaveError(null);
        }}
      >
        {CATALOG_ORDER_GROUPS.map(({ tier, label }) =>
          groups[tier].length > 0 ? (
            <section key={tier} className="space-y-2.5" aria-label={label}>
              <h4 className="text-[11px] font-mono font-bold uppercase tracking-wide text-slate-subtle">
                {label} ({groups[tier].length})
              </h4>
              <div className="space-y-2.5">
                {groups[tier].map((course, index) => (
                  <SortableCourseRow
                    key={course.id}
                    course={course}
                    index={index}
                    groupId={`course-order-${tier}`}
                    disabled={isSaving}
                  />
                ))}
              </div>
            </section>
          ) : null
        )}
      </DragDropProvider>

      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            setGroups(initialGroups);
            setSaveError(null);
            onCancel();
          }}
          disabled={isSaving}
          className="px-4 py-2 text-xs rounded-xl border border-border-default text-slate-muted hover:text-white cursor-pointer font-semibold disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => setShowSaveConfirm(true)}
          disabled={!isDirty || isSaving}
          className="px-4 py-2 text-xs rounded-xl bg-emerald-brand text-canvas font-bold hover:bg-mint-brand transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
          <span>{isSaving ? "Guardando…" : "Guardar orden"}</span>
        </button>
      </div>

      <ConfirmActionModal
        isOpen={showSaveConfirm}
        title="Guardar nuevo orden"
        entityLabel={`${courses.length} ${publishedEntityLabel}`}
        description={`Los cursos se mostrarán en la app móvil en este nuevo orden dentro de cada grupo (${groupSummary}). El cambio se aplica de inmediato para todos los alumnos.`}
        confirmLabel="Guardar orden"
        submittingLabel="Guardando..."
        variant={CONFIRM_ACTION_VARIANT.SUCCESS}
        isSubmitting={isSaving}
        errorMsg={saveError}
        onClose={handleCloseSaveConfirm}
        onConfirm={handleSave}
      />
    </div>
  );
}
