"use client";

import { FPS_SCALE } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { getSystemMeta } from "@/lib/systems/catalog";
import { ordemEditions, type Edition } from "@/lib/systems/ordemEdition";
import type { CampaignSystem } from "@/lib/systems/types";
import { getOrdemShieldRulesTable } from "./ordemRulesShieldData";

export { getOrdemShieldRulesTable };

export function SystemRulesShield({
  campaignId,
  system,
  edition = "arquivo",
  expanded = false,
}: {
  campaignId: string;
  system: CampaignSystem;
  edition?: Edition;
  expanded?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const meta = getSystemMeta(system);

  return (
    <section className="surface-glass @container rounded-[var(--radius-card)]">
      {!expanded && <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-4 w-4 text-[var(--accent-muted)]" strokeWidth={1.75} />
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Cola Rápida de Regras · {meta.shortName}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Tabelas de referência imediata do sistema sem sair do Escudo.
            </p>
          </div>
        </div>
        <span className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)]">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>}

      {open || expanded ? (
        <div className="border-t border-white/[0.08] p-4 text-xs">
          {system === "vtm_v5" ? (
            <div className="grid gap-3 @min-[550px]:grid-cols-2 @min-[950px]:grid-cols-4">
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-rose-300">Dificuldades (Sucessos)</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li><span className="font-mono-num text-white">1</span> · Rotina · <span className="font-mono-num text-white">2</span> · Simples</li>
                  <li><span className="font-mono-num text-white">3</span> · Moderada · <span className="font-mono-num text-white">4</span> · Desafiadora</li>
                  <li><span className="font-mono-num text-white">5</span> · Difícil · <span className="font-mono-num text-white">6</span> · Muito Difícil</li>
                  <li><span className="font-mono-num text-white">7</span> · Quase Impossível</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-rose-300">Teste de Sangue (Rouse)</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>1d10: <span className="text-emerald-300">6+</span> mantém Fome; <span className="text-rose-300">1–5</span> +1 Fome.</li>
                  <li>Fome 5: falha exige Frenesi de Fome.</li>
                  <li>Crítico com dado de Fome (10): Crítico Messy.</li>
                  <li>Falha com dado de Fome (1): Falha Bestial.</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-amber-300">Frenesi &amp; Rötschreck</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>Teste: <span className="text-white">FdV + 1/3 Humanidade</span>.</li>
                  <li>Provocação leve: Dif. <span className="font-mono-num text-white">2</span>.</li>
                  <li>Fome extrema / fogo / luz solar: Dif. <span className="font-mono-num text-white">3–4</span>.</li>
                  <li>Cavalgar a Onda: gasta 1 FdV para guiar o Frenesi.</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-violet-300">Potência de Sangue</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>PS 1: Surto +2 · Cura 1 Sup · Perdição 2</li>
                  <li>PS 2: Surto +2 · Cura 2 Sup · Perdição 2</li>
                  <li>PS 3: Surto +3 · Cura 2 Sup · Perdição 3</li>
                  <li>PS 4: Surto +3 · Cura 3 Sup · Perdição 3</li>
                  <li>PS 5: Surto +4 · Cura 3 Sup · Perdição 4</li>
                </ul>
              </div>
            </div>
          ) : system === "vtm_v20" ? (
            <div className="grid gap-3 @min-[550px]:grid-cols-2 @min-[950px]:grid-cols-4">
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-amber-300">Dificuldades (d10)</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li><span className="font-mono-num text-white">3</span> Trivial · <span className="font-mono-num text-white">4</span> Fácil · <span className="font-mono-num text-white">6</span> Padrão</li>
                  <li><span className="font-mono-num text-white">7</span> Desafiadora · <span className="font-mono-num text-white">8</span> Difícil · <span className="font-mono-num text-white">9</span> Quase Imp.</li>
                  <li><span className="text-rose-300">1</span> cancela 1 sucesso; só 1s = Falha Crítica.</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-rose-300">Penalidades de Ferimento</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>Escoriado: <span className="font-mono-num text-white">0</span> · Machucado / Ferido: <span className="font-mono-num text-amber-200">−1</span></li>
                  <li>Ferido Grav. / Espancado: <span className="font-mono-num text-orange-300">−2</span></li>
                  <li>Aleijado: <span className="font-mono-num text-rose-300">−5</span> · Incapacitado: sem ação</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-rose-300">Sangue / Turno (Geração)</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>13ª–10ª Ger.: Máx 10–13 · <span className="font-mono-num text-white">1/turno</span></li>
                  <li>9ª Ger.: Máx 14 · <span className="font-mono-num text-white">2/turno</span></li>
                  <li>8ª Ger.: Máx 15 · <span className="font-mono-num text-white">3/turno</span></li>
                  <li>7ª Ger.: Máx 20 · <span className="font-mono-num text-white">4/turno</span></li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-violet-300">Frenesi &amp; Virtudes</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>Autocontrole / Instinto: Dif. <span className="font-mono-num text-white">4–8</span> (5 sucessos).</li>
                  <li>Rötschreck (Coragem): Dif. <span className="font-mono-num text-white">5–8</span>.</li>
                  <li>1 ponto de FdV = 1 sucesso automático ou suprime por 1 turno.</li>
                </ul>
              </div>
            </div>
          ) : system === "ordem_paranormal" ? (() => {
            const table = getOrdemShieldRulesTable(edition);
            return (
              <div className="space-y-2.5" data-ordem-edition={edition}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-muted)]">
                  Edição ativa: {ordemEditions[edition]}
                </p>
                <div className="grid gap-3 @min-[550px]:grid-cols-2 @min-[950px]:grid-cols-4">
                  <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                    <p className="font-semibold text-cyan-300">DTs de Referência</p>
                    <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                      {table.difficulties.map((d) => (
                        <li key={d.label}>{d.label}: <span className="font-mono-num text-white">{d.dt}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                    <p className="font-semibold text-rose-300">Condições Principais</p>
                    <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                      {table.conditions.map((c) => (
                        <li key={c.name}><span className="text-white">{c.name}:</span> {c.summary}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                    <p className="font-semibold text-amber-300">PE / Turno por NEX</p>
                    <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                      {table.exposureRows.map((row) => (
                        <li key={row.nex}>
                          NEX <span className="font-mono-num text-white">{row.nex}%</span>: <span className="font-mono-num text-white">{row.peLimit}</span> PE/turno
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                    <p className="font-semibold text-violet-300">Regras da Edição & Membrana</p>
                    <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                      {table.notes.map((n) => (
                        <li key={n.title}><span className="text-white">{n.title}:</span> {n.summary}</li>
                      ))}
                      {table.membrane.map((m) => (
                        <li key={m.state}><span className="text-white">{m.state}:</span> {m.effect}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })() : system === "beyonders" ? (
            <dl className="grid gap-3 text-sm">{[
              ["Iniciativa", "Role um d6 por ponto de Raciocínio. Conte os sucessos e use Percepção para desempatar."],
              ["Teste de combate", "Monte a parada com d6 de atributo e d10 de perícia. Escolha os dados mantidos conforme a maestria e resolva a atuação na fase Tecelão."],
              ["Dano", "Role o ataque pela arma equipada na ficha. Aplique o dano à Vitalidade do alvo no cartão de combate."],
              ["Parada", "Role Instinto (d6) e Razão (d10). Sincronia Mítica transforma os dados de Instinto em Arcanos (d12)."],
              ["Maestria", "Dados gratuitos por Sequência: 9–8 = 1, 7–6 = 2, 5–4 = 3, 3–2 = 4, 1 = 5. Um dado extra precisa apresentar Corrupção."],
              ["Corrupção", "Divindade 0–2: Estável · 3–4: Sussurros · 5–6: Intrusão · 7–8: Metamorfose · 9: Beira do Abismo · 10: Rampager."],
              ["Agonia", "Ao chegar a zero de Vitalidade, inicie o Relógio da Morte com 2 + metade do Vigor, arredondada para baixo."],
              ["Dano · escala FPS", FPS_SCALE.join(" › ")],
              ["Atuação", "Gaste 1 para mitigar uma Corrupção ou obter vantagem narrativa. Gaste 2 para acrescentar um sucesso."]
            ].map(([title,rule])=><div key={title} className="rounded-lg bg-[#11131d] p-3"><dt className="font-display text-amber-200">{title}</dt><dd>{rule}</dd></div>)}</dl>
          ) : system === "assimilacao" ? (
            <div className="grid gap-3 @min-[550px]:grid-cols-2 @min-[950px]:grid-cols-4">
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-emerald-300">Símbolos dos Dados</p>
                <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <li className="flex items-center gap-1.5">
                    <AssimilationGlyph kind="sucesso" />
                    <span><strong className="text-white">Sucesso</strong> (Joaninha)</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <AssimilationGlyph kind="adaptacao" />
                    <span><strong className="text-white">Adaptação</strong> (Cervo)</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <AssimilationGlyph kind="pressao" />
                    <span><strong className="text-white">Pressão</strong> (Predador)</span>
                  </li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-amber-300">3 Faixas de Saúde</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li><span className="text-emerald-300">Verde Musgo (N6–N5):</span> sem penalidade.</li>
                  <li><span className="text-amber-300">Ocre (N4–N3):</span> −1 Sucesso em testes.</li>
                  <li><span className="text-rose-300">Sangue Seco (N2–N1):</span> −2 Sucessos / Inconsciente.</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-cyan-300">Empenho &amp; Assimilação</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li><span className="text-white">Empenho:</span> gasta 1 Pt. Det. (+1d10).</li>
                  <li><span className="text-white">Agir por Instinto:</span> troca dados por d12.</li>
                  <li><span className="text-white">Teste de Assimilação:</span> 1d10 + Nd12.</li>
                </ul>
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-3">
                <p className="font-semibold text-rose-300">Pressões Inoportunas</p>
                <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                  <li>Cada Pressão acumulada marca a mutação Inoportuna.</li>
                  <li>Ao atingir <span className="font-mono-num text-rose-300">10/10</span> totais: Perda Definitiva para a Assimilação.</li>
                </ul>
              </div>
            </div>
          ) : (
            <SecretNotesPanel
              campaignId={campaignId}
              entityType="campaign"
              entityId="rules-cheat"
              entityTitle="Cola de Regras da Mesa"
            />
          )}
        </div>
      ) : null}
    </section>
  );
}
