"use client";

import { useState } from "react";
import type { ApiVaultItem } from "@/services/api";

interface VaultDeleteMutation {
  mutateAsync: (id: string) => Promise<unknown>;
  isPending: boolean;
}

/** Confirmación de borrado de un término del Vault (banco oficial o privado). */
export function useVaultDeleteConfirm(deleteMutation: VaultDeleteMutation) {
  const [pendingItem, setPendingItem] = useState<ApiVaultItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const requestDelete = (items: ApiVaultItem[], id: string) => {
    const target = items.find((item) => item.id === id);
    if (target) {
      setDeleteError(null);
      setPendingItem(target);
    }
  };

  const confirmDelete = async () => {
    if (!pendingItem) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(pendingItem.id);
      setPendingItem(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : "Error al eliminar el término");
    }
  };

  const cancelDelete = () => setPendingItem(null);

  return {
    pendingItem,
    deleteError,
    requestDelete,
    confirmDelete,
    cancelDelete,
    isDeleting: deleteMutation.isPending,
  };
}
