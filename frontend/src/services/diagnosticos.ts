import { apiGet, apiGetBlobUrl, apiPost, apiUpload } from "./api";
import type {
  DiagnosticoListResponse,
  DiagnosticoRead,
  DiagnosticoResumen,
  ImageRead,
  MetricasRead,
} from "../types/diagnostico";

export interface UploadMeta {
  lote?: string;
  parcela?: string;
  capturedAt?: string;
}

export interface HistorialFilters {
  disease?: string;
  lote?: string;
  parcela?: string;
  aptitude?: "apto" | "no_apto";
  page?: number;
  pageSize?: number;
}

export const diagnosticosService = {
  uploadImage(file: File, meta: UploadMeta = {}): Promise<ImageRead> {
    const fd = new FormData();
    fd.append("file", file);
    if (meta.lote) fd.append("lote", meta.lote);
    if (meta.parcela) fd.append("parcela", meta.parcela);
    if (meta.capturedAt) fd.append("captured_at", meta.capturedAt);
    return apiUpload<ImageRead>("/imagenes", fd);
  },

  predict(imageId: number): Promise<DiagnosticoRead> {
    return apiPost<DiagnosticoRead>("/predict", { image_id: imageId });
  },

  getDiagnostico(imageId: number): Promise<DiagnosticoRead> {
    return apiGet<DiagnosticoRead>(`/diagnosticos/${imageId}`);
  },

  list(filters: HistorialFilters = {}): Promise<DiagnosticoListResponse> {
    const q = new URLSearchParams();
    if (filters.disease) q.set("disease", filters.disease);
    if (filters.lote) q.set("lote", filters.lote);
    if (filters.parcela) q.set("parcela", filters.parcela);
    if (filters.aptitude) q.set("aptitude", filters.aptitude);
    q.set("page", String(filters.page ?? 1));
    q.set("page_size", String(filters.pageSize ?? 20));
    return apiGet<DiagnosticoListResponse>(`/diagnosticos?${q.toString()}`);
  },

  resumen(): Promise<DiagnosticoResumen> {
    return apiGet<DiagnosticoResumen>("/diagnosticos/resumen");
  },

  metricas(): Promise<MetricasRead> {
    return apiGet<MetricasRead>("/metricas");
  },

  imageUrl(imageId: number): Promise<string> {
    return apiGetBlobUrl(`/imagenes/${imageId}/contenido`);
  },
};
