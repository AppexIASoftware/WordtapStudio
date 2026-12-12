export const DIFF_CHANGE_KIND = {
  ADDED: "added",
  REMOVED: "removed",
  EDITED: "edited",
  REORDERED: "reordered",
  COURSE: "course",
  GENERIC: "generic",
} as const;

export type DiffChangeKind =
  (typeof DIFF_CHANGE_KIND)[keyof typeof DIFF_CHANGE_KIND];

export interface DescribedDiffChange {
  kind: DiffChangeKind;
  lesson?: string;
  title: string;
  detail?: string;
}

interface CardPayloadShape {
  en?: string;
  es?: string;
}

/** Turns a builder card payload (JSON stored in content_text) into `en (es)`. */
export function cleanCardLabel(raw: string): string {
  const text = raw.trim();
  if (text.startsWith("{")) {
    try {
      const parsed = JSON.parse(text) as CardPayloadShape;
      const en = parsed.en?.trim();
      if (en) {
        const es = parsed.es?.trim();
        return es && es !== en ? `${en} (${es})` : en;
      }
    } catch {
      // fall through to plain text
    }
  }
  return text;
}

/** Replaces any embedded builder JSON object inside a diff string with its readable label. */
export function cleanEmbeddedJson(text: string): string {
  const start = text.indexOf('{"en"');
  if (start === -1) return text;
  const end = text.lastIndexOf("}");
  if (end <= start) return text;
  const readable = cleanCardLabel(text.slice(start, end + 1));
  return `${text.slice(0, start)}${readable}${text.slice(end + 1)}`;
}

function stripQuotes(value: string): string {
  return value.trim().replace(/^'|'$/g, "");
}

function quotedBetween(text: string): string {
  const first = text.indexOf("'");
  const last = text.lastIndexOf("'");
  if (first === -1 || last <= first) return text.trim();
  return text.slice(first + 1, last);
}

/**
 * Parses one backend `fields_changed` entry into a presenter-friendly change:
 * kind for color/icon, owning lesson when applicable, a short title and an
 * optional before → after detail. Legacy entries containing raw builder JSON
 * are cleaned so reviewers never see object dumps.
 */
export function describeDiffChange(raw: string): DescribedDiffChange {
  const text = cleanEmbeddedJson(raw.trim());

  const newLesson = text.match(/^Lección nueva: '(.+?)'(?: \(\+(\d+) tarjetas\))?$/);
  if (newLesson) {
    return {
      kind: DIFF_CHANGE_KIND.ADDED,
      title: `Lección nueva: ${newLesson[1]}`,
      detail: newLesson[2] ? `+${newLesson[2]} tarjetas` : undefined,
    };
  }

  const removedLesson = text.match(/^Lección eliminada: '(.+?)'$/);
  if (removedLesson) {
    return {
      kind: DIFF_CHANGE_KIND.REMOVED,
      title: `Lección eliminada: ${removedLesson[1]}`,
    };
  }

  const lessonPrefix = text.match(/^Lección '(.+?)': (.+)$/);
  if (lessonPrefix) {
    const lesson = lessonPrefix[1];
    const rest = lessonPrefix[2];

    const addedCard = rest.match(/^\+\s*tarjeta\s+(.+)$/);
    if (addedCard) {
      return {
        kind: DIFF_CHANGE_KIND.ADDED,
        lesson,
        title: `Tarjeta agregada: ${cleanCardLabel(quotedBetween(addedCard[1]))}`,
      };
    }
    const removedCard = rest.match(/^-\s*tarjeta\s+(.+)$/);
    if (removedCard) {
      return {
        kind: DIFF_CHANGE_KIND.REMOVED,
        lesson,
        title: `Tarjeta eliminada: ${cleanCardLabel(quotedBetween(removedCard[1]))}`,
      };
    }
    const editedCard = rest.match(/^tarjeta editada\s+(.+)$/);
    if (editedCard) {
      return {
        kind: DIFF_CHANGE_KIND.EDITED,
        lesson,
        title: `Tarjeta modificada: ${cleanCardLabel(quotedBetween(editedCard[1]))}`,
      };
    }
    const reorderedCard = rest.match(/^tarjeta reordenada\s+(.+)$/);
    if (reorderedCard) {
      return {
        kind: DIFF_CHANGE_KIND.REORDERED,
        lesson,
        title: `Tarjeta reordenada: ${cleanCardLabel(quotedBetween(reorderedCard[1]))}`,
      };
    }
    const renamed = rest.match(/^título '(.+?)' -> '(.+?)'$/);
    if (renamed) {
      return {
        kind: DIFF_CHANGE_KIND.EDITED,
        lesson,
        title: "Título de la lección",
        detail: `${renamed[1]} → ${renamed[2]}`,
      };
    }
    const reordered = rest.match(/^orden (\d+) -> (\d+)$/);
    if (reordered) {
      return {
        kind: DIFF_CHANGE_KIND.REORDERED,
        lesson,
        title: "Orden de la lección",
        detail: `${reordered[1]} → ${reordered[2]}`,
      };
    }
    if (rest === "descripción actualizada") {
      return { kind: DIFF_CHANGE_KIND.EDITED, lesson, title: "Descripción de la lección actualizada" };
    }
    const inventoryCard = rest.match(/^tarjeta '(.+)'$/);
    if (inventoryCard) {
      return {
        kind: DIFF_CHANGE_KIND.GENERIC,
        lesson,
        title: `Tarjeta enviada: ${cleanCardLabel(inventoryCard[1])}`,
      };
    }
    if (rest === "sin tarjetas") {
      return { kind: DIFF_CHANGE_KIND.GENERIC, lesson, title: "Sin tarjetas" };
    }
    return { kind: DIFF_CHANGE_KIND.GENERIC, lesson, title: rest };
  }

  const scalarChange = text.match(/^([^:]+): '?(.+?)'?(?: -> '?(.+?)'?)?$/);
  if (scalarChange && ["Título", "Nivel", "Precio", "Tier"].includes(scalarChange[1].trim())) {
    const field = scalarChange[1].trim();
    const from = stripQuotes(scalarChange[2]);
    const to = scalarChange[3] ? stripQuotes(scalarChange[3]) : undefined;
    return {
      kind: DIFF_CHANGE_KIND.COURSE,
      title: field,
      detail: to ? `${from} → ${to}` : from,
    };
  }

  if (
    text === "Descripción actualizada" ||
    text === "Portada actualizada" ||
    text === "Categoría temática actualizada"
  ) {
    return { kind: DIFF_CHANGE_KIND.COURSE, title: text };
  }

  return { kind: DIFF_CHANGE_KIND.GENERIC, title: text };
}
