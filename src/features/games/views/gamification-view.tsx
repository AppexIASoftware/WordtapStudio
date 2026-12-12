"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import { Sparkles, Plus, Users, BookOpen } from "lucide-react";
import { GameModeItem } from "@/features/games/types";
import { ToastNotification } from "@/components/ui/toast-notification";
import { TeacherGameDTO, ReorderTeacherGameItemPayload } from "@/services/api/types";
import {
  getTeacherGamesApi,
  createTeacherGameApi,
  updateTeacherGameApi,
  deleteTeacherGameApi,
  reorderTeacherGamesApi,
} from "@/services/api/games";

import { GamificationHeader } from "../components/gamification-header";
import { GamificationCustomCard } from "../components/gamification-custom-card";
import { GamesOrderList } from "../components/order-list";
import { CatalogModeToggle, CATALOG_MODE, type CatalogMode } from "@/components/ui/catalog-mode-toggle";
import { buildTierPositionById } from "@/features/courses/utils/catalog-order";
import { GameCreationWorkspace } from "../components/game-creation-workspace";
import { GameSandboxModal } from "../components/game-sandbox-modal";
import { DeleteGameModal } from "../components/delete-game-modal";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";
import { AdminGamificationView } from "./admin-gamification-view";
import { useUrlParams, useUrlParam } from "@/hooks/use-url-params";

interface GamificationViewProps {
  /**
   * Modo de la vista: el docente gestiona sus propias actividades,
   * el administrador supervisa el catálogo completo de todos los docentes.
   */
  scope?: "teacher" | "admin";
}

export function GamificationView({ scope = "teacher" }: GamificationViewProps = {}) {
  const isAdmin = scope === "admin";
  const { get, setParams } = useUrlParams();

  const [customGames, setCustomGames] = useState<TeacherGameDTO[]>([]);
  const [catalogMode, setCatalogMode] = useState<CatalogMode>(CATALOG_MODE.GRID);
  const [showArchived, setShowArchived] = useState(false);

  const [activeSandboxGame, setActiveSandboxGame] = useState<GameModeItem | TeacherGameDTO | null>(null);
  const [pendingDeleteGame, setPendingDeleteGame] = useState<TeacherGameDTO | null>(null);
  const [pendingRestoreGame, setPendingRestoreGame] = useState<TeacherGameDTO | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const presetArchetype = get("archetype") ?? "match";

  // El modo de vista se deriva de la URL (?view= create|edit) con fallback a "list".
  const urlView = get("view");
  const urlGameId = get("gameId");
  const resolvedMode: "list" | "create" | "edit" =
    urlView === "create" || (urlView === "edit" && urlGameId) ? (urlView as "create" | "edit") : "list";

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchCustomGames = useCallback(async () => {
    try {
      const res = await getTeacherGamesApi();
      if (res.data && Array.isArray(res.data)) {
        setCustomGames(res.data);
      }
    } catch {
      // Usar estado local si API no responde
    }
  }, []);

  useEffect(() => {
    if (isAdmin) return;
    let cancelled = false;
    (async () => {
      try {
        const customRes = await getTeacherGamesApi();
        if (!cancelled && customRes.data && Array.isArray(customRes.data)) {
          setCustomGames(customRes.data);
        }
      } catch {
        // Usar estado local si API no responde
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  // El juego en edición se resuelve contra la lista ya cargada (id corto de fila).
  const selectedGame: TeacherGameDTO | null =
    resolvedMode === "edit" && urlGameId
      ? customGames.find((g) => g.id === urlGameId) ?? null
      : null;

  const handleOpenCreate = (archetype = "match") => {
    setParams({ view: "create", gameId: null, archetype }, "push");
  };

  const handleOpenEdit = (game: TeacherGameDTO) => {
    setParams({ view: "edit", gameId: game.id, archetype: null }, "push");
  };

  const handleCloseWorkspace = () => {
    setParams({ view: null, gameId: null, archetype: null }, "replace");
  };

  const handleSaveGame = async (payload: {
    course_id?: string | null;
    base_archetype: string;
    title: string;
    description?: string;
    level: string;
    access_tier?: "free" | "subscription";
    time_limit_seconds: number;
    allowed_mistakes: number;
    reward_xp: number;
    item_count: number;
    source_type: string;
    custom_words_json?: string;
  }) => {
    if (selectedGame) {
      const res = await updateTeacherGameApi(selectedGame.id, payload);
      if (res.error) throw new Error(res.error);
      triggerToast("¡Actividad actualizada con éxito!");
    } else {
      const res = await createTeacherGameApi(payload);
      if (res.error) throw new Error(res.error);
      triggerToast("¡Actividad creada y guardada con éxito!");
    }
    await fetchCustomGames();
  };

  const handleReorderGames = async (items: ReorderTeacherGameItemPayload[]) => {
    const res = await reorderTeacherGamesApi({ items });
    if (res.error || !res.data) {
      throw new Error(res.error || "La API no confirmó el nuevo orden de tus juegos");
    }
    triggerToast("Orden de tus juegos actualizado");
    await fetchCustomGames();
  };

  const handleRequestDeleteGame = (id: string) => {
    const target = customGames.find((g) => g.id === id) ?? null;
    if (target) setPendingDeleteGame(target);
  };

  const handleConfirmDeleteGame = async (id: string) => {
    const res = await deleteTeacherGameApi(id);
    if (res.error) throw new Error(res.error);
    const archived = (res.data as { archived?: boolean } | null)?.archived;
    triggerToast(archived ? "Actividad archivada correctamente" : "Actividad eliminada correctamente");
    await fetchCustomGames();
  };

  const handleRequestRestoreGame = (id: string) => {
    const target = customGames.find((g) => g.id === id) ?? null;
    if (target) {
      setRestoreError(null);
      setPendingRestoreGame(target);
    }
  };

  const handleConfirmRestoreGame = async () => {
    if (!pendingRestoreGame || isRestoring) return;
    setIsRestoring(true);
    setRestoreError(null);
    try {
      const res = await updateTeacherGameApi(pendingRestoreGame.id, { is_active: true });
      if (res.error) {
        setRestoreError(res.error);
        return;
      }
      triggerToast("Actividad restaurada correctamente");
      setPendingRestoreGame(null);
      await fetchCustomGames();
    } finally {
      setIsRestoring(false);
    }
  };

  // Modo supervisión: la experiencia administrativa completa (juegos globales de
  // la plataforma y supervisión de las actividades docentes) se delega en su
  // propia vista, que ya no comparte estado con la gestión del docente.
  if (isAdmin) {
    return <AdminGamificationView />;
  }

  // Renderizar Workspace de Creación/Edición
  if (resolvedMode === "create" || resolvedMode === "edit") {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <ToastNotification message={toastMessage} variant="emerald" />
        <GameCreationWorkspace
          initialGame={selectedGame}
          defaultArchetype={presetArchetype}
          canCreateCategory={true}
          canConfigureAccessTier={false}
          onCancel={handleCloseWorkspace}
          onSave={handleSaveGame}
          onOpenSandbox={(mock) => setActiveSandboxGame(mock)}
        />
        {activeSandboxGame && (
          <GameSandboxModal
            game={activeSandboxGame}
            onClose={() => setActiveSandboxGame(null)}
          />
        )}
      </div>
    );
  }

  const visibleGames = customGames.filter((game) => showArchived ? !game.is_active : game.is_active);
  const orderPositionById = buildTierPositionById(
    visibleGames,
    (game) => game.is_active,
    (game) => `${game.is_published_standalone ? "standalone" : "lesson"}|${game.access_tier ?? ""}`
  );
  const standaloneGames = visibleGames.filter((game) => game.is_published_standalone);
  const lessonOnlyGames = visibleGames.filter((game) => !game.is_published_standalone);

  const renderGamesSection = (
    title: string,
    description: string,
    list: TeacherGameDTO[],
    icon: ReactNode,
    iconClassName: string
  ) => (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconClassName}`}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            {title}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-mint-brand/20 text-mint-brand border border-mint-brand/40">
              {list.length}
            </span>
          </h4>
          <p className="text-xs text-slate-muted mt-1 leading-relaxed">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {list.map((game) => (
          <GamificationCustomCard
            key={game.id}
            game={game}
            orderPosition={orderPositionById[game.id]}
            onPlayTest={(g) => setActiveSandboxGame(g)}
            onEdit={handleOpenEdit}
            onDelete={handleRequestDeleteGame}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <ToastNotification message={toastMessage} variant="emerald" />

      {/* Cabecera y KPIs */}
      <GamificationHeader
        customGamesCount={customGames.length}
        standaloneCount={customGames.filter((g) => g.is_active && g.is_published_standalone).length}
        lessonOnlyCount={customGames.filter((g) => g.is_active && !g.is_published_standalone).length}
        onNewGame={() => handleOpenCreate("match")}
      />

      {/* Mis Actividades */}
      <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Estado de mis actividades">
            <span className="text-xs font-semibold text-slate-400">Mostrar</span>
            <div className="inline-flex items-center gap-1 rounded-xl border border-border-default bg-card p-1">
              <button
                type="button"
                aria-pressed={!showArchived}
                onClick={() => setShowArchived(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-mint-brand ${!showArchived ? "bg-emerald-brand text-canvas" : "text-slate-400 hover:text-white"}`}
              >
                Activos
              </button>
              <button
                type="button"
                aria-pressed={showArchived}
                onClick={() => setShowArchived(true)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-mint-brand ${showArchived ? "bg-emerald-brand text-canvas" : "text-slate-400 hover:text-white"}`}
              >
                Archivados
                <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${showArchived ? "bg-black/15" : "bg-canvas text-slate-300"}`}>
                  {customGames.filter((g) => !g.is_active).length}
                </span>
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Tus Actividades Personalizadas</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-mint-brand/20 text-mint-brand border border-mint-brand/40">
                {visibleGames.length} {visibleGames.length === 1 ? "guardada" : "guardadas"}
              </span>
            </h3>
            {!showArchived && (
              <CatalogModeToggle
                mode={catalogMode}
                onModeChange={setCatalogMode}
                ariaLabel="Vista de mis actividades"
              />
            )}
          </div>

          {visibleGames.length === 0 ? (
            <div className="p-8 rounded-2xl bg-card border border-border-default text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-mint-brand/10 text-mint-brand flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">{showArchived ? "No tienes actividades archivadas" : "No tienes actividades activas"}</h4>
              <p className="text-xs text-slate-muted max-w-md mx-auto">
                Crea tu primera dinámica pedagógica con vocabulario propio o deriva una desde las plantillas base del catálogo.
              </p>
              <button
                type="button"
                onClick={() => handleOpenCreate("match")}
                className="px-4 py-2 rounded-xl bg-emerald-brand text-canvas font-bold text-xs hover:bg-mint-brand transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-glow-emerald"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Crear Primera Actividad</span>
              </button>
            </div>
          ) : catalogMode === CATALOG_MODE.ORDER ? (
            <GamesOrderList
              games={visibleGames}
              publishedEntityLabel="juegos tuyos"
              groupByDestination
              onSave={handleReorderGames}
              onSaved={() => setCatalogMode(CATALOG_MODE.GRID)}
              onCancel={() => setCatalogMode(CATALOG_MODE.GRID)}
            />
          ) : showArchived ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {visibleGames.map((game) => (
                <GamificationCustomCard
                  key={game.id}
                  game={game}
                  orderPosition={orderPositionById[game.id]}
                  onPlayTest={(g) => setActiveSandboxGame(g)}
                  onEdit={handleOpenEdit}
                  onDelete={handleRequestDeleteGame}
                  onRestore={handleRequestRestoreGame}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {standaloneGames.length > 0 &&
                renderGamesSection(
                  "Para el aula (Desafíos en la app)",
                  "Estas actividades se muestran en la pestaña Desafíos del aula asignada.",
                  standaloneGames,
                  <Users className="w-4 h-4" />,
                  "bg-emerald-brand/15 text-emerald-brand border-emerald-brand/25"
                )}
              {lessonOnlyGames.length > 0 &&
                renderGamesSection(
                  "Solo en lecciones",
                  "Estas actividades aparecen dentro de la lección donde las vinculás, no en Desafíos.",
                  lessonOnlyGames,
                  <BookOpen className="w-4 h-4" />,
                  "bg-amber-500/15 text-amber-300 border-amber-500/25"
                )}
            </div>
          )}
        </div>

      {/* Modal de Sandbox Jugable */}
      {activeSandboxGame && (
        <GameSandboxModal
          game={activeSandboxGame}
          onClose={() => setActiveSandboxGame(null)}
        />
      )}

      {/* Modal de Confirmación de Eliminación */}
      {pendingDeleteGame && (
        <DeleteGameModal
          game={pendingDeleteGame}
          onConfirm={handleConfirmDeleteGame}
          onClose={() => setPendingDeleteGame(null)}
        />
      )}

      {/* Modal de Confirmación de Restauración */}
      {pendingRestoreGame && (
        <ConfirmActionModal
          isOpen
          title="Restaurar actividad"
          entityLabel={pendingRestoreGame.title}
          description="La actividad volverá a estar disponible para los alumnos y para nuevas lecciones. Se conservará su historial de progreso."
          confirmLabel="Restaurar actividad"
          submittingLabel="Restaurando..."
          variant={CONFIRM_ACTION_VARIANT.SUCCESS}
          isSubmitting={isRestoring}
          errorMsg={restoreError}
          onClose={() => {
            if (!isRestoring) {
              setPendingRestoreGame(null);
              setRestoreError(null);
            }
          }}
          onConfirm={handleConfirmRestoreGame}
        />
      )}
    </div>
  );
}
