export interface VaultItemEditorMetadata {
  example: string;
  note: string;
  category: string;
  /** Null cuando el ítem no trae tags parseables (el editor conserva el texto actual). */
  tags: string[] | null;
  noteType: "bulb" | "pin";
}

/** Lee los campos de edición guardados en el JSON `metadata` de un ítem del Vault. */
export function parseVaultItemEditorMetadata(
  metadata: string | undefined | null,
  explanation: string
): VaultItemEditorMetadata {
  const result: VaultItemEditorMetadata = {
    example: "",
    note: explanation,
    category: "",
    tags: null,
    noteType: "bulb",
  };
  if (!metadata) return result;
  try {
    const parsed = JSON.parse(metadata);
    if (parsed.example) result.example = parsed.example;
    if (parsed.note || parsed.trap) result.note = parsed.note || parsed.trap;
    if (parsed.category) result.category = parsed.category;
    if (Array.isArray(parsed.tags)) result.tags = parsed.tags;
    if (parsed.noteType === "pin") result.noteType = "pin";
  } catch {
    // ignorar JSON malformado
  }
  return result;
}

export function createMetadata(example: string, note: string, category: string, tagsInput: string, noteType: "bulb" | "pin"): string {
  const tags = tagsInput.split(",").map((tag) => tag.trim().toLowerCase()).filter((tag) => tag.length > 0);
  return JSON.stringify({
    example: example.trim(),
    note: note.trim(),
    category: category.trim(),
    tags: tags.length > 0 ? tags : undefined,
    noteType,
  });
}
