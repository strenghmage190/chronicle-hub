import {
  parseMentionSegments,
  type WikiMentionTarget,
} from "@/lib/wiki/mentions";
import { narrativeLines, parseEditorialBlocks } from "@/lib/wiki/wikiBlocks";

type PrintSection = {
  text: string;
  targets: WikiMentionTarget[];
  published: boolean;
  gm: boolean;
};

export function narrativeCopy({
  text,
  targets,
  published,
  gm,
  privateCopy,
}: PrintSection & { privateCopy: boolean }) {
  if (privateCopy ? !gm : !published) return null;
  const raw = narrativeLines(parseEditorialBlocks(text), privateCopy)
    .join("\n")
    .replace(/\[\[(?:sessao|evento):[^\]]+\]\]/g, "[referência]");
  return parseMentionSegments(raw, targets)
    .map((part) =>
      part.kind === "text"
        ? part.value
        : privateCopy || part.target.published
          ? "@" + part.target.name
          : "[indisponível]",
    )
    .join("");
}

export function NarrativePrint({
  label,
  ...section
}: PrintSection & { label: string }) {
  function print(privateCopy: boolean) {
    const copy = narrativeCopy({ ...section, privateCopy });
    if (copy === null) return;
    const frame = document.createElement("iframe");
    frame.title = "Impressão da narrativa";
    frame.style.cssText = "position:fixed;width:0;height:0;border:0";
    document.body.appendChild(frame);
    const view = frame.contentWindow;
    if (!view) {
      frame.remove();
      return;
    }
    const doc = view.document;
    doc.title = privateCopy ? "Cópia privada do Mestre" : "Cópia pública";
    const title = doc.createElement("h2");
    title.textContent = doc.title + " · " + label;
    doc.body.style.cssText =
      "font:12pt/1.5 system-ui;overflow-wrap:anywhere;white-space:pre-wrap";
    doc.body.append(title, copy);
    view.onafterprint = () => frame.remove();
    view.print();
  }
  if (!section.gm && !section.published) return null;
  return (
    <details className="font-sans text-xs">
      <summary className="cursor-pointer min-h-11 py-3">
        Imprimir texto desta seção
      </summary>
      {section.published && (
        <button
          type="button"
          className="min-h-11 px-2 hover:underline"
          onClick={() => print(false)}
        >
          Cópia pública
        </button>
      )}
      {section.gm && (
        <button
          type="button"
          className="min-h-11 px-2 hover:underline"
          onClick={() => print(true)}
        >
          Privada · incluir revelações e menções do Mestre
        </button>
      )}
    </details>
  );
}
