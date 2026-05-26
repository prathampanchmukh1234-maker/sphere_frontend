// Centralized API base URL. Prefer an explicit URL when configured; otherwise
// fall back to the Vite proxy/same-origin API path.
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const API_TARGET = API_BASE || 'the current Vite server/proxy';

export async function readApiError(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    if (data?.error) return data.error;
  } catch {
    // The server may return an empty body or HTML for infrastructure errors.
  }

  return `${fallback} Server returned ${res.status}.`;
}

// Helper for authenticated fetch calls
export async function apiFetch(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  try {
    return await fetch(`${API_BASE}${normalizedPath}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(`Backend is not reachable at ${API_TARGET}. Start the backend and check VITE_API_URL.`);
  }
}
