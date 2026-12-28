import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { cropBounds } from "./wikiMedia";

const initial = {
  turn: 0,
  mirror: false,
  ratio: 0,
  width: 100,
  height: 100,
  x: 50,
  y: 50,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  quality: 84,
};
type Settings = typeof initial;

function render(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  settings: Settings,
  max: number,
) {
  const w = image.naturalWidth,
    h = image.naturalHeight;
  const { turn, mirror, brightness, contrast, saturation } = settings;
  const rect = cropBounds(w, h, settings);
  const scale = Math.min(1, max / Math.max(rect.width, rect.height));
  canvas.width = Math.max(1, Math.round(rect.width * scale));
  canvas.height = Math.max(1, Math.round(rect.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error();
  ctx.scale(canvas.width / rect.width, canvas.height / rect.height);
  ctx.translate(
    (turn % 2 ? h : w) / 2 - rect.x,
    (turn % 2 ? w : h) / 2 - rect.y,
  );
  ctx.scale(mirror ? -1 : 1, 1);
  ctx.rotate((turn * Math.PI) / 2);
  ctx.drawImage(image, -w / 2, -h / 2);
  if (brightness === 100 && contrast === 100 && saturation === 100) return;
  // Aplicar as mesmas cores no WebKit sem depender de CanvasRenderingContext2D.filter.
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = frame.data;
  const gain = (brightness * contrast) / 10000,
    offset = 127.5 * (1 - contrast / 100);
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    for (let c = i; c < i + 3; c++)
      data[c] = (gray + ((data[c] - gray) * saturation) / 100) * gain + offset;
  }
  ctx.putImageData(frame, 0, 0);
}

export default function GalleryEditor({
  file,
  close,
  apply,
}: {
  file: File;
  close: () => void;
  apply: (file: File) => void;
}) {
  const preview = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement>();
  const [settings, set] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    const source = new Image();
    source.onload = () => {
      if (source.naturalWidth * source.naturalHeight > 24000000)
        setError("Escolha uma imagem de até 24 megapixels.");
      else setImage(source);
    };
    source.onerror = () => setError("Não foi possível abrir esta imagem.");
    source.src = url;
    return () => {
      source.onload = source.onerror = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);
  useEffect(() => {
    if (!preview.current || !image) return;
    try {
      render(preview.current, image, settings, 640);
      setError("");
    } catch {
      setError("Não foi possível mostrar o recorte.");
    }
  }, [image, settings]);
  async function confirm() {
    if (!image || busy) return;
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      render(canvas, image, settings, 2048);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", settings.quality / 100),
      );
      if (!blob || blob.size > 4 * 1024 * 1024) throw Error();
      const name =
        file.name.replace(/\.[^.]+$/, "") +
        (blob.type === "image/webp" ? ".webp" : ".png");
      apply(new File([blob], name, { type: blob.type }));
    } catch {
      setError(
        "Não foi possível gerar a imagem de até 4 MB. Reduza a qualidade ou o recorte.",
      );
    } finally {
      setBusy(false);
    }
  }
  function slider(
    key: Exclude<keyof Settings, "turn" | "ratio" | "mirror">,
    label: string,
    min = 0,
    max = 100,
  ) {
    return (
      <label className="grid min-w-0 text-sm">
        {label} · {settings[key]}%
        <input
          className="min-h-11 w-full accent-[var(--accent)]"
          type="range"
          min={min}
          max={max}
          value={settings[key]}
          onChange={(e) => set({ ...settings, [key]: e.target.valueAsNumber })}
        />
      </label>
    );
  }
  return (
    <Modal
      open
      title="Editar imagem"
      onClose={() => {
        if (!busy) close();
      }}
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            className="min-h-11 px-2"
            onClick={close}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!image || busy}
            className="btn-accent min-h-11 px-3"
            onClick={confirm}
          >
            {busy ? "Preparando…" : "Aplicar recorte"}
          </button>
        </div>
      }
    >
      <fieldset
        disabled={busy || !image}
        className="grid min-w-0 items-start gap-3 md:grid-cols-2"
      >
        <div className="sticky top-0 grid h-[22dvh] place-items-center bg-[var(--bg-surface)] md:h-[45dvh]">
          <canvas
            ref={preview}
            aria-label="Prévia do recorte"
            className="h-full min-h-0 w-full object-contain"
          />
        </div>
        <div className="min-w-0 space-y-2">
          <label>
            Proporção
            <select
              className="input-dark min-h-11 w-full"
              value={settings.ratio}
              onChange={(e) =>
                set({ ...settings, ratio: Number(e.target.value) })
              }
            >
              <option value={0}>Livre</option>
              {[
                "1:1",
                "2:3",
                "3:2",
                "3:4",
                "4:3",
                "4:5",
                "9:16",
                "16:9",
                "3:1",
              ].map((r) => {
                const [a, b] = r.split(":").map(Number);
                return (
                  <option key={r} value={a / b}>
                    {r}
                  </option>
                );
              })}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              className="world-shortcut min-h-11"
              type="button"
              onClick={() =>
                set({ ...settings, turn: (settings.turn + 1) % 4 })
              }
            >
              Girar 90°
            </button>
            <button
              className="world-shortcut min-h-11"
              type="button"
              aria-pressed={settings.mirror}
              onClick={() => set({ ...settings, mirror: !settings.mirror })}
            >
              Espelhar
            </button>
            <button
              className="min-h-11 underline"
              type="button"
              onClick={() => set(initial)}
            >
              Restaurar
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-3">
            {slider("width", settings.ratio ? "Área" : "Largura", 1)}
            {!settings.ratio && slider("height", "Altura", 1)}
            {slider("x", "Horizontal")}
            {slider("y", "Vertical")}
            {slider("brightness", "Brilho", 0, 200)}
            {slider("contrast", "Contraste", 0, 200)}
            {slider("saturation", "Saturação", 0, 200)}
            {slider("quality", "Qualidade", 20, 100)}
          </div>
          <p className="text-xs">
            A cópia será comprimida antes do envio, com até 2048 px no lado
            maior. Animações viram imagens estáticas.
          </p>
        </div>
      </fieldset>
      <p role="alert">{error}</p>
    </Modal>
  );
}
