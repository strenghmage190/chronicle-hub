export function authDestination(params: Pick<URLSearchParams, "get"> | null) {
  const invite = params?.get("invite")?.trim();
  if (invite) {
    const suffix = "?invite=" + encodeURIComponent(invite);
    return { target: "/campaigns" + suffix, suffix };
  }

  const next = params?.get("next");
  if (next?.startsWith("/c/") && !next.includes("\\")) {
    const path = new URL(next, "https://chronicle.local").pathname;
    if (/^\/c\/[^/]+/.test(path)) {
      return { target: next, suffix: "?next=" + encodeURIComponent(next) };
    }
  }
  return { target: "/campaigns", suffix: "" };
}
