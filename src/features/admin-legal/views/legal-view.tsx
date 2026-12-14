"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  ExternalLink,
  Eye,
  FileText,
  PenLine,
  Rocket,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { ToastNotification } from "@/components/ui/toast-notification";
import {
  getCurrentLegalApi,
  publishLegalApi,
  LEGAL_SLUGS,
  type LegalCurrentDocument,
  type LegalSlug,
} from "@/services/api/legal";
import { LegalMarkdown } from "../markdown";
import { PublishConfirmModal } from "../components/publish-confirm-modal";

const SLUG_LABELS: Record<LegalSlug, string> = {
  privacidad: "Política de privacidad",
  terminos: "Términos y condiciones",
  seguridad: "Prácticas de seguridad",
};

const SLUG_ICONS: Record<LegalSlug, typeof FileText> = {
  privacidad: ShieldCheck,
  terminos: ScrollText,
  seguridad: FileText,
};

function formatPublishedDate(iso: string) {
  return new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
}

export function LegalView() {
  const [documents, setDocuments] = useState<LegalCurrentDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [slug, setSlug] = useState<LegalSlug>(LEGAL_SLUGS[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchDocuments = useCallback(async () => getCurrentLegalApi(), []);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await fetchDocuments();
    setIsLoading(false);
    if (error) {
      triggerToast(`No se pudieron cargar los documentos legales: ${error}`);
      return;
    }
    setDocuments(Array.isArray(data) ? data : []);
  }, [fetchDocuments]);

  useEffect(() => {
    let mounted = true;
    fetchDocuments().then(({ data, error }) => {
      if (!mounted) return;
      setIsLoading(false);
      if (error) {
        triggerToast(`No se pudieron cargar los documentos legales: ${error}`);
        return;
      }
      setDocuments(Array.isArray(data) ? data : []);
    });
    return () => {
      mounted = false;
    };
  }, [fetchDocuments]);

  const handlePublish = async () => {
    if (!title.trim() || !body.trim()) {
      setPublishError("Completá el título y el contenido del documento antes de publicar.");
      return;
    }
    setIsPublishing(true);
    setPublishError(null);
    const { error } = await publishLegalApi({ slug, title: title.trim(), body_markdown: body.trim() });
    setIsPublishing(false);
    if (error) {
      setPublishError(error);
      return;
    }
    setConfirmOpen(false);
    setTitle("");
    setBody("");
    setShowPreview(false);
    triggerToast(`Se publicó la nueva versión de ${SLUG_LABELS[slug]}.`);
    loadDocuments();
  };

  const selectedCurrent = documents.find((doc) => doc.slug === slug);
  const nextVersion = (selectedCurrent?.version ?? 0) + 1;
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const hasTitle = title.trim().length > 0;
  const hasBody = body.trim().length > 0;
  const canPublish = hasTitle && hasBody && !isPublishing;

  const selectDocument = (docSlug: LegalSlug) => {
    setSlug(docSlug);
    setShowPreview(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <ToastNotification message={toastMessage} variant="purple" />

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Documentos Legales</h1>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-brand/10 text-emerald-brand border border-emerald-brand/30">
              Público en /legal
            </span>
          </div>
        </div>
        <p className="mt-2 w-full text-sm text-slate-muted leading-relaxed">
          Publicá versiones de la política de privacidad, los términos y las prácticas de
          seguridad. Al publicar una nueva versión, la app la mostrará al inicio y pedirá
          aceptarla para seguir usándola: sin esa aceptación, el acceso queda bloqueado
          hasta que la persona usuaria la marque y confirme.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-4 animate-pulse">
          <div className="space-y-3">
            <div className="h-28 rounded-2xl bg-card border border-border-default" />
            <div className="h-28 rounded-2xl bg-card border border-border-default" />
            <div className="h-28 rounded-2xl bg-card border border-border-default" />
          </div>
          <div className="h-[560px] rounded-2xl bg-card border border-border-default" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
          <div className="space-y-3" role="listbox" aria-label="Documentos legales">
            {LEGAL_SLUGS.map((docSlug) => {
              const current = documents.find((doc) => doc.slug === docSlug);
              const Icon = SLUG_ICONS[docSlug];
              const isSelected = docSlug === slug;
              return (
                <button
                  key={docSlug}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectDocument(docSlug)}
                  className={`w-full text-left p-4 rounded-2xl border bg-card shadow-card-soft transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-brand/60 focus-visible:outline-none ${
                    isSelected
                      ? "border-emerald-brand/60 ring-1 ring-emerald-brand/40"
                      : "border-border-default hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                          isSelected
                            ? "bg-emerald-brand/15 text-emerald-brand"
                            : "bg-canvas text-slate-300 border border-border-default"
                        }`}
                      >
                        <Icon size={15} />
                      </span>
                      <span className="text-sm font-bold text-white leading-tight">{SLUG_LABELS[docSlug]}</span>
                    </div>
                    {current ? (
                      <span className="flex-shrink-0 rounded-full bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                        v{current.version} vigente
                      </span>
                    ) : (
                      <span className="flex-shrink-0 rounded-full bg-canvas border border-dashed border-border-default px-2 py-0.5 text-[10px] font-bold text-slate-muted">
                        Sin publicar
                      </span>
                    )}
                  </div>

                  {current ? (
                    <p className="mt-2.5 text-[11px] text-slate-muted leading-relaxed">
                      «{current.title}»
                      <br />
                      Publicada el {formatPublishedDate(current.published_at)}
                    </p>
                  ) : (
                    <p className="mt-2.5 text-[11px] text-slate-muted leading-relaxed">
                      Todavía no hay una versión publicada. La primera publicación se guardará como v1.
                    </p>
                  )}

                  <a
                    href={`/legal/${docSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-brand hover:underline"
                  >
                    <ExternalLink size={12} />
                    /legal/{docSlug}
                  </a>
                </button>
              );
            })}
            <details className="rounded-2xl border border-border-default bg-card px-4 py-3 shadow-card-soft">
              <summary className="cursor-pointer text-[11px] font-semibold text-slate-300 hover:text-white">
                Qué formato reconoce el editor
              </summary>
              <ul className="mt-2.5 space-y-1.5 font-mono text-[11px] leading-relaxed text-slate-muted">
                {[
                  "# Título principal del documento",
                  "## Sección",
                  "### Detalle dentro de una sección",
                  "- Elemento de lista (uno por línea)",
                  "- Otro elemento de lista",
                  "**Texto en negrita**",
                  "`término técnico`",
                  "[Texto visible](https://ejemplo.com/documento)",
                  "Párrafo normal: dejá una línea en blanco entre párrafos.",
                ].map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-muted">
                Los enlaces deben empezar con https://. Las tablas, imágenes, listas numeradas
                y el HTML no se interpretan: se verán como texto plano. Usá la vista previa
                para confirmar el resultado final antes de publicar.
              </p>
            </details>
          </div>

          <div className="rounded-2xl bg-card border border-border-default shadow-card-soft overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border-default">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <PenLine size={16} className="text-emerald-brand" />
                  Nueva versión de {SLUG_LABELS[slug]}
                </h2>
                <p className="mt-1 text-[11px] text-slate-muted">
                  Se publicará como{" "}
                  <span className="font-mono font-bold text-amber-300">v{nextVersion}</span>
                  {selectedCurrent
                    ? ` y reemplazará a la v${selectedCurrent.version} vigente.`
                    : " (primera publicación)."}
                </p>
              </div>

              <div className="flex items-center rounded-lg bg-canvas border border-border-default p-0.5" role="group" aria-label="Modo del editor">
                <button
                  type="button"
                  aria-pressed={!showPreview}
                  onClick={() => setShowPreview(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    !showPreview ? "bg-emerald-brand/15 text-emerald-brand" : "text-slate-muted hover:text-white"
                  }`}
                >
                  <PenLine size={12} />
                  Editar
                </button>
                <button
                  type="button"
                  aria-pressed={showPreview}
                  onClick={() => setShowPreview(true)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    showPreview ? "bg-emerald-brand/15 text-emerald-brand" : "text-slate-muted hover:text-white"
                  }`}
                >
                  <Eye size={12} />
                  Vista previa
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <label className="block max-w-md">
                <span className="block text-[11px] font-semibold text-slate-300 mb-1.5">Título visible</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`Ej.: ${SLUG_LABELS[slug]}`}
                  className="w-full bg-canvas border border-border-default rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand/50"
                />
                <span className="block mt-1.5 text-[10px] text-slate-muted">
                  Es el título que verán las personas en la página pública {`/legal/${slug}`}.
                </span>
              </label>

              {showPreview ? (
                <div className="rounded-xl bg-canvas/60 border border-border-default/80 p-5 h-[480px] overflow-y-auto">
                  {body.trim() ? (
                    <LegalMarkdown markdown={body} />
                  ) : (
                    <p className="text-xs text-slate-muted">Escribí el texto en modo edición para ver cómo se verá publicado.</p>
                  )}
                </div>
              ) : (
                <label className="block">
                  <span className="block text-[11px] font-semibold text-slate-300 mb-1.5">Texto del documento (Markdown)</span>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={20}
                    spellCheck={false}
                    placeholder={"# Política de privacidad\n\n## 1. Datos que recopilamos\n\nEscribí el documento completo acá…"}
                    className="w-full h-[480px] bg-canvas border border-border-default rounded-lg px-3.5 py-3 text-xs text-white font-mono leading-relaxed focus:border-emerald-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand/50 resize-y"
                  />
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-border-default bg-canvas/50">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                <span className={`flex items-center gap-1.5 ${hasTitle ? "text-emerald-brand" : "text-slate-muted"}`}>
                  <Check size={12} strokeWidth={3} />
                  Título {hasTitle ? "listo" : "pendiente"}
                </span>
                <span className={`flex items-center gap-1.5 ${hasBody ? "text-emerald-brand" : "text-slate-muted"}`}>
                  <Check size={12} strokeWidth={3} />
                  Texto {hasBody ? "listo" : "pendiente"}
                </span>
                <span className="text-slate-muted">
                  {body.length.toLocaleString("es")} caracteres · {wordCount.toLocaleString("es")} palabras
                </span>
              </div>
              <button
                type="button"
                disabled={!canPublish}
                onClick={() => {
                  setPublishError(null);
                  setConfirmOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors bg-emerald-brand text-canvas hover:bg-mint-brand disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-brand/60 focus-visible:outline-none"
              >
                <Rocket size={14} />
                Publicar v{nextVersion}…
              </button>
            </div>
          </div>
        </div>
      )}

      <PublishConfirmModal
        open={confirmOpen}
        slugLabel={SLUG_LABELS[slug]}
        title={title.trim()}
        isSubmitting={isPublishing}
        errorMsg={publishError}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handlePublish}
      />
    </div>
  );
}
