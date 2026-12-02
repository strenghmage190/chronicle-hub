import { memo } from "react";
import { Waves, Scale, Sparkles, AlertTriangle, Lock } from "lucide-react";
import { SEFIRAHS, getSefirahById } from "../../../../../data/sefirahs-data";
import type { Character, SefirahMasteryLevel } from "../../../../../types";

interface SefirahTabContentProps {
  character: Character;
  canUseSefirah: boolean;
  allowedSefirahIds?: string[];
  onUpdateCharacter: (patch: Partial<Character>) => void;
}

type SefirahUsage = {
  whispersUsedThisSession: number;
  certaintyWordUsedInArc: boolean;
  finalScalesUsedInCampaign: boolean;
};

type SefirahData = NonNullable<ReturnType<typeof getSefirahById>>;

const DEFAULT_USAGE: SefirahUsage = {
  whispersUsedThisSession: 0,
  certaintyWordUsedInArc: false,
  finalScalesUsedInCampaign: false,
};

const clampMastery = (value: number): SefirahMasteryLevel => {
  const next = Math.max(1, Math.min(5, Math.round(value || 1)));
  return next as SefirahMasteryLevel;
};

const SEFIRAH_THEME_KEYS = new Set([
  "chaos_sea",
  "river_of_eternal_darkness",
  "city_of_calamity",
]);

const getUsage = (character: Character): SefirahUsage => ({
  ...DEFAULT_USAGE,
  ...(character?.sefirahState?.usage ?? {}),
});

const normalizeAllowedIds = (allowedSefirahIds: string[]) =>
  new Set((allowedSefirahIds || []).map((id) => String(id).trim().toLowerCase()));

function resolveAvailableSefirahs(canUseSefirah: boolean, allowedSefirahIds: string[]): SefirahData[] {
  if (!canUseSefirah) return [];
  const allowed = normalizeAllowedIds(allowedSefirahIds);
  if (allowed.size === 0) return [...SEFIRAHS] as SefirahData[];

  return SEFIRAHS.filter((s) => !s.restrictedByWhitelist || allowed.has(String(s.id).trim().toLowerCase())) as SefirahData[];
}

function SefirahHero({ current, readOnly }: { current?: SefirahData; readOnly: boolean }) {
  return (
    <div className="sefirah-hero rounded-2xl border p-4 relative overflow-hidden">
      <div className="sefirah-hero-glow absolute inset-0 pointer-events-none" />
      <div className="sefirah-hero-oil absolute inset-0 pointer-events-none" />
      <div className="sefirah-hero-fracture absolute inset-0 pointer-events-none" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Waves className="w-4 h-4 sefirah-eyebrow" />
            <span className="text-xs uppercase tracking-[0.2em] sefirah-eyebrow">
              Laboratorio da Sefirah
            </span>
          </div>
          <h3 className="text-lg text-zinc-100 sefirah-title-font">
            {current?.name || "Sefirah nao vinculada"}
          </h3>
          <p className="text-xs text-zinc-300/80 mt-1 max-w-2xl">
            {current?.longDescription || "Selecione uma Sefirah para ativar o painel dedicado de dominio, paradoxos e janelas de poder."}
          </p>
        </div>

        {readOnly ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] sefirah-readonly-badge">
            <Lock className="w-3 h-3" /> Somente leitura
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] sefirah-editable-badge">
            <Sparkles className="w-3 h-3" /> Editavel
          </div>
        )}
      </div>
    </div>
  );
}

interface SefirahSelectionCardProps {
  character: Character;
  canUseSefirah: boolean;
  readOnly: boolean;
  current?: SefirahData;
  currentLevel: SefirahMasteryLevel;
  availableSefirahs: SefirahData[];
  onSetSefirah: (sefirahId: string) => void;
  onUpdateLevel: (delta: number) => void;
}

function SefirahSelectionCard({
  character,
  canUseSefirah,
  readOnly,
  current,
  currentLevel,
  availableSefirahs,
  onSetSefirah,
  onUpdateLevel,
}: SefirahSelectionCardProps) {
  const selectable = availableSefirahs.length > 0 ? availableSefirahs : current ? [current] : [];

  return (
    <section className="sefirah-surface rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4">
      <h4 className="text-sm text-zinc-200 mb-2 sefirah-title-font">Selecao</h4>

      {!canUseSefirah && !current && (
        <p className="text-xs text-zinc-500">Sem permissao para selecionar Sefirah neste personagem.</p>
      )}

      {(canUseSefirah || current) && (
        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-wider text-zinc-500">Escolher Sefirah</label>
          <select
            value={character?.sefirahId || ""}
            onChange={(e) => onSetSefirah(e.target.value)}
            disabled={readOnly}
            className="w-full bg-zinc-800 border border-zinc-700/70 rounded-xl px-3 py-2 text-sm text-zinc-200 disabled:opacity-50 sefirah-control"
          >
            <option value="">Nenhuma</option>
            {selectable.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      )}

      {current && (
        <div className="mt-4 space-y-2">
          <label className="text-[11px] uppercase tracking-wider text-zinc-500">Nivel de dominio</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateLevel(-1)}
              disabled={readOnly || currentLevel <= 1}
              className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 disabled:opacity-40 sefirah-control"
            >
              -
            </button>
            <div className="px-3 py-1.5 rounded-lg bg-zinc-800/70 border border-zinc-700 text-zinc-200 text-sm min-w-[120px] text-center sefirah-level-pill">
              Nivel {currentLevel}
            </div>
            <button
              type="button"
              onClick={() => onUpdateLevel(1)}
              disabled={readOnly || currentLevel >= 5}
              className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 disabled:opacity-40 sefirah-control"
            >
              +
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function SefirahEffectsCard({ current, currentLevel }: { current?: SefirahData; currentLevel: SefirahMasteryLevel }) {
  return (
    <section className="sefirah-surface rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4">
      <h4 className="text-sm text-zinc-200 mb-2 sefirah-title-font">Motor do Caos</h4>
      {!current && <p className="text-xs text-zinc-500">Sem Sefirah vinculada.</p>}

      {current && (
        <ul className="space-y-2 text-xs text-zinc-300">
          {(current.effectsByLevel[currentLevel] || []).map((effect, idx) => (
            <li key={`${current.id}-current-${idx}`} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 sefirah-effect-card">
              <div className="font-medium text-zinc-100">{effect.title}</div>
              <div className="text-zinc-400 mt-0.5">{effect.description}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SefirahParadoxLabCard() {
  return (
    <section className="sefirah-surface rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4">
      <h4 className="text-sm text-zinc-200 mb-2 sefirah-title-font">
        Laboratorio de Paradoxo
      </h4>
      <div className="text-xs text-zinc-400 space-y-1.5">
        <p className="flex items-center gap-1.5"><Scale className="w-3.5 h-3.5 text-amber-300" /> Avalie custos ao combinar Caminhos opostos no mesmo turno.</p>
        <p className="flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-red-300" /> Em niveis baixos, friccao pode consumir Vontade, Sanidade ou dano letal.</p>
      </div>
    </section>
  );
}

function SefirahUsageCard({
  usage,
  readOnly,
  onUpdateUsage,
}: {
  usage: SefirahUsage;
  readOnly: boolean;
  onUpdateUsage: (patch: Partial<SefirahUsage>) => void;
}) {
  return (
    <section className="sefirah-surface sefirah-usage-card rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4">
      <h4 className="text-sm text-zinc-200 mb-2 sefirah-title-font">
        Janelas de Uso
      </h4>
      <div className="space-y-2 text-xs text-zinc-300">
        <div className="flex items-center justify-between gap-3">
          <span>Sussurros dos Outros (sessao)</span>
          <input
            type="number"
            min={0}
            value={Number(usage.whispersUsedThisSession || 0)}
            onChange={(e) => onUpdateUsage({ whispersUsedThisSession: Math.max(0, Number(e.target.value || 0)) })}
            disabled={readOnly}
            className="w-20 bg-zinc-800 border border-zinc-700 rounded-md px-2 py-1 text-right disabled:opacity-50 sefirah-control"
          />
        </div>
        <label className="flex items-center justify-between gap-3">
          <span>Palavra da Certeza usada (arco)</span>
          <input
            type="checkbox"
            checked={Boolean(usage.certaintyWordUsedInArc)}
            onChange={(e) => onUpdateUsage({ certaintyWordUsedInArc: e.target.checked })}
            disabled={readOnly}
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Balanca Final usada (campanha)</span>
          <input
            type="checkbox"
            checked={Boolean(usage.finalScalesUsedInCampaign)}
            onChange={(e) => onUpdateUsage({ finalScalesUsedInCampaign: e.target.checked })}
            disabled={readOnly}
          />
        </label>
      </div>
    </section>
  );
}

export const SefirahTabContent = memo(function SefirahTabContent({
  character,
  canUseSefirah,
  allowedSefirahIds = [],
  onUpdateCharacter,
}: SefirahTabContentProps) {
  const availableSefirahs = resolveAvailableSefirahs(canUseSefirah, allowedSefirahIds);

  const current = getSefirahById(character?.sefirahId);
  const currentLevel = clampMastery(Number(character?.sefirahMasteryLevel || character?.sefirahState?.masteryLevel || 1));
  const themeKey = current?.id && SEFIRAH_THEME_KEYS.has(current.id) ? current.id : "default";

  const readOnly = !canUseSefirah;
  const usage = getUsage(character);

  const setSefirah = (sefirahId: string) => {
    if (!canUseSefirah) return;

    if (!sefirahId) {
      onUpdateCharacter({
        sefirahId: undefined,
        sefirahName: undefined,
        sefirahMasteryLevel: undefined,
        sefirahState: undefined,
      });
      return;
    }

    const selected = getSefirahById(sefirahId);
    if (!selected) return;

    const level = clampMastery(Number(character?.sefirahMasteryLevel || character?.sefirahState?.masteryLevel || 1));

    onUpdateCharacter({
      sefirahId: selected.id,
      sefirahName: selected.name,
      sefirahMasteryLevel: level,
      sefirahState: {
        id: selected.id,
        displayName: selected.name,
        masteryLevel: level,
        usage,
      },
    });
  };

  const updateLevel = (delta: number) => {
    if (!canUseSefirah || !current) return;
    const next = clampMastery(currentLevel + delta);
    onUpdateCharacter({
      sefirahMasteryLevel: next,
      sefirahState: {
        id: current.id,
        displayName: current.name,
        masteryLevel: next,
        usage,
      },
    });
  };

  const updateUsage = (patch: Partial<SefirahUsage>) => {
    if (!canUseSefirah || !current) return;
    onUpdateCharacter({
      sefirahState: {
        id: current.id,
        displayName: current.name,
        masteryLevel: currentLevel,
        usage: { ...usage, ...patch },
      },
    });
  };

  return (
    <div className="sefirah-tab space-y-4" data-sefirah-theme={themeKey}>
      <div className="sefirah-world-veil" aria-hidden="true" />
      <div className="sefirah-world-sparks" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <SefirahHero current={current ?? undefined} readOnly={readOnly} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SefirahSelectionCard
          character={character}
          canUseSefirah={canUseSefirah}
          readOnly={readOnly}
          current={current ?? undefined}
          currentLevel={currentLevel}
          availableSefirahs={availableSefirahs}
          onSetSefirah={setSefirah}
          onUpdateLevel={updateLevel}
        />

        <SefirahEffectsCard current={current ?? undefined} currentLevel={currentLevel} />
      </div>

      {current && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SefirahParadoxLabCard />
          <SefirahUsageCard usage={usage} readOnly={readOnly} onUpdateUsage={updateUsage} />
        </div>
      )}
    </div>
  );
});
