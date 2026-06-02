import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { ImageUp, Loader2, ScanSearch, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { AppHeader } from "../components/AppHeader";
import { ApiError } from "../services/api";
import { diagnosticosService } from "../services/diagnosticos";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/bmp"];

export function UploadPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [lote, setLote] = useState("");
  const [parcela, setParcela] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function selectFile(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setError("Formato no soportado. Usá JPEG, PNG, WEBP o BMP.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    selectFile(e.dataTransfer.files?.[0]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const img = await diagnosticosService.uploadImage(file, {
        lote: lote.trim() || undefined,
        parcela: parcela.trim() || undefined,
      });
      await diagnosticosService.predict(img.id);
      navigate(`/diagnostico/${img.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al procesar la imagen");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-bold text-text-primary mb-1">Nuevo diagnóstico</h1>
        <p className="text-text-muted mb-8">
          Subí una foto de mango y el sistema detectará posibles enfermedades.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Zona para soltar o seleccionar imagen"
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              dragging ? "border-primary bg-primary-50" : "border-border bg-white hover:bg-surface-alt"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(",")}
              className="hidden"
              onChange={(e) => selectFile(e.target.files?.[0])}
            />
            {preview ? (
              <div className="relative inline-block">
                <img src={preview} alt="Vista previa" className="max-h-72 rounded-xl mx-auto" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setPreview(null);
                  }}
                  className="absolute -top-3 -right-3 bg-white border border-border rounded-full p-1.5 shadow hover:text-red-500"
                  aria-label="Quitar imagen"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-6 text-text-muted">
                <ImageUp className="w-10 h-10 text-primary" />
                <p className="font-medium text-text-primary">
                  Arrastrá una imagen o hacé clic para seleccionar
                </p>
                <p className="text-xs">JPEG · PNG · WEBP · BMP — hasta 15 MB</p>
              </div>
            )}
          </div>

          {/* Metadatos */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary">Lote (opcional)</label>
              <input
                value={lote}
                onChange={(e) => setLote(e.target.value)}
                placeholder="L-001"
                className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-surface-alt focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary">Parcela (opcional)</label>
              <input
                value={parcela}
                onChange={(e) => setParcela(e.target.value)}
                placeholder="P-A"
                className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-surface-alt focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!file || busy}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white hover:bg-primary-light disabled:opacity-50 font-semibold"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ScanSearch className="w-5 h-5" />}
            {busy ? "Analizando…" : "Analizar imagen"}
          </button>
        </form>
      </main>
    </div>
  );
}
