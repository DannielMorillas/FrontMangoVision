import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  ImageIcon,
  Loader2,
  ScanSearch,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import { AppHeader } from "../components/AppHeader";
import { useAuth } from "../hooks/AuthContext";
import { ApiError } from "../services/api";
import { diagnosticosService } from "../services/diagnosticos";
import type { DiagnosticoResumen } from "../types/diagnostico";

function StatCard({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: typeof Activity;
  label: string;
  value: string | number;
  tint: string;
}) {
  return (
    <div className="bg-white border border-border rounded-2xl p-5 card-shadow">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tint}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="font-display text-2xl font-bold text-text-primary">{value}</p>
      <p className="text-sm text-text-muted">{label}</p>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [resumen, setResumen] = useState<DiagnosticoResumen | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    diagnosticosService
      .resumen()
      .then(setResumen)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Error al cargar el resumen"))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  const maxCount = resumen
    ? Math.max(1, ...resumen.por_enfermedad.map((d) => d.count))
    : 1;

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text-primary">
              Hola, {user.first_name}
            </h1>
            <p className="text-text-muted">Resumen de diagnósticos del sistema.</p>
          </div>
          <Link
            to="/diagnostico/nuevo"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white hover:bg-primary-light font-semibold shadow-sm"
          >
            <ScanSearch className="w-5 h-5" />
            Nuevo diagnóstico
          </Link>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-text-muted">
            <Loader2 className="w-5 h-5 animate-spin" /> Cargando…
          </div>
        ) : resumen ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={ImageIcon}
                label="Diagnósticos"
                value={resumen.total_diagnosticos}
                tint="bg-primary-50 text-primary"
              />
              <StatCard
                icon={CheckCircle2}
                label="Aptos"
                value={resumen.apto}
                tint="bg-green-50 text-green-600"
              />
              <StatCard
                icon={XCircle}
                label="No aptos"
                value={resumen.no_apto}
                tint="bg-red-50 text-red-600"
              />
              <StatCard
                icon={TrendingUp}
                label="Últimos 7 días"
                value={resumen.ultimos_7_dias}
                tint="bg-amber-50 text-amber-600"
              />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Distribución por enfermedad */}
              <div className="bg-white border border-border rounded-2xl p-6 card-shadow">
                <h2 className="font-display font-bold text-text-primary mb-4">
                  Detecciones por enfermedad
                </h2>
                <div className="space-y-3">
                  {resumen.por_enfermedad.map((d) => (
                    <div key={d.slug}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-text-primary">{d.name}</span>
                        <span className="text-text-muted tabular-nums">{d.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-alt overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(d.count / maxCount) * 100}%`,
                            backgroundColor: d.color_hex,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Métricas secundarias */}
              <div className="bg-white border border-border rounded-2xl p-6 card-shadow">
                <h2 className="font-display font-bold text-text-primary mb-4">Actividad</h2>
                <ul className="space-y-3 text-sm">
                  <li className="flex justify-between">
                    <span className="text-text-muted">Total de detecciones</span>
                    <span className="font-medium text-text-primary">{resumen.total_detecciones}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-text-muted">Frutos sanos</span>
                    <span className="font-medium text-text-primary">{resumen.sanos}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-text-muted">Tiempo medio de inferencia</span>
                    <span className="font-medium text-text-primary">
                      {resumen.avg_inference_time_ms != null
                        ? `${resumen.avg_inference_time_ms} ms`
                        : "—"}
                    </span>
                  </li>
                </ul>
                <Link
                  to="/historial"
                  className="inline-block mt-5 text-sm font-medium text-primary hover:text-primary-light"
                >
                  Ver historial completo →
                </Link>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
