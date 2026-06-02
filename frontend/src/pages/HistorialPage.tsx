import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Filter, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import { AppHeader } from "../components/AppHeader";
import { ApiError } from "../services/api";
import { diagnosticosService, type HistorialFilters } from "../services/diagnosticos";
import { fetchDiseases } from "../services/diseases";
import type { Disease } from "../types/disease";
import type { DiagnosticoListResponse } from "../types/diagnostico";

const PAGE_SIZE = 15;

export function HistorialPage() {
  const [data, setData] = useState<DiagnosticoListResponse | null>(null);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [disease, setDisease] = useState("");
  const [lote, setLote] = useState("");
  const [aptitude, setAptitude] = useState("");

  useEffect(() => {
    fetchDiseases().then(setDiseases).catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const filters: HistorialFilters = {
      page,
      pageSize: PAGE_SIZE,
      disease: disease || undefined,
      lote: lote.trim() || undefined,
      aptitude: (aptitude as "apto" | "no_apto") || undefined,
    };
    diagnosticosService
      .list(filters)
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Error al cargar el historial");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, disease, lote, aptitude]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function resetToFirstPage<T>(setter: (v: T) => void) {
    return (v: T) => {
      setPage(1);
      setter(v);
    };
  }

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="font-display text-2xl font-bold text-text-primary mb-6">Historial de diagnósticos</h1>

        {/* Filtros */}
        <div className="bg-white border border-border rounded-2xl p-4 card-shadow mb-6 flex flex-wrap items-end gap-4">
          <div className="flex items-center gap-2 text-text-muted text-sm">
            <Filter className="w-4 h-4" /> Filtros
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Enfermedad</label>
            <select
              value={disease}
              onChange={(e) => resetToFirstPage(setDisease)(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg bg-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todas</option>
              {diseases.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Lote</label>
            <input
              value={lote}
              onChange={(e) => resetToFirstPage(setLote)(e.target.value)}
              placeholder="L-001"
              className="px-3 py-2 border border-border rounded-lg bg-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Aptitud</label>
            <select
              value={aptitude}
              onChange={(e) => resetToFirstPage(setAptitude)(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg bg-surface-alt text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todas</option>
              <option value="apto">Apto</option>
              <option value="no_apto">No apto</option>
            </select>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 mb-6">
            {error}
          </div>
        )}

        <section className="bg-white border border-border rounded-2xl card-shadow overflow-hidden">
          {loading ? (
            <p className="p-6 text-text-muted text-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Cargando…
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-surface-alt text-left text-text-muted text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Imagen</th>
                  <th className="px-5 py-3">Enfermedad dominante</th>
                  <th className="px-5 py-3">Confianza</th>
                  <th className="px-5 py-3">Lote / Parcela</th>
                  <th className="px-5 py-3">Aptitud</th>
                  <th className="px-5 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((it) => (
                  <tr key={it.image_id} className="border-t border-border hover:bg-surface-alt">
                    <td className="px-5 py-3">
                      <Link to={`/diagnostico/${it.image_id}`} className="text-primary hover:text-primary-light font-medium truncate inline-block max-w-[180px]">
                        {it.original_filename}
                      </Link>
                    </td>
                    <td className="px-5 py-3">{it.dominant_disease_name ?? "—"}</td>
                    <td className="px-5 py-3 tabular-nums">
                      {it.max_confidence != null ? `${Math.round(it.max_confidence * 100)}%` : "—"}
                    </td>
                    <td className="px-5 py-3 text-text-muted">
                      {[it.lote, it.parcela].filter(Boolean).join(" · ") || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-medium border ${
                          it.aptitude === "apto"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {it.aptitude === "apto" ? "Apto" : "No apto"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-text-muted">
                      {new Date(it.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {data && data.items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-text-muted">
                      No hay diagnósticos que coincidan con los filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </section>

        {/* Paginación */}
        {data && data.total > 0 && (
          <div className="flex items-center justify-between mt-4 text-sm text-text-muted">
            <span>
              {data.total} diagnóstico(s) · página {data.page} de {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-white disabled:opacity-50 hover:bg-surface-alt"
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-white disabled:opacity-50 hover:bg-surface-alt"
              >
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
