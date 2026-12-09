import { API_V1_URL, apiRequest } from "./client";

export const LEGAL_SLUG = {
  PRIVACY: "privacidad",
  TERMS: "terminos",
  SECURITY: "seguridad",
} as const;

export type LegalSlug = (typeof LEGAL_SLUG)[keyof typeof LEGAL_SLUG];

export const LEGAL_SLUGS: LegalSlug[] = [LEGAL_SLUG.PRIVACY, LEGAL_SLUG.TERMS, LEGAL_SLUG.SECURITY];

export function isLegalSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as string[]).includes(value);
}

export interface LegalCurrentDocument {
  slug: LegalSlug;
  version: number;
  title: string;
  published_at: string;
  body_markdown?: string;
}

export interface PublishLegalDocumentInput {
  slug: LegalSlug;
  title: string;
  body_markdown: string;
}

export interface PublishedLegalDocument {
  slug: LegalSlug;
  version: number;
  title: string;
  published_at: string;
}

// GET /api/v1/legal/current
export async function getCurrentLegalApi(): Promise<{
  data: LegalCurrentDocument[] | null;
  error: string | null;
}> {
  const res = await apiRequest<{ success?: boolean; data?: LegalCurrentDocument[] }>(
    `${API_V1_URL}/legal/current`,
    { cache: "no-store" },
  );
  if (res.error) return { data: null, error: res.error };
  return { data: Array.isArray(res.data?.data) ? res.data.data : [], error: null };
}

// POST /api/v1/admin/legal/documents
export async function publishLegalApi(input: PublishLegalDocumentInput): Promise<{
  data: PublishedLegalDocument | null;
  error: string | null;
}> {
  const res = await apiRequest<{ success?: boolean; data?: PublishedLegalDocument }>(
    `${API_V1_URL}/admin/legal/documents`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  if (res.error) return { data: null, error: res.error };
  return { data: res.data?.data ?? null, error: null };
}
