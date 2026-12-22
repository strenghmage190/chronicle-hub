import { PublicChroniclePortal } from "@/components/share/PublicChroniclePortal";

export default async function ShareChroniclePage({
  params,
}: {
  params: Promise<{ shareSlug: string }>;
}) {
  const { shareSlug } = await params;
  return <PublicChroniclePortal shareSlug={shareSlug} />;
}
