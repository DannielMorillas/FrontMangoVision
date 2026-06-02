const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

export class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

const TOKEN_KEY = "mangovision_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function parseJsonOrText(res: Response): Promise<unknown> {
  const ct = res.headers.get("Content-Type") ?? "";
  if (ct.includes("application/json")) return res.json();
  return res.text();
}

function buildHeaders(extra?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(extra as Record<string, string> | undefined),
  };
  const token = getStoredToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: buildHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const errBody = await parseJsonOrText(res);
    const detail =
      typeof errBody === "object" && errBody && "detail" in errBody
        ? String((errBody as { detail: unknown }).detail)
        : `${method} ${path} -> ${res.status}`;
    throw new ApiError(res.status, detail, errBody);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const apiGet = <T>(path: string) => request<T>("GET", path);
export const apiPost = <T>(path: string, body?: unknown) => request<T>("POST", path, body);
export const apiPatch = <T>(path: string, body?: unknown) => request<T>("PATCH", path, body);

/** Sube multipart/form-data (no fija Content-Type: el browser pone el boundary). */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getStoredToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method: "POST", headers, body: formData });
  if (!res.ok) {
    const errBody = await parseJsonOrText(res);
    const detail =
      typeof errBody === "object" && errBody && "detail" in errBody
        ? String((errBody as { detail: unknown }).detail)
        : `POST ${path} -> ${res.status}`;
    throw new ApiError(res.status, detail, errBody);
  }
  return (await res.json()) as T;
}

/** Descarga binario protegido por JWT y devuelve un object URL (para <img src>). */
export async function apiGetBlobUrl(path: string): Promise<string> {
  const headers: Record<string, string> = {};
  const token = getStoredToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { headers });
  if (!res.ok) throw new ApiError(res.status, `GET ${path} -> ${res.status}`);
  return URL.createObjectURL(await res.blob());
}
