import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FlaskConical } from 'lucide-react';
import { Step4Pathway } from '../../../../../components/characterCreation/steps/Step4Pathway';
import { exteriorPaths } from '../../../../../data/pathwayPermissions';
import { BASE_PATHWAYS, PATHWAY_DISPLAY_NAMES } from '../../../../../data/pathwayChoices';
import PATHWAYS_DATA from '../../../../../data/pathways';
import { PATHWAY_DESCRIPTIONS } from '../../../../../data/pathway-descriptions';
import { potionDigestion, potionTransition } from '../../../../../lib/potionRitual';
import { rollPotionStability } from '@/lib/dice/engine';
import { getPathwaySymbol } from '@/lib/systems/beyondersAssets';
import type { SheetProps } from '../../../../../contract';
import { useAwakeningAllocation } from './useAwakeningAllocation';

import './potionRitual.css';

export function BeyonderAscensionModal({ agent, d, primary, permissions, onClose, commitPotion }: {
  agent: SheetProps['agent']; d: any; primary: string; permissions: SheetProps['permissions']; onClose(): void; commitPotion: SheetProps['commitPotion'];
}) {
  const [source] = useState(agent);
  const [sheet] = useState(d);
  const ch = source.character;
  const [awakening] = useState(Boolean(ch.isMundane && !primary));
  const [pathway, setPathway] = useState(primary);
  const [step, setStep] = useState(awakening ? 1 : 2);
  const [scene, setScene] = useState('');
  const [freeNodeId, setFreeNodeId] = useState('');
  const [stability, setStability] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof rollPotionStability> | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const allocation = useAwakeningAllocation(source, sheet);
  const choices = [...BASE_PATHWAYS, ...exteriorPaths.filter(path => permissions[path.key]).map(path => path.pathway)];
  const plan = awakening && !choices.includes(pathway) ? null : potionTransition(source, pathway, awakening ? allocation.attributes : source.attributes, freeNodeId);
  const symbol = getPathwaySymbol(pathway);
  const color = symbol?.color ?? '#cbaa78';
  const digest = potionDigestion(ch);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [step, result]);

  async function drink() {
    if (!plan || result || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const attrs = plan.patch.attributes;
      const test = stability ? rollPotionStability(attrs.vigor ?? 1, attrs.autocontrole ?? 1, ch.sequence ?? 9) : undefined;
      await Promise.all([commitPotion({ source, patch: { ...plan.patch, ...(awakening && { habilidades: allocation.habilidades }) },
        label: plan.label, digestion: awakening ? null : Math.floor(digest.percentage), scene: scene.trim(), stability: test }),
        new Promise(resolve => setTimeout(resolve, reduced ? 0 : 420))]);
      if (test) setResult(test);
      else onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível registrar a poção. Tente novamente.');
    } finally { lock.current = false; setBusy(false); }
  }

  return <dialog ref={dialog} aria-labelledby="potion-title" onCancel={e => { e.preventDefault(); if (!lock.current) onClose(); }}
    className="potion-ritual" style={{ '--potion-color': color } as CSSProperties}>
    {symbol && <img className="ritual-watermark" src={symbol.src} alt="" />}
    <header><div><small>Ritual da Poção · {awakening ? step : step - 1} de {awakening ? 3 : 2}</small>
      <h2 id="potion-title">{result ? 'Resultado da consagração' : step === 1 ? 'Escolha o Caminho' : step === 3 ? 'Consagração' : awakening ? 'Prepare a Poção' : 'Nova Sequência & Ganhos'}</h2>
      {!awakening && step === 2 && digest.atRisk && <span className="ritual-risk">Digestão {Math.floor(digest.percentage)}% · Risco de Perda de Controle</span>}</div>
      <button disabled={busy} aria-label="Fechar ritual" onClick={onClose}>×</button>
    </header>
    <div className="ritual-body" ref={body}>
    {step === 1 && <Step4Pathway compact companionType="humano" pathwayDisplayNames={PATHWAY_DISPLAY_NAMES} pathwaysData={PATHWAYS_DATA}
      selectedPathway={pathway} setSelectedPathway={setPathway} pathways={choices} pathwayDescriptions={PATHWAY_DESCRIPTIONS}
      permissions={{}} selectedSecondaryPathways={[]} setSelectedSecondaryPathways={() => {}} />}
    {step > 1 && plan && <>
      <div className={'ritual-stage' + (step === 3 ? ' centered' : '')}>
        <motion.div className="ritual-medal" animate={busy && !reduced ? { scale: [1, 1.1, 1] } : { scale: 1 }}>
          {symbol ? <img src={symbol.src} alt="" /> : <FlaskConical size={40}/>}
        </motion.div><div><small>{PATHWAY_DISPLAY_NAMES[pathway] ?? pathway} · Sequência {plan.sequence}</small>
          <h3>{plan.powers[0].nome}</h3></div>
      </div>
      {!result && <section aria-label="Sobre a poção" className="ritual-powers">
        <p>{PATHWAYS_DATA[pathway]?.description || PATHWAY_DESCRIPTIONS[pathway]?.shortDescription}</p>
        {plan.powers.map(power => <article key={power.nome}>
          {plan.powers.length > 1 && <h4>{power.nome}</h4>}
          {power.desc && <p>{power.desc}</p>}
          {power.bonus && <p><strong>Benefício</strong> · {power.bonus}</p>}
          {power.burden && <p><strong>Fardo</strong> · {power.burden}</p>}
        </article>)}
      </section>}
      {step === 2 ? <>
        <dl className="ritual-gains">{[
          ['Vitalidade', sheet.vitality.max, plan.patch.character.maxVitality],
          ['Espiritualidade', awakening ? 0 : sheet.spirituality.max, plan.patch.character.maxSpirituality],
          ['Humanidade ◆ Divindade', (ch.humanity ?? 10) + ' ◆ ' + (ch.divinity ?? 0), plan.patch.character.humanity + ' ◆ ' + plan.patch.character.divinity]
        ].map(([key, before, after]) => <div key={key}><dt>{key}</dt><dd>{before} → <strong>{after}</strong></dd></div>)}</dl>
        <ul className="ritual-chips">{plan.particles.map(p => <li key={p.name}>{p.name} · {p.translation}</li>)}</ul>
        {plan.baseNodes.length > 0 && (
          <fieldset className="ritual-allocation">
            <legend>Habilidade gratuita da Sequência {plan.sequence}</legend>
            {plan.baseNodes.map(node => (
              <label key={node.id} className="btn-ghost-glass flex min-h-11 items-center gap-2">
                <input type="radio" className="input-dark" name="potion-free-node" checked={freeNodeId === node.id}
                  onChange={() => setFreeNodeId(node.id)} />
                {node.label}
              </label>
            ))}
          </fieldset>
        )}
        {awakening && allocation.controls}
      </> : result ? <motion.section aria-live="polite" className="ritual-result"
        initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }}>
        <h3>{result.successes > 0 && result.corruption === 0 ? 'Estável' : 'Risco · Sussurros'}</h3>
        <p>{result.successes} sucesso(s) · {result.corruption} corrupção nos dados mantidos</p>
        <ul className="ritual-chips">{result.dice.map(die => <li key={die.id} data-kept={die.selecionado}>
          {die.tipo} · {die.valorNumerico} · {die.simbolos.map(s => ({ S: 'Sucesso', C: 'Corrupção', A: 'Atuação', null: 'Vazio' })[s]).join(' + ')}
          {die.selecionado && ' · Mantido'}</li>)}</ul>
      </motion.section> : <div className="ritual-final">
        <label>Nota do Ritual / Ingredientes (opcional)
          <textarea disabled={busy} rows={3} maxLength={800} value={scene} onChange={e => setScene(e.target.value)} /></label>
        <label className="ritual-toggle"><input type="checkbox" checked={stability} disabled={busy} onChange={e => setStability(e.target.checked)} />
          <span>Rolar Teste de Estabilidade ao beber<small>Vigor + Autocontrole · O resultado será registrado na mesa.</small></span></label>
      </div>}
    </>}
    </div>
    <footer>
      {error && <p role="alert">{error}</p>}
      {step === 2 && awakening && allocation.pending && <p role="status">Pontos a distribuir · {allocation.pending}</p>}
      <div>{step > (awakening ? 1 : 2) && !result && <button disabled={busy} onClick={() => setStep(step - 1)}>Voltar</button>}
      {result ? <button className="ritual-gold" onClick={onClose}>Concluir e Abrir Ficha</button>
      : step < 3 ? <button className="ritual-gold" disabled={!plan || (step === 2 && ((awakening && !allocation.complete) || (plan.baseNodes.length > 0 && !plan.freeNode)))} onClick={() => setStep(step + 1)}>Continuar</button>
      : <button className="ritual-gold" disabled={busy} onClick={drink}>{busy ? 'Consagrando…' : '✦ Beber a Poção'}</button>}</div>
    </footer>
  </dialog>;
}
