import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Church, Flame, Lamp } from 'lucide-react';
import { BeyondersCrest } from '@/components/ui/BeyondersCrest';
import type { Affiliation } from '../../../data/affiliations-data';

interface Step6AffiliationProps {
    affiliations: Affiliation[];
    selectedAffiliation: string;
    isHumanMundaneStart: boolean;
    affiliationStatus: number;
    onConfirm: (id: string, status: number) => void;
}

const portals = [
    { id: 'orthodox', label: 'Igrejas Ortodoxas', Icon: Church },
    { id: 'secret', label: 'Seitas Secretas', Icon: Flame },
    { id: 'none', label: 'Sem Afiliação', Icon: Lamp },
] as const;
type Portal = typeof portals[number]['id'] | 'all';

export function Step6Affiliation({ affiliations, selectedAffiliation, affiliationStatus, isHumanMundaneStart, onConfirm }: Step6AffiliationProps) {
    const current = affiliations.find(a => a.id === selectedAffiliation)!;
    const [portal, setPortal] = useState<Portal>(current.id === 'none' ? 'none' : current.type);
    const [focus, setFocus] = useState(current.id);
    const [draftRank, setDraftRank] = useState(1);
    const panel = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const org = affiliations.find(a => a.id === focus)!;
    const independent = org.id === 'none';
    const secret = org.type === 'secret';
    const confirmed = org.id === selectedAffiliation;
    const rank = confirmed ? affiliationStatus : draftRank;
    const benefit = org.statusBenefits.find(b => b.status === rank);
    const list = affiliations.filter(a => a.id !== 'none' && (portal === 'all' || a.type === portal));
    function inspect(id: string) {
        setFocus(id);
        setDraftRank(1);
    }
    function openPortal(next: Portal) {
        setPortal(next);
        if (next === 'none') {
            inspect('none');
            onConfirm('none', 0);
        } else if (independent || (next !== 'all' && org.type !== next)) {
            inspect(affiliations.find(a => a.id !== 'none' && (next === 'all' || a.type === next))!.id);
        }
    }
    return <section aria-label="Afiliação" className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-display text-2xl">Afiliação</h3>
            <button type="button" aria-pressed={portal === 'all'} onClick={() => openPortal(portal === 'all' ? org.type : 'all')}
                className="min-h-11 px-2 text-sm text-amber-200 underline decoration-amber-200/40 underline-offset-4">Ver Todas (12)</button></div>
        <div role="group" aria-label="Polaridade" className="grid grid-cols-3 gap-2">
            {portals.map(({ id, label, Icon }) => <button key={id} aria-pressed={portal === id} onClick={() => openPortal(id)}
                className="flex min-w-0 flex-col items-center gap-1 rounded-t-[50%] border border-amber-200/20 bg-[#161621] px-1 pb-2 pt-4 text-sm aria-pressed:border-[#ddbd81] aria-pressed:bg-[#302a31]">
                <Icon size={20} aria-hidden className={id === 'secret' ? 'text-rose-300' : 'text-amber-200'} />{label}
            </button>)}
        </div>
        <div className="relative isolate space-y-4 overflow-hidden rounded-md border border-white/10 bg-[#171622] p-3 sm:p-5">
            <motion.div aria-hidden className="pointer-events-none absolute inset-0 -z-10" animate={{ backgroundColor: independent ? '#1c2027' : secret ? '#321925' : '#302a22' }} transition={{ duration: reduce ? 0 : .24 }} />
            {!independent && <div role="group" aria-label="Organizações" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {list.map(a => <button key={a.id} type="button" aria-label={a.name} aria-pressed={a.id === focus} onClick={() => { inspect(a.id); panel.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'instant' : 'smooth' }); }}
                    className={'flex flex-col items-center gap-2 border p-3 text-center aria-pressed:ring-2 aria-pressed:ring-inset ' +
                        (a.type === 'orthodox' ? 'rounded-t-[3rem] border-amber-200/25 bg-[linear-gradient(55deg,#211e2b,#41372c_50%,#252631)] aria-pressed:ring-amber-300' : 'rounded border-dashed border-rose-300/40 bg-[#281625] aria-pressed:ring-rose-300')}>
                    <BeyondersCrest id={a.id} kind="faction" name={a.name} />
                    <strong className="font-display text-lg">{a.name}</strong><span className="text-sm leading-snug text-slate-300">{a.description}</span>
                </button>)}
            </div>}
            <div ref={panel} className="scroll-mt-3">
            <AnimatePresence mode="wait" initial={false}>
                <motion.article key={focus} aria-label="Painel de juramento" initial={{ opacity: 0, y: reduce ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : .12 }} className="space-y-4 border-t border-white/20 bg-[#14131c]/85 p-4">
                    <header className="flex items-center gap-3 [&_[role=img]]:size-16">
                        <BeyondersCrest id={org.id} kind="faction" name={org.name} /><div>
                            <span className={'text-xs tracking-widest ' + (secret ? 'text-rose-300' : 'text-amber-200')}>{independent ? 'Independente' : secret ? 'Secreta · PROIBIDO' : 'Ortodoxa'}</span>
                            <h3 className="font-display text-2xl">{org.name}</h3></div></header>
                    <p>{org.description}</p>
                    {independent ? <p className="text-slate-300">Você age por conta própria, sem deveres formais ou posto na hierarquia.</p> : <>
                        <h4 className="font-display text-xl">Deveres e dogmas</h4><p className="italic text-[#e6d6c6]">{org.philosophy}</p>
                        <ul className="list-disc space-y-2 pl-5">{org.duties.map(d => <li key={d}>{d}</li>)}</ul>
                        <section className="space-y-3 border-y border-amber-200/20 py-4"><h4 className="font-display text-xl">Escada de Status</h4>
                            <p>O primeiro ponto é gratuito. {isHumanMundaneStart ? 'Agentes mundanos começam no nível 1.' : 'Os níveis seguintes usam pontos de Antecedentes.'}</p>
                            <div role="group" aria-label="Nível de Status" className="flex flex-wrap gap-2">{org.statusBenefits.map(b => <button key={b.status}
                                aria-label={`Status ${b.status} · ${b.title}`} title={b.title} disabled={isHumanMundaneStart && b.status > 1} aria-pressed={b.status === rank}
                                onClick={() => confirmed ? onConfirm(org.id, b.status) : setDraftRank(b.status)}
                                className="size-11 rounded-full border border-amber-200/40 text-amber-100 aria-pressed:bg-[#dec189] aria-pressed:text-[#231d20] disabled:opacity-35">{b.status}</button>)}</div>
                            {benefit && <div aria-live="polite"><h5 className="font-display text-lg">{rank} · {benefit.title}</h5><p>{benefit.description}</p>
                                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{benefit.benefits.map(b => <li key={b}>{b}</li>)}</ul></div>}
                        </section>
                        <button type="button" disabled={confirmed} onClick={() => onConfirm(focus, rank)} className={'min-h-11 rounded px-4 py-2 ' + (secret ? 'bg-[#633147] text-rose-100' : 'bg-[#dcc08b] text-[#241e22]')}>
                            {confirmed ? '✓ Juramento firmado' : secret ? '☠ Firmar Pacto Oculto' : '✦ Prestar Juramento'}
                        </button>
                    </>}
                </motion.article>
            </AnimatePresence>
            </div>
        </div>
    </section>;
}
