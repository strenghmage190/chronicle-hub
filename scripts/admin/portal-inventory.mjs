// Read-only. Never print exported content or invite codes.
import { Firestore } from "@google-cloud/firestore";

const [projectId] = process.argv.slice(2);
if (!projectId) throw Error("Informe o ID do projeto.");
const db = new Firestore({ projectId });
try {
  const campaigns = await db.collection("campaigns").select("publicShareSlug").get();
  const active = new Map(campaigns.docs.map(row => [row.id, row.get("publicShareSlug")]));
  const portals = await db.collection("publicChronicles").select("campaignId").get();
  for (const row of portals.docs) {
    const campaignId = row.get("campaignId");
    if (active.get(campaignId) !== row.id) {
      console.log(JSON.stringify({ campaignId, slug: row.id, status: "inativo" }));
    }
  }
  const published = new Map(portals.docs.map(row => [row.id, row.get("campaignId")]));
  for (const [campaignId, slug] of active) {
    if (slug && published.get(slug) !== campaignId)
      console.log(JSON.stringify({ campaignId, slug, status: "publicação ausente" }));
  }
} finally {
  await db.terminate();
}
