import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cpu,
  Loader2,
  MapPin,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { AppHeader } from "../components/AppHeader";
import { BoundingBoxOverlay } from "../components/BoundingBoxOverlay";
import { ApiError } from "../services/api";
import { diagnosticosService } from "../services/diagnosticos";
import type { DiagnosticoRead } from "../types/diagnostico";

const SEVERITY_STYLE: Record<string, string> = {
  leve: "bg-yellow-50 text-yellow-700 border-yellow-200",
  moderado: "bg-orange-50 text-orange-700 border-orange-200",
  severo: "bg-red-50 text-red-700 border-red-200",
};

export function DiagnosticResultPage() {
  const { id } = useParams();
  const imageId = Number(id);
  const [diag, setDiag] = useState<DiagnosticoRead | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    (async () => {
      try {
        const [d, u] = await Promise.all([
          diagnosticosService.getDiagnostico(imageId),
          diagnosticosService.imageUrl(imageId),
        ]);
        if (cancelled) return;
        url = u;
        setDiag(d);
        setImageUrl(u);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Error al cargar el diagnóstico");
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageId]);

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <Link to="/historial" className="inline-flex items-center gap-2 text-text-muted hover:text-primary mb-6">
          <ArrowLeft className="w-4 h-4" /> Volver al historial
        </Link>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!diag && !error && (
          <div className="flex items-center gap-2 text-text-muted">
            <Loader2 className="w-5 h-5 animate-spin" /> Cargando diagnóstico…
          </div>
        )}

        {diag && (
          <div className="grid lg:grid-cols-5 gap-6">
            {/* Imagen con cajas */}
            <div className="lg:col-span-3">
              <div className="bg-white border border-border rounded-2xl p-4 card-shadow">
                {imageUrl ? (
                  <BoundingBoxOverlay
                    imageUrl={imageUrl}
                    width={diag.image.width}
                    height={diag.image.height}
                    predictions={diag.predictions}
                    highlightId={highlight}
                  />
                ) : (
                  <div className="aspect-video flex items-center justify-center text-text-muted">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                )}
              </div>
            </div>

            {/* Panel de resultados */}
            <div className="lg:col-span-2 space-y-4">
              {/* Aptitud */}
              <div
                className={`rounded-2xl border p-5 flex items-center gap-4 ${
                  diag.aptitude === "apto"
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                {diag.aptitude === "apto" ? (
                  <CheckCircle2 className="w-10 h-10 text-green-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-10 h-10 text-red-600 shrink-0" />
                )}
                <div>
                  <p className="font-display text-xl font-bold text-text-primary">
                    {diag.aptitude === "apto" ? "Apto" : "No apto"}
                  </p>
                  <p className="text-sm text-text-muted">
                    {diag.is_healthy
                      ? "Sin enfermedades detectadas."
                      : `${diag.predictions.length} detección(es).`}
                  </p>
                </div>
              </div>

              {/* Metadatos */}
              <div className="bg-white border border-border rounded-2xl p-5 card-shadow text-sm space-y-2">
                <div className="flex items-center gap-2 text-text-muted">
                  <Cpu className="w-4 h-4" />
                  Modelo: <span className="text-text-primary font-medium">{diag.model_name}</span>
                  {diag.mode === "stub" && (
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-xs font-medium">
                      provisional
                    </span>
                  )}
                </div>
                {diag.predictions[0]?.inference_time_ms != null && (
                  <div className="flex items-center gap-2 text-text-muted">
                    <Clock className="w-4 h-4" />
                    Inferencia: {diag.predictions[0].inference_time_ms} ms
                  </div>
                )}
                {(diag.image.lote || diag.image.parcela) && (
                  <div className="flex items-center gap-2 text-text-muted">
                    <MapPin className="w-4 h-4" />
                    {[diag.image.lote, diag.image.parcela].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>

              {/* Detecciones */}
              <div className="bg-white border border-border rounded-2xl card-shadow overflow-hidden">
                <p className="px-5 py-3 text-xs uppercase tracking-wider text-text-muted bg-surface-alt">
                  Detecciones
                </p>
                {diag.predictions.length === 0 && (
                  <p className="px-5 py-6 text-sm text-text-muted">Sin detecciones.</p>
                )}
                <ul>
                  {diag.predictions.map((p) => (
                    <li
                      key={p.id}
                      onMouseEnter={() => setHighlight(p.id)}
                      onMouseLeave={() => setHighlight(null)}
                      className="px-5 py-3 border-t border-border flex items-center justify-between gap-3 hover:bg-surface-alt"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: p.disease_color }}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-text-primary truncate">{p.disease_name}</p>
                          {p.area_pct != null && (
                            <p className="text-xs text-text-muted">Área afectada: {p.area_pct}%</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {p.severity && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-xs font-medium border ${
                              SEVERITY_STYLE[p.severity] ?? "bg-surface-alt text-text-muted border-border"
                            }`}
                          >
                            {p.severity}
                          </span>
                        )}
                        <span className="text-sm font-semibold text-text-primary tabular-nums">
                          {Math.round(p.confidence * 100)}%
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
