import { getAssets } from "./assets";
import type { Metadata } from "next";
import { ChronicleDevKit } from "@/components/devkit/ChronicleDevKit";
import { readFile } from "node:fs/promises";
import path from "node:path";
import "./devkit.css";

export const metadata: Metadata = {
  title: "DevKit",
  robots: { index: false, follow: false },
};

export default async function DevKitPage() {
  // Only the gallery's own, explicitly listed examples are exposed as source.
  const files = [
    "OrdemLab",
    "Signature",
    "Trackers",
    "Collection",
    "Primitives",
    "PaletteSample",
    "Abyss",
    "LivePreviews",
  ];
  const source = Object.fromEntries(
    await Promise.all(
      files.map(async (file) => [
        file,
        await readFile(
          path.join(process.cwd(), "src/components/devkit", file + ".tsx"),
          "utf8",
        ),
      ]),
    ),
  );
  return <ChronicleDevKit assets={await getAssets()} source={source} />;
}
