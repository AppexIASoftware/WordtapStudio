"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles, Plus } from "lucide-react";
import { GameModeItem } from "@/features/games/types";
import { mapGlobalGameToModeItem } from "../hooks/use-teacher-games";
import { ToastNotification } from "@/components/ui/toast-notification";
import { TeacherGameDTO, ReorderTeacherGameItemPayload } from "@/services/api/types";
import {
  getTeacherGamesApi,
  getTeacherGlobalGamesApi,
  createTeacherGameApi,
  updateTeacherGameApi,
  deleteTeacherGameApi,
  getReviewCalibrationApi,
  saveReviewCalibrationApi,
  reorderTeacherGamesApi,
  ReviewCalibrationDTO,
} from "@/services/api/games";

import { GamificationHeader } from "../components/gamification-header";
import {
  GamificationFilterBar,
  GamificationFilter,
} from "../components/gamification-filter-bar";
import { GamificationArchetypeCard } from "../components/gamification-archetype-card";
import { GamificationCustomCard } from "../components/gamification-custom-card";
import { GamesOrderList } from "../components/order-list";
import { CatalogModeToggle, CATALOG_MODE, type CatalogMode } from "@/components/ui/catalog-mode-toggle";
import { buildTierPositionById } from "@/features/courses/utils/catalog-order";
import { SupermemoSimulator } from "../components/supermemo-simulator";
import { GameCreationWorkspace } from "../components/game-creation-workspace";
import { GameSandboxModal } from "../components/game-sandbox-modal";
import { DeleteGameModal } from "../components/delete-game-modal";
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

  const [baseGames, setBaseGames] = useState<GameModeItem[]>([]);
  const [customGames, setCustomGames] = useState<TeacherGameDTO[]>([]);
  const [catalogMode, setCatalogMode] = useState<CatalogMode>(CATALOG_MODE.GRID);
  const [reviewCalibration, setReviewCalibration] = useState<ReviewCalibrationDTO | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const [activeFilter, setActiveFilter] = useUrlParam<GamificationFilter>(
    "tab",
    ["custom", "archetypes", "simulator"],
    "custom"
  );

  const [activeSandboxGame, setActiveSandboxGame] = useState<GameModeItem | TeacherGameDTO | null>(null);
  const [pendingDeleteGame, setPendingDeleteGame] = useState<TeacherGameDTO | null>(null);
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
        const [customRes, globalRes, calRes] = await Promise.all([
          getTeacherGamesApi(),
          getTeacherGlobalGamesApi(),
          getReviewCalibrationApi(),
        ]);
        if (!cancelled && customRes.data && Array.isArray(customRes.data)) {
          setCustomGames(customRes.data);
        }
        if (!cancelled && globalRes.data && Array.isArray(globalRes.data)) {
          setBaseGames(globalRes.data.map(mapGlobalGameToModeItem));
        }
        if (!cancelled && calRes.data) {
          setReviewCalibration(calRes.data);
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
    triggerToast("Actividad eliminada correctamente");
    await fetchCustomGames();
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

  const showCustom = activeFilter === "custom";
  const visibleGames = customGames.filter((game) => showArchived ? !game.is_active : game.is_active);
  const orderPositionById = buildTierPositionById(visibleGames, (game) => game.is_active);
  const showArchetypes = activeFilter === "archetypes";
  const showSimulator = activeFilter === "simulator";

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <ToastNotification message={toastMessage} variant="emerald" />

      {/* Cabecera y KPIs */}
      <GamificationHeader
        customGamesCount={customGames.length}
        onNewGame={() => handleOpenCreate("match")}
      />

      {/* Selector de Pestañas */}
      <GamificationFilterBar
        activeFilter={activeFilter}
        onChangeFilter={(filter) =>
          setActiveFilter(filter, { clear: ["view", "gameId", "archetype"] })
        }
        customCount={customGames.length}
      />

      {/* Pestaña: Mis Actividades en Base de Datos */}
      {showCustom && (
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
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Tus Actividades Personalizadas</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-mint-brand/20 text-mint-brand border border-mint-brand/40">
                {visibleGames.length} {visibleGames.length === 1 ? "guardada" : "guardadas"}
              </span>
            </h3>
          </div>

          {!showArchived && (
            <CatalogModeToggle
              mode={catalogMode}
              onModeChange={setCatalogMode}
              ariaLabel="Vista de mis actividades"
            />
          )}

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
              onSave={handleReorderGames}
              onSaved={() => setCatalogMode(CATALOG_MODE.GRID)}
              onCancel={() => setCatalogMode(CATALOG_MODE.GRID)}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {visibleGames.map((game) => (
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
          )}
        </div>
      )}

      {/* Pestaña: Plantillas de Demostración del Catálogo */}
      {showArchetypes && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">
                Plantillas & Arquetipos Base de Demostración
              </h3>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Demo
              </span>
            </div>
            <span className="text-xs text-slate-subtle">
              Modelos listos para derivar y personalizar con vocabulario real
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {baseGames.map((game) => (
              <GamificationArchetypeCard
                key={game.id}
                game={game}
                onPlayTest={(g) => setActiveSandboxGame(g)}
                onCreateDerived={(arch) => handleOpenCreate(arch)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Calibrador SuperMemo (SM-2) */}
      {showSimulator && (
        <div className="pt-2">
          <SupermemoSimulator
            initialConfig={reviewCalibration}
            onSaveConfig={async (ease_factor, quality, repetitions) => {
              const res = await saveReviewCalibrationApi({ ease_factor, quality, repetitions });
              if (res.error || !res.data) {
                triggerToast(res.error || "No se pudo guardar la calibración pedagógica.");
                return false;
              }
              setReviewCalibration(res.data);
              triggerToast("¡Parámetros pedagógicos calibrados y guardados en el servidor!");
              return true;
            }}
          />
        </div>
      )}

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
    </div>
  );
}
