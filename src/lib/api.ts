import { API_URL } from '@/config/env';
import { useAuthStore } from '@/store/useAuthStore';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Init = Omit<RequestInit, 'body'> & { json?: unknown; body?: BodyInit | FormData };

export async function api<T>(path: string, { json, headers, body, ...init }: Init = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const h: Record<string, string> = { Accept: 'application/json', ...(headers as Record<string, string>) };
  if (token) h.Authorization = `Bearer ${token}`;
  if (json !== undefined) h['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers: h, body: json !== undefined ? JSON.stringify(json) : body });
  } catch {
    throw new ApiError(0, 'network');
  }
  if (res.status === 401 && token) useAuthStore.getState().clear(); // token dicabut → ke layar PIN
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(res.status, err.error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

/** Sumber gambar untuk expo-image: foto di server hanya bisa dibuka dengan token. */
export const mediaSource = (url?: string) =>
  url
    ? {
        uri: url.startsWith('http') ? url : `${API_URL}${url}`,
        headers: { Authorization: `Bearer ${useAuthStore.getState().token ?? ''}` },
      }
    : undefined;
