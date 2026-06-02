// Tipos espejo de app/schemas/prediction.py (backend Sprint 4).

export interface ImageRead {
  id: number;
  original_filename: string;
  content_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  lote: string | null;
  parcela: string | null;
  captured_at: string | null;
  uploaded_at: string;
}

export interface PredictionRead {
  id: number;
  disease_id: number;
  disease_slug: string;
  disease_name: string;
  disease_color: string;
  confidence: number;
  bbox_xyxy: [number, number, number, number] | number[];
  severity: string | null;
  area_pct: number | null;
  inference_time_ms: number | null;
}

export interface DiagnosticoRead {
  image: ImageRead;
  predictions: PredictionRead[];
  is_healthy: boolean;
  aptitude: "apto" | "no_apto";
  model_name: string;
  model_version: string;
  mode: "real" | "stub";
  created_at: string;
}

export interface DiagnosticoListItem {
  image_id: number;
  original_filename: string;
  lote: string | null;
  parcela: string | null;
  captured_at: string | null;
  created_at: string;
  dominant_disease_slug: string | null;
  dominant_disease_name: string | null;
  max_confidence: number | null;
  n_detections: number;
  is_healthy: boolean;
  aptitude: "apto" | "no_apto";
}

export interface DiagnosticoListResponse {
  items: DiagnosticoListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface DiseaseCount {
  slug: string;
  name: string;
  color_hex: string;
  count: number;
}

export interface DiagnosticoResumen {
  total_diagnosticos: number;
  total_detecciones: number;
  apto: number;
  no_apto: number;
  sanos: number;
  por_enfermedad: DiseaseCount[];
  avg_inference_time_ms: number | null;
  ultimos_7_dias: number;
}

export interface MetricasRead {
  total_imagenes: number;
  total_predicciones: number;
  por_enfermedad: DiseaseCount[];
  avg_inference_time_ms: number | null;
  p95_inference_time_ms: number | null;
  modelo_activo: string;
  modelo_modo: "real" | "stub";
}
