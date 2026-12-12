// The REST write uses the caller's verified Firebase identity. Firestore rules
// enforce the window and maximum count atomically across all server instances.
export async function consumeApiQuota(token: string, uid: string, action: "upload" | "geocode", appCheckToken: string | null) {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const database = `projects/${project}/databases/(default)`;
  const name = `${database}/documents/users/${uid}/apiQuotas/${action}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    ...(appCheckToken && { "X-Firebase-AppCheck": appCheckToken }),
  };
  const response = await fetch(`https://firestore.googleapis.com/v1/${database}/documents:commit`, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
    headers,
    body: JSON.stringify({ writes: [{
      update: { name, fields: { window: { integerValue: String(Math.floor(Date.now() / 60000)) } } },
      updateMask: { fieldPaths: ["window"] },
      updateTransforms: [{ fieldPath: "count", increment: { integerValue: "1" } }],
    }] }),
  });
  if (response.ok) return true;
  if (response.status !== 403) throw new Error("Quota indisponível.");
  // First request of a new minute: rules permit resetting only an expired window.
  const reset = await fetch(`https://firestore.googleapis.com/v1/${database}/documents:commit`, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
    headers,
    body: JSON.stringify({ writes: [{ update: { name, fields: {
      window: { integerValue: String(Math.floor(Date.now() / 60000)) }, count: { integerValue: "1" },
    } } }] }),
  });
  if (!reset.ok && reset.status !== 403) throw new Error("Quota indisponível.");
  return reset.ok;
}
