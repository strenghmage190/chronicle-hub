import { redirect } from "next/navigation";

export default async function BookPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  redirect(`/c/${encodeURIComponent(campaignId)}/quill`);
}
