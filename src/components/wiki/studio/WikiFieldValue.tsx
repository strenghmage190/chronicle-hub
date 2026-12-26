import { WikiImagePreview } from "./WikiImagePreview";
import { useState, useEffect } from "react";
import { evaluateDiceFormula, validateDiceFormula } from "@/lib/dice/formula";
import { ambientEngine, isAllowedAudioUrl } from "@/lib/audio/ambientEngine";
import {
  fieldOptions,
  formatWikiField,
  hasOptions,
  isWikiPicture,
  type WikiField,
} from "@/lib/wiki/wikiStyle";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";
import type { Article } from "./worldData";

type Props = {
  field: WikiField;
  article?: Article;
  targets: WikiMentionTarget[];
  preview?: boolean;
  patch?: (next: Partial<WikiField>) => void;
};

function LocalRoll({ formula }: { formula: string }) {
  const [result, setResult] = useState("");
  return (
    <>
      <button
        type="button"
        className="world-shortcut min-h-11 font-mono-num"
        onClick={() => setResult(evaluateDiceFormula(formula).summary)}
      >
        Rolar {formula} localmente
      </button>
      <output className="block font-mono-num">{result}</output>
    </>
  );
}

function FieldAudio({ field }: { field: WikiField }) {
  const [muted, setMuted] = useState(() => ambientEngine.getState().muted);
  const [failed, setFailed] = useState(false);
  useEffect(
    () => ambientEngine.subscribe((state) => setMuted(state.muted)),
    [],
  );
  if (muted) return <>Som desativado na mesa</>;
  if (failed) return <>Não foi possível tocar esta gravação.</>;
  return (
    <audio
      aria-label={field.label}
      preload="none"
      controls
      className="max-w-full"
      src={field.value.trim()}
      onError={() => setFailed(true)}
    />
  );
}

export function WikiFieldValue({
  field: f,
  article,
  targets,
  preview,
  patch,
}: Props) {
  const { value, type, label } = f;
  const input = {
    className: "input-dark w-full min-w-0",
    value,
    "aria-label": label,
    "data-field-label": label,
    onChange: (e: { target: { value: string } }) =>
      patch?.({ value: e.target.value }),
  };
  const gallery = article?.gallery ?? [];
  const linkId = (target: WikiMentionTarget) => target.type + ":" + target.id;
  const rollValid =
    type === "roll" &&
    value.length <= 80 &&
    /^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/i.test(
      value.replace(/\s+/g, ""),
    ) &&
    validateDiceFormula(value).valid;
  if (!patch) {
    if (!value && type !== "checklist") return <>—</>;
    if (isWikiPicture(f)) {
      const image = gallery.find((img) => img.id === value);
      return image ? (
        <WikiImagePreview
          key={image.url}
          url={image.url}
          caption={image.caption || label}
        >
          <img
            className="mt-2 max-h-80 w-full object-contain"
            loading="lazy"
            alt={image.caption || label}
            src={image.url}
          />
        </WikiImagePreview>
      ) : (
        <>Imagem indisponível</>
      );
    }
    if (type === "relation") {
      const target = targets.find((t) => linkId(t) === value);
      return target ? (
        preview ? (
          <>{target.name}</>
        ) : (
          <a className="underline" href={target.href}>
            {target.name}
          </a>
        )
      ) : (
        <>Vínculo indisponível</>
      );
    }
    if (type === "audio")
      return !isAllowedAudioUrl(value) ? (
        <>Áudio indisponível</>
      ) : preview ? (
        <>Gravação de áudio</>
      ) : (
        <FieldAudio key={value} field={f} />
      );
    if (type === "roll" && !preview)
      return rollValid ? (
        <LocalRoll key={value} formula={value} />
      ) : (
        <>Fórmula inválida</>
      );
    if (type === "progress") {
      const max = f.max ?? 100,
        min = f.min ?? 0,
        n = Math.min(max, Math.max(min, Number(value) || 0));
      return (
        <>
          <span className="font-mono-num">{formatWikiField(f)}</span>
          <span
            role="progressbar"
            aria-label={label}
            aria-valuenow={n}
            aria-valuemin={min}
            aria-valuemax={max}
            className="chronicle-progress mt-1 block"
          >
            <span
              className="chronicle-progress-fill"
              style={{
                width: ((n - min) / (max - min)) * 100 + "%",
                background: f.color,
              }}
            />
          </span>
        </>
      );
    }
    return <>{formatWikiField(f) || "—"}</>;
  }
  if (isWikiPicture(f))
    return (
      <select {...input}>
        <option value="">
          {gallery.length ? "Escolher imagem" : "Adicione imagens em Narrativa"}
        </option>
        {gallery.map((img, i) => (
          <option key={img.id} value={img.id}>
            {img.caption || "Imagem " + (i + 1)}
          </option>
        ))}
      </select>
    );
  if (type === "relation")
    return (
      <select {...input}>
        <option value="">Escolha um verbete revelado</option>
        {targets.map((t) => (
          <option key={linkId(t)} value={linkId(t)}>
            {t.name} · {t.subtitle}
          </option>
        ))}
      </select>
    );
  if (hasOptions(type)) {
    const options = fieldOptions(f),
      selected = value.split("\n");
    return (
      <>
        <label>
          Opções, uma por linha
          <textarea
            className="input-dark"
            rows={2}
            maxLength={1500}
            data-field-label={label}
            value={f.options || ""}
            onChange={(e) => patch({ options: e.target.value })}
          />
        </label>
        {type === "select" ? (
          <select {...input}>
            <option value="">Selecione</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <fieldset className="flex flex-wrap gap-x-4">
            <legend className="sr-only">{label}</legend>
            {options.map((o) => (
              <label key={o} className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={selected.includes(o)}
                  onChange={(e) =>
                    patch({
                      value: options
                        .filter((item) =>
                          item === o
                            ? e.target.checked
                            : selected.includes(item),
                        )
                        .join("\n"),
                    })
                  }
                />
                {o}
              </label>
            ))}
          </fieldset>
        )}
      </>
    );
  }
  if (type === "progress")
    return (
      <div className="grid grid-cols-2 gap-2">
        <label>
          Atual
          <input
            {...input}
            type="number"
            min={f.min ?? 0}
            max={f.max ?? 100}
            onBlur={(e) => {
              if (e.target.value)
                patch({
                  value: String(
                    Math.min(
                      f.max ?? 100,
                      Math.max(f.min ?? 0, Math.round(e.target.valueAsNumber)),
                    ),
                  ),
                });
            }}
          />
        </label>
        <label>
          Mínimo
          <input
            className="input-dark"
            type="number"
            min={-999999}
            max={(f.max ?? 100) - 1}
            value={f.min ?? 0}
            onChange={(e) => patch({ min: e.target.valueAsNumber })}
          />
        </label>
        <label>
          Meta
          <input
            className="input-dark"
            type="number"
            min={1}
            max={999999}
            value={f.max ?? 100}
            onBlur={() => {
              if (value && Number(value) > (f.max ?? 100))
                patch({ value: String(f.max ?? 100) });
            }}
            onChange={(e) => {
              const max = Math.max(
                1,
                Math.min(999999, Math.round(e.target.valueAsNumber) || 1),
              );
              patch({ max });
            }}
          />
        </label>
        <label>
          Cor da barra
          <input
            className="input-dark min-h-11"
            type="color"
            value={f.color ?? "#88775a"}
            onChange={(e) => patch({ color: e.target.value })}
          />
        </label>
      </div>
    );
  if (type === "number" || type === "date")
    return (
      <input {...input} type={type} step={type === "number" ? "any" : 1} />
    );
  if (type === "audio" || type === "roll") {
    const audio = type === "audio",
      invalid = !!value && !(audio ? isAllowedAudioUrl(value) : rollValid);
    return (
      <>
        <input
          {...input}
          maxLength={audio ? 2000 : 80}
          aria-invalid={invalid}
          placeholder={audio ? "https://…/faixa.mp3" : "2d6 + 3"}
        />
        {invalid && (
          <small role="alert">
            {audio
              ? "Use um endereço HTTPS válido."
              : "Use dados e números, como 2d6 + 3."}
          </small>
        )}
      </>
    );
  }
  return <textarea {...input} rows={2} maxLength={2000} />;
}
