"use client";

import { useState, useEffect } from "react";
import { Loader2, Trash2, Edit3 } from "lucide-react";
import { Course } from "@/features/courses/types";
import { getVaultCategoriesApi, ApiVaultCategory } from "@/services/api";
import { PricingTierFields, CourseAccessTier, MIN_TEACHER_COURSE_PRICE, resolveInitialCourseTier } from "./pricing-tier-fields";
import { SortOrderField, resolveSortOrderValidation, type OccupiedOrder } from "./sort-order-field";
import { NewCategoryModal } from "@/features/vault/components/new-category-modal";
import { CategoryCombobox } from "@/features/vault/components/category-combobox";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";
import { AutoResizeTextarea } from "@/components/ui/auto-resize-textarea";

interface EditCourseModalProps {
  isOpen: boolean;
  course: Course;
  isAdmin?: boolean;
  canCreateCategory?: boolean;
  occupiedOrders?: OccupiedOrder[];
  canEditSortOrder?: boolean;
  onClose: () => void;
  onSave: (updated: {
    title: string;
    description?: string;
    level: string;
    categoryId?: string | null;
    price: number;
    tier?: CourseAccessTier;
    sourceLang?: string;
    targetLang?: string;
    sortOrder?: number;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function EditCourseModal({
  isOpen,
  course,
  isAdmin = false,
  canCreateCategory = false,
  occupiedOrders,
  canEditSortOrder,
  onClose,
  onSave,
  onDelete,
}: EditCourseModalProps) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description || "");
  const [level, setLevel] = useState(course.level || "A1");
  const [categoryId, setCategoryId] = useState(course.categoryId || "");
  const [categories, setCategories] = useState<ApiVaultCategory[]>([]);
  const [categoryLoadError, setCategoryLoadError] = useState<string | null>(null);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [sourceLang, setSourceLang] = useState(course.sourceLang || "es");
  const [targetLang, setTargetLang] = useState(course.targetLang || "en");
  const [accessTier, setAccessTier] = useState<CourseAccessTier>(
    resolveInitialCourseTier(course.tier, isAdmin)
  );
  const [price, setPrice] = useState(course.price || 19.99);
  const [sortOrder, setSortOrder] = useState(String(course.sortOrder ?? 0));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [newCategoryInitialName, setNewCategoryInitialName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    (async () => {
      setCategoriesLoading(true);
      setCategories([]);
      setCategoryLoadError(null);
      try {
        const res = await getVaultCategoriesApi();
        if (!active) return;
        if (res.error || !res.data) setCategoryLoadError("No se pudieron cargar las categorías. Cerrá y volvé a intentar.");
        else setCategories(res.data);
      } catch {
        if (active) setCategoryLoadError("No se pudieron cargar las categorías. Cerrá y volvé a intentar.");
      } finally {
        if (active) setCategoriesLoading(false);
      }
    })();
    return () => { active = false; };
  }, [isOpen]);

  const editKey = `${isOpen}:${course.id}`;
  const [prevEditKey, setPrevEditKey] = useState(editKey);
  if (prevEditKey !== editKey) {
    setPrevEditKey(editKey);
    setTitle(course.title);
    setDescription(course.description || "");
    setLevel(course.level || "A1");
    setCategoryId(course.categoryId || "");
    setSourceLang(course.sourceLang || "es");
    setTargetLang(course.targetLang || "en");
    setAccessTier(
      isAdmin
        ? course.tier === "subscription"
          ? "subscription"
          : "free"
        : course.tier === "subscription"
        ? "subscription"
        : "course"
    );
    setPrice(course.price || 20.00);
    setSortOrder(String(course.sortOrder ?? 0));
    setError(null);
  }

  const initialTier = resolveInitialCourseTier(course.tier, isAdmin);
  const showSortOrderField = canEditSortOrder ?? isAdmin;
  const { parsedSortOrder, sortOrderError } = resolveSortOrderValidation({
    enabled: showSortOrderField,
    value: sortOrder,
    occupiedOrders,
    courseId: course.id,
    accessTier,
  });
  const changedLabels: string[] = [];
  if (title.trim() !== course.title.trim()) changedLabels.push("Título");
  if (description !== (course.description || "")) changedLabels.push("Descripción");
  if (level !== (course.level || "A1")) changedLabels.push("Nivel");
  if (categoryId !== (course.categoryId || "")) changedLabels.push("Categoría");
  if (accessTier !== initialTier) changedLabels.push("Modelo de acceso");
  if (price !== (course.price || 19.99)) changedLabels.push("Precio");
  if (sourceLang !== (course.sourceLang || "es")) changedLabels.push("Idioma de origen");
  if (targetLang !== (course.targetLang || "en")) changedLabels.push("Idioma de destino");
  if (showSortOrderField && Number.isInteger(parsedSortOrder) && parsedSortOrder !== (course.sortOrder ?? 0)) changedLabels.push("Orden en la app");
  const isDirty = changedLabels.length > 0;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("El título del curso es obligatorio.");
      return;
    }
    if (!isDirty || sortOrderError || categoriesLoading || categoryLoadError) return;
    setShowSaveConfirm(true);
  };

  const executeSave = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle || categoryLoadError || categoriesLoading) return;
    if (sortOrderError) {
      setError(sortOrderError);
      return;
    }

    if (!isAdmin && accessTier === "course" && price < MIN_TEACHER_COURSE_PRICE) {
      setError(`La tarifa mínima fijada por la administración es S/ ${MIN_TEACHER_COURSE_PRICE.toFixed(2)} PEN.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSave({
        title: cleanTitle,
        description: description.trim() || undefined,
        level,
        categoryId: categoryId || null,
        price: !isAdmin && accessTier === "course" ? price : 0,
        tier: isAdmin ? (accessTier === "subscription" ? "subscription" : "free") : accessTier,
        sourceLang,
        targetLang,
        sortOrder: showSortOrderField ? parsedSortOrder : undefined,
      });
      setShowSaveConfirm(false);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al actualizar el curso");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRequest = () => {
    setDeleteError(null);
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!onDelete) return;

    setIsDeleting(true);
    setDeleteError(null);
    try {
      await onDelete();
      setShowDeleteConfirm(false);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error al eliminar el curso";
      setDeleteError(message);
      setError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-card border border-border-default rounded-3xl p-5 max-w-4xl w-full space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-border-default pb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-brand/10 text-emerald-brand">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Editar Configuración del Curso</span>
                {isAdmin && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Admin
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-muted">
                Ajusta los metadatos, categoría y modelo de acceso
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-muted hover:text-white text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="md:grid md:grid-cols-2 md:gap-5 items-start">
            {/* Columna izquierda */}
            <div className="space-y-2.5">
              {/* Título */}
              <div>
                <label className="text-[11px] font-mono text-slate-subtle block mb-1">
                  Título del Curso *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand"
                />
              </div>

              {/* Categoría Temática del Curso (Combobox con buscador y quick-create) */}
              <div>
                <label className="text-[11px] font-mono text-slate-subtle block mb-1">
                  Categoría Temática
                </label>
                {categoryLoadError && <p className="text-xs text-rose-400 mb-1.5" role="alert">{categoryLoadError}</p>}
                <CategoryCombobox
                  value={categoryId}
                  disabled={categoriesLoading || Boolean(categoryLoadError)}
                  categories={categories}
                  onChange={setCategoryId}
                  onCreateNew={canCreateCategory ? (name) => {
                    setNewCategoryInitialName(name || "");
                    setIsNewCategoryModalOpen(true);
                  } : undefined}
                />
              </div>

              {/* Nivel e Idiomas en 2 columnas pequeñas */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-mono text-slate-subtle block mb-1">
                    Nivel Pedagógico (CEFR)
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand"
                  >
                    <option value="A1">A1 - Principiante</option>
                    <option value="A2">A2 - Elemental</option>
                    <option value="B1">B1 - Intermedio</option>
                    <option value="B2">B2 - Intermedio Alto</option>
                    <option value="C1">C1 - Avanzado</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-subtle block mb-1">
                    Par de Idiomas
                  </label>
                  <select
                    value={`${targetLang}_${sourceLang}`}
                    onChange={(e) => {
                      const [t, s] = e.target.value.split("_");
                      setTargetLang(t);
                      setSourceLang(s);
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand"
                  >
                    <option value="en_es">Inglés (para hispanohablantes)</option>
                    <option value="pt_es">Portugués (para hispanohablantes)</option>
                    <option value="fr_es">Francés (para hispanohablantes)</option>
                    <option value="es_en">Español (para angloparlantes)</option>
                  </select>
                </div>
              </div>

              {/* Descripción / Enfoque pedagógico (textarea compacto de 2-3 filas) */}
              <div>
                <label className="text-[11px] font-mono text-slate-subtle block mb-1">
                  Descripción &amp; Objetivo Pedagógico
                </label>
                <AutoResizeTextarea
                  minHeight={52}
                  placeholder="Breve resumen de las competencias que desarrollará el estudiante..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand resize-none"
                />
              </div>

              {showSortOrderField && (
                <SortOrderField
                  value={sortOrder}
                  onChange={setSortOrder}
                  error={sortOrderError}
                  disabled={isSubmitting}
                />
              )}
            </div>

            {/* Columna derecha: Bloque de Modelo de Acceso & Tarifa */}
            <div className="mt-3 md:mt-0">
              <PricingTierFields
                isAdmin={isAdmin}
                accessTier={accessTier}
                onAccessTierChange={setAccessTier}
                price={price}
                onPriceChange={setPrice}
              />
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex items-center justify-between pt-2.5 border-t border-border-default">
            {onDelete ? (
              <button
                type="button"
                onClick={handleDeleteRequest}
                disabled={isDeleting || isSubmitting}
                className="px-3 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Eliminar Curso</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs rounded-xl border border-border-default text-slate-muted hover:text-white cursor-pointer font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  !isDirty ||
                  !title.trim() ||
                  Boolean(sortOrderError) ||
                  categoriesLoading ||
                  Boolean(categoryLoadError) ||
                  (!isAdmin && accessTier === "course" && price < MIN_TEACHER_COURSE_PRICE)
                }
                className={`px-5 py-2 text-xs rounded-xl font-bold transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5 ${
                  accessTier === "subscription"
                    ? "bg-amber-500 text-black hover:bg-amber-400"
                    : "bg-emerald-brand text-canvas hover:bg-mint-brand shadow-glow-emerald"
                }`}
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Guardar Cambios</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Modal para Crear Nueva Categoría Temática al instante */}
      <NewCategoryModal
        isOpen={isNewCategoryModalOpen}
        initialName={newCategoryInitialName}
        onClose={() => setIsNewCategoryModalOpen(false)}
        onCreated={(newCat) => {
          setCategories((prev) => [...prev, newCat]);
          setCategoryId(newCat.id);
        }}
      />

      <ConfirmActionModal
        isOpen={showDeleteConfirm}
        title="Eliminar curso"
        entityLabel={course.title}
        description="Se eliminará este curso y todo su contenido (lecciones, tarjetas y actividades vinculadas). Esta acción no se puede deshacer."
        confirmLabel="Eliminar curso"
        submittingLabel="Eliminando..."
        variant={CONFIRM_ACTION_VARIANT.DESTRUCTIVE}
        isSubmitting={isDeleting}
        errorMsg={deleteError}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
      />

      <ConfirmActionModal
        isOpen={showSaveConfirm}
        title="Guardar cambios del curso"
        entityLabel={course.title}
        description={`Se actualizarán los siguientes campos: ${changedLabels.join(", ")}.`}
        confirmLabel="Guardar cambios"
        submittingLabel="Guardando..."
        variant={CONFIRM_ACTION_VARIANT.SUCCESS}
        isSubmitting={isSubmitting}
        errorMsg={error}
        onClose={() => setShowSaveConfirm(false)}
        onConfirm={executeSave}
      />
    </div>
  );
}
