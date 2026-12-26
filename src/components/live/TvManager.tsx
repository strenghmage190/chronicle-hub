"use client";

import { createPortal } from "react-dom";
import { MonitorUp, QrCode, ShieldCheck, Square } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { appCheckHeaders, requireFirebaseAuth } from "@/lib/firebase/clientApp";
import { tvRequest, TvRejected } from "@/lib/tv/client";
import { startLocalTv } from "@/lib/tv/local";

interface Ticket {
  id: string;
  code: string;
  expires: number;
}
interface DeviceStatus {
  status: "issued" | "pending" | "active";
  pin?: string;
}

async function identity() {
  const user = requireFirebaseAuth().currentUser;
  if (!user) throw new TvRejected();
  return {
    ...(await appCheckHeaders()),
    Authorization: "Bearer " + (await user.getIdToken()),
  };
}

const secondary =
  "btn-ghost-glass inline-flex min-h-11 items-center justify-center gap-2 px-4";
function Device({
  campaign,
  ticket,
  remove,
  target,
}: {
  target: HTMLElement | null;
  campaign: string;
  ticket: Ticket;
  remove: () => void;
}) {
  const [state, setState] = useState<DeviceStatus>({ status: "issued" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const credentials = useRef<Record<string, string> | null>(null);
  const { id, code } = ticket;
  useEffect(() => {
    function revoke() {
      if (credentials.current)
        void tvRequest("revoke", { campaign, id }, credentials.current).catch(
          () => {},
        );
    }
    window.addEventListener("pagehide", revoke);
    return () => {
      window.removeEventListener("pagehide", revoke);
      revoke();
    };
  }, [id, campaign]);

  useEffect(() => {
    if (busy) return;
    let stopped = false;
    let timer: number;
    async function poll() {
      try {
        const auth = await identity();
        if (stopped) return;
        credentials.current = auth;
        const result = await tvRequest<DeviceStatus>(
          "status",
          { campaign, id },
          auth,
        );
        if (stopped) return;
        setState(result);
        setError("");
      } catch (err) {
        if (stopped) return;
        if (err instanceof TvRejected) {
          setExpired(true);
          setError("Código expirado ou acesso encerrado.");
          return;
        }
        setError("Reconectando…");
      }
      timer = window.setTimeout(poll, state.status === "active" ? 10000 : 3000);
    }
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [campaign, id, state.status, busy]);

  async function act(action: "approve" | "revoke") {
    setBusy(true);
    try {
      const result = await tvRequest<DeviceStatus>(
        action,
        { campaign, id, pin: state.pin ?? "" },
        await identity(),
      );
      if (action === "revoke") {
        credentials.current = null;
        remove();
      } else setState(result);
    } catch (err) {
      if (err instanceof TvRejected) remove();
      else setError("Falha na conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  if (!target) return null;
  return createPortal(
    <div className="grid gap-4 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-base)] p-4">
      {error && <p role="status">{error}</p>}
      {expired ? (
        <button className={secondary} onClick={remove}>
          Dispensar
        </button>
      ) : (
        <>
          {state.status === "issued" ? (
            <div className="flex flex-wrap items-center justify-center gap-5">
              <QRCodeSVG
                value={location.origin + "/tv#" + code}
                size={164}
                marginSize={4}
                title="Abrir a TV com este código"
              />
              <div className="min-w-0 flex-1 basis-44">
                <p>
                  Na TV, leia o QR ou abra{" "}
                  <strong className="break-all">{location.host}/tv</strong> e
                  digite
                </p>
                <strong className="font-mono-num my-2 block text-xl tracking-wider text-[var(--accent-muted)]">
                  {code.match(/.{4}/g)?.join(" ")}
                </strong>
                <p className="text-sm text-[var(--text-secondary)]">
                  Uso único · 2 minutos
                </p>
              </div>
            </div>
          ) : (
            <p>
              {state.status === "active"
                ? "TV conectada"
                : "Confira o número na TV antes de aprovar"}{" "}
              · <strong className="font-mono-num">{state.pin}</strong>
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {state.status === "pending" && (
              <button
                disabled={busy}
                className="btn-accent min-h-11 px-4"
                onClick={() => void act("approve")}
              >
                Aprovar TV
              </button>
            )}
            <button
              disabled={busy}
              className={secondary}
              onClick={() => void act("revoke")}
            >
              {state.status === "active" ? "Revogar TV" : "Cancelar"}
            </button>
          </div>
        </>
      )}
    </div>,
    target,
  );
}

export default function TvManager({
  campaignId,
  open,
  onClose,
}: {
  campaignId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const { user } = useAuth();
  const [devices, setDevices] = useState<Ticket[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [channel, setChannel] = useState("");
  const [blocked, setBlocked] = useState(false);
  const uid = user?.uid;
  useEffect(() => {
    if (uid && channel)
      return startLocalTv(campaignId, uid, channel, () => setChannel(""));
  }, [campaignId, uid, channel]);
  function launch() {
    if (!("BroadcastChannel" in window)) {
      setError("Este navegador não suporta a segunda janela.");
      return;
    }
    const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    const popup = window.open("about:blank", "_blank");
    if (popup) {
      popup.opener = null;
      popup.location.replace("/tv#local-" + key);
    }
    setBlocked(!popup);
    setChannel(key);
  }
  async function issue() {
    setBusy(true);
    setError("");
    try {
      const ticket = await tvRequest<Ticket>(
        "issue",
        { campaign: campaignId },
        await identity(),
      );
      setDevices((old) => [...old, ticket]);
    } catch (err) {
      setError(
        err instanceof TvRejected
          ? "Acesso recusado ou limite atingido. Confira sua permissão e aguarde um minuto."
          : "Pareamento indisponível. Use a segunda janela.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Tela para TV"
        subtitle="Mostre a cena, a iniciativa, a trilha e as rolagens públicas."
      >
        <div className="space-y-4">
          <section className="grid gap-3">
            <h3 className="flex items-center gap-3 text-lg font-semibold">
              <MonitorUp className="text-[var(--accent-muted)]" aria-hidden />
              Neste computador
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Abra a projeção e arraste a janela para a TV ou o segundo monitor.
            </p>
            <button
              className={channel ? secondary : "btn-accent min-h-11 px-4"}
              onClick={channel ? () => setChannel("") : launch}
            >
              {channel && <Square size={14} aria-hidden />}
              {channel ? "Encerrar projeção" : "Abrir segunda janela"}
            </button>
          </section>
          {blocked && channel && (
            <a
              href={"/tv#local-" + channel}
              target="_blank"
              rel="noreferrer"
              className="block min-h-11 underline"
            >
              Janela bloqueada. Abrir em nova aba
            </a>
          )}
          <section className="grid gap-3 border-t border-[var(--border)] pt-4">
            <h3 className="flex items-center gap-3 text-lg font-semibold">
              <QrCode className="text-[var(--accent-muted)]" aria-hidden />
              Em outro aparelho
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Gere um código para cada TV e confirme o número exibido na tela.
            </p>
            <button
              className={secondary}
              disabled={busy}
              onClick={() => void issue()}
            >
              {busy ? "Gerando…" : "Gerar código de pareamento"}
            </button>
            {error && <p role="alert">{error}</p>}
            <div className="space-y-4 empty:hidden" ref={setTarget} />
          </section>
          <p className="flex items-start gap-2 border-t border-[var(--border)] pt-4 text-sm text-[var(--text-secondary)]">
            <ShieldCheck size={18} className="shrink-0" aria-hidden />
            Mantenha a campanha aberta. O acesso de cada aparelho pareado expira
            em até quatro horas.
          </p>
        </div>
      </Modal>
      {devices.map((ticket) => (
        <Device
          target={target}
          key={ticket.id}
          ticket={ticket}
          campaign={campaignId}
          remove={() =>
            setDevices((old) => old.filter((t) => t.id !== ticket.id))
          }
        />
      ))}
    </>
  );
}
