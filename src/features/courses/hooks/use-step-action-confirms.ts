"use client";

import { useState } from "react";
import type { LessonItem } from "@/features/courses/types";

interface UseStepActionConfirmsOptions {
  stepForm: LessonItem;
  onDeleteStep: (id: string) => void;
  onSaveStep: () => void;
  isSavingStep?: boolean;
  isStepDirty?: boolean;
}

/** Estados y handlers de confirmación para borrar/guardar la tarjeta en edición. */
export function useStepActionConfirms({
  stepForm,
  onDeleteStep,
  onSaveStep,
  isSavingStep = false,
  isStepDirty = false,
}: UseStepActionConfirmsOptions) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeletingStep, setIsDeletingStep] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const handleDeleteRequest = () => {
    setDeleteError(null);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDeleteStep = async () => {
    setIsDeletingStep(true);
    setDeleteError(null);
    try {
      await onDeleteStep(stepForm.id);
      setShowDeleteConfirm(false);
    } catch {
      setDeleteError("No se pudo eliminar la tarjeta. Intentá de nuevo.");
    } finally {
      setIsDeletingStep(false);
    }
  };

  const handleSaveRequest = () => {
    if (!isStepDirty || isSavingStep) return;
    setShowSaveConfirm(true);
  };

  const handleConfirmSaveStep = async () => {
    await onSaveStep();
    setShowSaveConfirm(false);
  };

  return {
    showDeleteConfirm,
    isDeletingStep,
    deleteError,
    showSaveConfirm,
    handleDeleteRequest,
    handleConfirmDeleteStep,
    handleSaveRequest,
    handleConfirmSaveStep,
    closeDeleteConfirm: () => setShowDeleteConfirm(false),
    closeSaveConfirm: () => setShowSaveConfirm(false),
  };
}
