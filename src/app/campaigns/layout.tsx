import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Suas campanhas",
  description:
    "Gerencie suas campanhas de RPG, convites de mesa e sistemas de regras.",
};

export default function CampaignsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
