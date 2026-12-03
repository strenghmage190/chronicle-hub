// getRandomValues also works when a player opens the table over HTTP on the local network.
export function createDiceId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}
