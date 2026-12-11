"use client";

import { useMemo, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable, isSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Loader2 } from "lucide-react";
import type { TeacherGameDTO, ReorderTeacherGameItemPayload } from "@/services/api";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";
import { useGroupedOrderList, RESTRICT_TO_SORTABLE_PARENT } from "@/components/ui/use-grouped-order-list";

const ORDER_GROUPS = [
  { tier: "free", label: "Gratuitos" },
  { tier: "course", label: "De pago único" },
  { tier: "subscription", label: "Suscripción Pro" },
] as const;

type OrderTier = (typeof ORDER_GROUPS)[number]["tier"];
type GroupedGames = Record<string, TeacherGameDTO[]>;

const DESTINATIONS = [
  {
    key: "standalone",
    label: "Para el aula (Desafíos en la app)",
    description: "Estas actividades se muestran en la pestaña Desafíos del aula asignada.",
  },
] as const;

type DestinationKey = (typeof DESTINATIONS)[number]["key"];

function gameTier(game: TeacherGameDTO): OrderTier {
  const tier: string | undefined = game.access_tier;
  if (tier === "subscription") return "subscription";
  if (tier === "course") return "course";
  return "free";
}

function groupKeyOf(game: TeacherGameDTO, groupByDestination: boolean): string {
  const tier = gameTier(game);
  if (!groupByDestination) return tier;
  return `standalone-${tier}`;
}

function groupGames(games: TeacherGameDTO[], groupByDestination: boolean): GroupedGames {
  const grouped: GroupedGames = {};
  for (const game of games) {
    const key = groupKeyOf(game, groupByDestination);
    (grouped[key] ??= []).push(game);
  }
  return grouped;
}

interface SortableGameRowProps {
  game: TeacherGameDTO;
  index: number;
  groupId: string;
  disabled: boolean;
  destinationLabel?: string;
}

function SortableGameRow({ game, index, groupId, disabled, destinationLabel }: SortableGameRowProps) {
  const { ref, handleRef } = useSortable({
    id: game.id,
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
        aria-label={`Arrastrar ${game.title} para reordenarlo`}
        title="Arrastrar para reordenar"
        className="flex-shrink-0 cursor-grab active:cursor-grabbing touch-none rounded-lg p-1.5 text-slate-muted hover:text-white disabled:opacity-40"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-emerald-brand/10 text-emerald-brand text-[11px] font-mono font-bold flex items-center justify-center">
        {index + 1}
      </span>
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-bold text-white truncate">{game.title}</h4>
        <p className="text-[10px] text-slate-muted">
          {game.level} · Orden actual: {game.sort_order}
          {destinationLabel ? ` · ${destinationLabel}` : ""}
        </p>
      </div>
    </article>
  );
}

interface GamesOrderListProps {
  games: TeacherGameDTO[];
  publishedEntityLabel?: string;
  orderRuleNote?: string;
  groupByDestination?: boolean;
  onSave: (items: ReorderTeacherGameItemPayload[]) => Promise<void>;
  onSaved: () => void;
  onCancel: () => void;
}

export function GamesOrderList({
  games,
  publishedEntityLabel = "juegos publicados",
  orderRuleNote,
  groupByDestination = false,
  onSave,
  onSaved,
  onCancel,
}: GamesOrderListProps) {
  // Lesson-only games keep their order from the lesson link in the course
  // editor, so in destination mode they are not shown or reordered here.
  const reorderableGames = useMemo(
    () => (groupByDestination ? games.filter((game) => game.is_published_standalone) : games),
    [games, groupByDestination]
  );
  const { groups, isDirty, moveItem, resetGroups } = useGroupedOrderList(() =>
    groupGames(reorderableGames, groupByDestination)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const groupKeyById = useMemo(() => {
    const map = new Map<string, string>();
    for (const game of reorderableGames) map.set(game.id, groupKeyOf(game, groupByDestination));
    return map;
  }, [reorderableGames, groupByDestination]);

  const handleSave = async () => {
    const items = Object.values(groups).flatMap((list) =>
      list.map((game, index) => ({ id: game.id, sort_order: (index + 1) * 10 }))
    );
    setSaveError(null);
    setIsSaving(true);
    try {
      await onSave(items);
      setShowSaveConfirm(false);
      onSaved();
    } catch (err: unknown) {
      // Keep the modal open on error; discard only when it is closed.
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
      resetGroups();
      setSaveError(null);
    }
  };

  const groupSummary = ORDER_GROUPS.filter(({ tier }) =>
    reorderableGames.some((game) => gameTier(game) === tier)
  )
    .map(({ tier, label }) => `${label}: ${reorderableGames.filter((game) => gameTier(game) === tier).length}`)
    .join(" · ");

  if (games.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-default bg-card/40 p-8 text-center space-y-3">
        <p className="text-sm font-bold text-white">No hay juegos para ordenar</p>
        <p className="text-xs text-slate-muted">
          Cuando publiques juegos, vas a poder definir acá el orden en que se ven en la app.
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
        <h3 className="text-sm font-bold text-white">Reordenar juegos en la app</h3>
        <p className="text-xs text-slate-muted">
          Arrastrá cada juego dentro de su grupo con la manito. Los gratuitos siempre van antes que los de pago, y estos antes que los de la Suscripción Pro. Cuando termines, guardá el orden.
        </p>
        {orderRuleNote && <p className="text-xs text-slate-muted">{orderRuleNote}</p>}
      </div>

      <DragDropProvider
        modifiers={[RESTRICT_TO_SORTABLE_PARENT]}
        onDragEnd={(event) => {
          if (event.canceled) return;
          const { source } = event.operation;
          if (!isSortable(source)) return;
          const { initialIndex, index, id } = source;
          if (initialIndex === index) return;
          const groupKey = groupKeyById.get(String(id));
          if (!groupKey) return;
          moveItem(groupKey, initialIndex, index);
          setSaveError(null);
        }}
      >
        {(groupByDestination
          ? DESTINATIONS
          : [{ key: "catalog", label: "", description: "" }]
        ).map((destination) => {
          const destKey = destination.key as DestinationKey | "catalog";
          const tierGroups = ORDER_GROUPS.map(({ tier, label }) => {
            const key = groupByDestination ? `${destKey}-${tier}` : tier;
            return { label, key, list: groups[key] ?? [] };
          }).filter((group) => group.list.length > 0);
          const destTotal = tierGroups.reduce((sum, group) => sum + group.list.length, 0);
          if (destTotal === 0) return null;
          return (
            <section key={destKey} className="space-y-3" aria-label={destination.label || undefined}>
              {groupByDestination && (
                <div>
                  <h4 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                    {destination.label}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-mint-brand/20 text-mint-brand border border-mint-brand/40">
                      {destTotal}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-muted mt-1">{destination.description}</p>
                </div>
              )}
              {tierGroups.map(({ label, key, list }) => (
                <div key={key} className="space-y-2.5">
                  <h5 className="text-[10px] font-mono font-bold uppercase tracking-wide text-slate-subtle">
                    {label} ({list.length})
                  </h5>
                  <div className="space-y-2.5">
                    {list.map((game, index) => (
                      <SortableGameRow
                        key={game.id}
                        game={game}
                        index={index}
                        groupId={`game-order-${key}`}
                        disabled={isSaving}
                        destinationLabel={groupByDestination ? "Standalone (aula)" : undefined}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </DragDropProvider>

      {groupByDestination && reorderableGames.length === 0 && games.length > 0 && (
        <p className="text-xs text-slate-muted">
          Tus juegos «solo en lecciones» se ordenan dentro de cada lección, en el editor del curso.
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            resetGroups();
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
        entityLabel={`${reorderableGames.length} ${publishedEntityLabel}`}
        description={`Los juegos se mostrarán en la app en este nuevo orden dentro de cada grupo (${groupSummary}). El cambio se aplica de inmediato.`}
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
