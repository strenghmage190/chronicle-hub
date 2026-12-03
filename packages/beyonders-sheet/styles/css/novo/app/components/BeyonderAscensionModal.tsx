import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FlaskConical } from 'lucide-react';
import { Step4Pathway } from '../../../../../components/characterCreation/steps/Step4Pathway';
import { BASE_PATHWAYS, PATHWAY_DISPLAY_NAMES } from '../../../../../data/pathwayChoices';
import PATHWAYS_DATA from '../../../../../data/pathways';
import { PATHWAY_DESCRIPTIONS } from '../../../../../data/pathway-descriptions';
import { potionDigestion, potionTransition } from '../../../../../lib/potionRitual';
import { rollPotionStability } from '@/lib/dice/engine';
import { getPathwaySymbol } from '@/lib/systems/beyondersAssets';
import type { SheetProps } from '../../../../../contract';
import { useAwakeningAllocation } from './useAwakeningAllocation';

const action = 'min-h-11 rounded-md bg-amber-200 px-4 py-2 font-semibold text-zinc-950 disabled:opacity-40';
export function Digestao({ percentage }: { percentage: number }) {
  return <label className="block space-y-1 text-sm text-amber-100">
    Digestão da Poção · {Math.floor(percentage)}%
    <progress className="block h-2 w-full accent-amber-400" max={100} value={percentage} />
  </label>;
}

export function BeyonderAscensionModal({ agent, d, primary, permissions, onClose, commitPotion }: {
  agent: SheetProps['agent']; d: any; primary: string; permissions: SheetProps['permissions']; onClose(): void; commitPotion: SheetProps['commitPotion'];
}) {
  const [source] = useState(agent);
  const [sheet] = useState(d);
  const ch = source.character;
  const awakening = Boolean(ch.isMundane && !primary);
  const [pathway, setPathway] = useState(primary);
  const [step, setStep] = useState(1);
  const [scene, setScene] = useState('');
  const [stability, setStability] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const allocation = useAwakeningAllocation(source, sheet);
  const plan = potionTransition(source, pathway, awakening ? allocation.attributes : source.attributes);
  const symbol = getPathwaySymbol(pathway);
  const color = symbol?.color ?? '#cbaa78';
  const digest = potionDigestion(ch);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => { dialog.current?.scrollTo(0, 0); }, [step]);

  async function drink() {
    if (!plan || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const attrs = plan.patch.attributes;
      const test = stability ? rollPotionStability(attrs.vigor ?? 1, attrs.autocontrole ?? 1, ch.sequence ?? 9) : undefined;
      await Promise.all([commitPotion({ source, patch: { ...plan.patch, ...(awakening && { habilidades: allocation.habilidades }) },
        label: plan.label, digestion: awakening ? null : Math.floor(digest.percentage), scene: scene.trim(), stability: test }),
        new Promise(resolve => setTimeout(resolve, reduced ? 0 : 420))]);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível registrar a poção. Tente novamente.');
    } finally { lock.current = false; setBusy(false); }
  }

  return <dialog ref={dialog} aria-labelledby="potion-title" onCancel={e => { e.preventDefault(); if (!lock.current) onClose(); }}
    className="fixed inset-0 m-auto max-h-[92dvh] w-[min(56rem,95vw)] overflow-y-auto rounded-2xl border border-amber-200/30 bg-[#14131c] p-4 text-zinc-100 shadow-2xl backdrop:bg-black/80 sm:p-7">
    <div className="mb-5 flex items-start justify-between gap-4">
      <div><p className="text-xs text-amber-200">Ritual da Poção · {step} de 3</p>
        <h2 id="potion-title" className="font-display text-2xl">{['', awakening ? 'Escolha o Caminho' : 'A digestão da poção', 'Prepare a poção', 'Consagração'][step]}</h2></div>
      <button disabled={busy} aria-label="Fechar ritual" className="size-11 text-xl" onClick={onClose}>×</button>
    </div>
    {step === 1 && (awakening ? <Step4Pathway companionType="humano" pathwayDisplayNames={PATHWAY_DISPLAY_NAMES} pathwaysData={PATHWAYS_DATA}
      selectedPathway={pathway} setSelectedPathway={setPathway} pathways={BASE_PATHWAYS} pathwayDescriptions={PATHWAY_DESCRIPTIONS}
      permissions={{}} selectedSecondaryPathways={[]} setSelectedSecondaryPathways={() => {}} /> : <div className="space-y-4">
      <Digestao percentage={digest.percentage} />
      {digest.atRisk && <p role="note" className="rounded-lg border border-rose-400/50 bg-rose-950/60 p-4 text-rose-100">Risco de Perda de Controle. A poção está apenas {Math.floor(digest.percentage)}% digerida. Você pode prosseguir, mas a corrupção ameaça o ritual.</p>}
    </div>)}
    {step === 1 && awakening && (permissions.can_see_pathway_patriarca || permissions.can_see_pathway_devorador) && <label className="mt-3 block">Caminho secreto autorizado<select className="ml-2 bg-zinc-900" value={BASE_PATHWAYS.includes(pathway) ? '' : pathway} onChange={e => setPathway(e.target.value)}><option value="">Selecione</option>{['Patriarca', 'Devorador'].filter(name => permissions['can_see_pathway_' + name.toLowerCase()]).map(name => <option key={name} value={'CAMINHO DO ' + name.toUpperCase()}>{name}</option>)}</select></label>}
    {step > 1 && plan && <div className="space-y-4">
      <motion.div animate={{ scale: busy && !reduced ? [1, 1.12, 1] : 1 }} className="flex items-center gap-4 rounded-xl p-4"
        style={{ background: 'radial-gradient(ellipse at left,' + color + '44, transparent 75%)' }}>
        <FlaskConical size={48} color={color}/><div><strong className="font-display text-xl">{plan.powers[0].nome}</strong>
        <p>{PATHWAY_DISPLAY_NAMES[pathway] ?? pathway} · Sequência {plan.sequence}</p></div>
        {symbol && <img className="ml-auto size-14 object-contain" src={symbol.src} alt="" />}</motion.div>
      {step === 2 ? <>
        <h3 className="font-display text-lg">Antes → Depois</h3>
        <dl className="divide-y divide-zinc-700">{[
          ['Estado', awakening ? 'Mundano' : 'Seq. ' + ch.sequence, 'Seq. ' + plan.sequence + ' · ' + plan.powers[0].nome],
          ['Vitalidade máxima', sheet.vitality.max, plan.patch.character.maxVitality],
          ['Espiritualidade máxima', awakening ? 0 : sheet.spirituality.max, plan.patch.character.maxSpirituality],
          ['Humanidade ◆ Divindade', (ch.humanity ?? 10) + ' ◆ ' + (ch.divinity ?? 0), plan.patch.character.humanity + ' ◆ ' + plan.patch.character.divinity]
        ].map(([key, before, after]) => <div key={key} className="flex flex-wrap justify-between gap-2 py-2"><dt>{key}</dt><dd>{before} → {after}</dd></div>)}</dl>
        <h3 className="font-display text-lg">Habilidades e partículas</h3>
        <ul className="list-disc space-y-2 pl-5">{plan.powers.map(p => <li key={p.nome}><strong>{p.nome}</strong> · {p.bonus ?? p.desc}</li>)}
          {plan.particles.map(p => <li key={p.name}>{p.name} · {p.translation}</li>)}</ul>
        <label className="block">{plan.sequence <= 5 ? 'Ritual de avanço' : 'Cena ou ingredientes'} (opcional)
          <textarea maxLength={800} value={scene} onChange={e => setScene(e.target.value)} className="mt-2 block w-full rounded-lg border border-zinc-600 bg-zinc-950 p-3" /></label>
        {awakening && allocation.controls}
      </> : <label className="flex items-start gap-3 rounded-lg border border-zinc-700 p-4"><input type="checkbox" checked={stability} disabled={busy} onChange={e => setStability(e.target.checked)} />
        <span>Rolar Teste de Estabilidade ao beber<small className="block text-zinc-300">{stability ? 'Vigor e Autocontrole. A maestria retém automaticamente as melhores faces. O resultado vai para a mesa.' : 'Consagração direta pela narrativa.'}</small></span></label>}
    </div>}
    {error && <p role="alert" className="mt-4 text-rose-200">{error}</p>}
    <footer className="mt-5 flex flex-wrap justify-end gap-3">
      {step > 1 && <button disabled={busy} className="px-3" onClick={() => setStep(step - 1)}>Voltar</button>}
      {step < 3 ? <button className={action} disabled={!plan || (step === 2 && awakening && !allocation.complete)} onClick={() => setStep(step + 1)}>Continuar</button>
      : <button className={action} disabled={busy} onClick={drink}>{busy ? 'Consagrando…' : awakening ? '🧪 Beber a Poção & Despertar' : '🧪 Consumir Poção & Ascender'}</button>}
    </footer>
  </dialog>;
}
