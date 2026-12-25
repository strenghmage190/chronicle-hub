export class TvRejected extends Error {}

export async function tvRequest<T>(
  action: string,
  fields: Record<string, string>,
  auth?: Record<string, string>,
): Promise<T> {
  const headers = new Headers(auth);
  headers.set("X-TV-action", action);
  for (const [name, value] of Object.entries(fields))
    headers.set("X-TV-" + name, value);
  const response = await fetch("/api/tv", {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    headers,
    keepalive: action === "revoke",
    signal: AbortSignal.timeout(6000),
  });
  if (response.status === 403) throw new TvRejected();
  if (!response.ok) throw new Error();
  return response.json();
}
