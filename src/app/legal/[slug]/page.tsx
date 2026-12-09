import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { API_V1_URL } from "@/services/api/client";
import {
  LEGAL_SLUGS,
  isLegalSlug,
  type LegalCurrentDocument,
  type LegalSlug,
} from "@/services/api/legal";
import { LegalMarkdown } from "@/features/admin-legal/markdown";

async function fetchCurrentLegal(): Promise<LegalCurrentDocument[]> {
  try {
    const response = await fetch(`${API_V1_URL}/legal/current?body=true`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: LegalCurrentDocument[] };
    return payload.data ?? [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) return { title: "Documento legal — Wordtap" };
  const documents = await fetchCurrentLegal();
  const doc = documents.find((item) => item.slug === slug);
  return {
    title: doc ? `${doc.title} — Wordtap` : "Documento legal — Wordtap",
    description: doc
      ? `${doc.title} (versión ${doc.version}) de Wordtap.`
      : "Documento legal de Wordtap.",
  };
}

export default async function LegalPublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();

  const documents = await fetchCurrentLegal();
  const doc = documents.find((item) => item.slug === slug);
  const typedSlug = slug as LegalSlug;

  return (
    <main className="min-h-screen bg-canvas text-white">
      <div className="mx-auto w-full max-w-3xl px-5 py-10">
        <p className="font-mono text-xs font-bold tracking-widest text-emerald-brand">WORDTAP</p>

        {doc ? (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">{doc.title}</h1>
              <span className="rounded-full border border-emerald-brand/30 bg-emerald-brand/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-brand">
                Versión {doc.version}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-muted">
              Vigente desde el{" "}
              {new Date(doc.published_at).toLocaleDateString("es", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <article className="mt-8">
              {doc.body_markdown ? (
                <LegalMarkdown markdown={doc.body_markdown} />
              ) : (
                <p className="text-sm leading-relaxed text-slate-300">
                  Este documento todavía no tiene contenido publicado.
                </p>
              )}
            </article>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">Documento en preparación</h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Estamos preparando este documento legal. Volvé a visitarnos en unos días: acá vas a encontrar
              la versión vigente apenas se publique.
            </p>
          </>
        )}

        <nav className="mt-12 flex flex-wrap gap-2 border-t border-border-default pt-6" aria-label="Documentos legales">
          {LEGAL_SLUGS.map((otherSlug) => (
            <Link
              key={otherSlug}
              href={`/legal/${otherSlug}`}
              aria-current={otherSlug === typedSlug ? "page" : undefined}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                otherSlug === typedSlug
                  ? "border-emerald-brand/50 bg-emerald-brand/10 text-emerald-brand"
                  : "border-border-default bg-card text-slate-300 hover:text-white"
              }`}
            >
              {otherSlug === "privacidad"
                ? "Política de privacidad"
                : otherSlug === "terminos"
                  ? "Términos y condiciones"
                  : "Prácticas de seguridad"}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
