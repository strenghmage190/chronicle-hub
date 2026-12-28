import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
import { safeUuid } from "@/lib/utils";
import type { EntityGalleryImage } from "@/lib/v5/types";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { uniqueUploads, uploadGalleryBatch } from "./wikiMedia";

const GalleryEditor = dynamic(() => import("./GalleryEditor"), { ssr: false });
type Job = {
  file: File;
  original: File;
  progress: number;
  status:
    "Pronta" | "Na fila" | "Enviando" | "Enviada" | "Cancelada" | "Falhou";
  url?: string;
};

function Preview({ job }: { job: Job }) {
  const picture = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!picture.current) return;
    const url = URL.createObjectURL(job.file);
    picture.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [job.file]);
  return <img alt="" ref={picture} className="size-16 shrink-0 object-cover" />;
}

export function GalleryUpload({
  images,
  change,
}: {
  images: EntityGalleryImage[];
  change: (next: EntityGalleryImage[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const drop = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editing, setEditing] = useState<Job>();
  const controllers = useRef(new Map<File, AbortController>());
  useEffect(() => {
    const pending = controllers.current;
    return () => {
      pending.forEach((c) => c.abort());
      pending.clear();
    };
  }, []);
  async function pick(files: FileList) {
    if (!files.length || !drop.current || drop.current.matches(":disabled"))
      return;
    setBusy(true);
    const batch = Array.from(files);
    try {
      const picked = await uniqueUploads(batch, 12 - images.length);
      setJobs(
        picked.map((file) => ({
          file,
          original: file,
          status: "Pronta",
          progress: 0,
        })),
      );
      setMessage(
        picked.length < batch.length
          ? "Arquivos repetidos, inválidos ou acima do limite foram ignorados."
          : "",
      );
    } catch {
      setMessage("Não foi possível abrir os arquivos. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  function patch(file: File, data: Partial<Job>) {
    setJobs((rows) =>
      rows.map((row) => (row.file === file ? { ...row, ...data } : row)),
    );
  }
  async function upload(rows: Job[]) {
    if (busy) return;
    setBusy(true);
    for (const { file } of rows) {
      controllers.current.set(file, new AbortController());
      patch(file, { status: "Na fila", progress: 0 });
    }
    await uploadGalleryBatch(
      rows.map((j) => j.file),
      async (file) => {
        const controller = controllers.current.get(file);
        if (!controller || controller.signal.aborted) return "";
        const { signal } = controller;
        patch(file, { status: "Enviando" });
        try {
          const url = sanitizeImageUrl(
            await uploadImageToCloudinary(file, {
              signal,
              progress: (progress) => patch(file, { progress }),
            }),
          );
          if (signal.aborted) return "";
          if (!url) throw Error();
          patch(file, { status: "Enviada", progress: 100, url });
          return url;
        } catch {
          if (!signal.aborted) patch(file, { status: "Falhou" });
          return "";
        } finally {
          controllers.current.delete(file);
        }
      },
      () => !!drop.current,
    );
    controllers.current.clear();
    setBusy(false);
  }
  const pending = jobs.filter((j) => j.status === "Pronta");
  const urls = [...new Set(jobs.flatMap((j) => (j.url ? [j.url] : [])))];
  const fresh = urls.filter((url) => !images.some((i) => i.url === url));
  return (
    <div className="space-y-2 text-sm">
      <input
        type="file"
        multiple
        hidden
        ref={input}
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={(e) => {
          if (e.target.files) void pick(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        ref={drop}
        className="w-full rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-3 hover:bg-[var(--accent-soft)] focus-visible:outline-2 disabled:opacity-60"
        disabled={busy || !!jobs.length || !isCloudinaryConfigured}
        onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void pick(e.dataTransfer.files);
        }}
        onPaste={(e) => {
          if (e.clipboardData.files.length) {
            e.preventDefault();
            void pick(e.clipboardData.files);
          }
        }}
      >
        {isCloudinaryConfigured
          ? "Selecionar, arrastar ou colar imagens para editar e enviar. Até 4 MB por arquivo."
          : "Envio indisponível. Use o endereço da imagem."}
      </button>
      <p role="status">{message}</p>
      {jobs.length > 0 && (
        <p>
          Estimativa de envio ·{" "}
          {Math.ceil(
            jobs.reduce((total, job) => total + job.file.size, 0) / 1024,
          )}{" "}
          KB
        </p>
      )}
      {jobs.map((job, index) => {
        const { file, status, progress } = job;
        const active = status === "Enviando" || status === "Na fila";
        return (
          <div
            key={index}
            className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] py-2"
          >
            <Preview job={job} />
            <div className="min-w-0 flex-1 basis-32">
              <p className="[overflow-wrap:anywhere]">
                {file.name} · {Math.ceil(file.size / 1024)} KB
              </p>
              <p role="status">
                {status} {active && progress + "%"}
              </p>
              {active && (
                <div
                  className="chronicle-progress"
                  role="progressbar"
                  aria-label={file.name}
                  aria-valuenow={progress}
                >
                  <div
                    className="chronicle-progress-fill"
                    style={{ width: progress + "%" }}
                  />
                </div>
              )}
            </div>
            {active ? (
              <button
                type="button"
                className="min-h-11 underline"
                onClick={() => {
                  controllers.current.get(file)?.abort();
                  patch(file, { status: "Cancelada" });
                }}
              >
                Cancelar envio
              </button>
            ) : (
              !busy &&
              !job.url && (
                <>
                  <button
                    type="button"
                    className="world-shortcut min-h-11"
                    onClick={() => setEditing(job)}
                  >
                    Editar e comprimir
                  </button>
                  {status !== "Pronta" && (
                    <button
                      type="button"
                      className="min-h-11 underline"
                      onClick={() => void upload([job])}
                    >
                      Tentar novamente
                    </button>
                  )}
                  <button
                    type="button"
                    className="min-h-11 underline"
                    onClick={() => setJobs(jobs.filter((j) => j !== job))}
                  >
                    Remover
                  </button>
                </>
              )
            )}
          </div>
        );
      })}
      {editing && (
        <GalleryEditor
          file={editing.original}
          close={() => setEditing(undefined)}
          apply={(file) => {
            patch(editing.file, { file, status: "Pronta", progress: 0 });
            setEditing(undefined);
          }}
        />
      )}
      {!busy && jobs.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          {!!pending.length && (
            <button
              type="button"
              className="world-shortcut min-h-11"
              onClick={() => void upload(pending)}
            >
              Enviar ({pending.length})
            </button>
          )}
          {fresh.length < jobs.filter((j) => j.url).length && (
            <p>Imagens repetidas serão ignoradas.</p>
          )}
          {fresh.length > 12 - images.length && (
            <p>Libere espaço para adicionar as imagens.</p>
          )}
          {!!fresh.length && (
            <button
              type="button"
              className="world-shortcut min-h-11"
              disabled={fresh.length > 12 - images.length}
              onClick={() => {
                change([
                  ...images,
                  ...fresh.map((url) => ({
                    id: safeUuid("img"),
                    url,
                    caption: "",
                    bytes: jobs.find((job) => job.url === url)!.file.size,
                  })),
                ]);
                setJobs(jobs.filter((j) => !j.url));
                setMessage("");
              }}
            >
              Adicionar à galeria ({fresh.length})
            </button>
          )}
          <button
            type="button"
            className="min-h-11 px-2 underline"
            onClick={() => {
              setJobs([]);
              setMessage("");
            }}
          >
            Limpar fila
          </button>
        </div>
      )}
    </div>
  );
}
