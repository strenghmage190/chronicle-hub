import { redirect } from "next/navigation";

export default async function QuillPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  redirect(`/c/${encodeURIComponent(campaignId)}/diary?view=quill`);
}
