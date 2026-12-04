import { useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Skull, Sparkles } from 'lucide-react';
import { BeyondersCrest } from '@/components/ui/BeyondersCrest';
import type { Bloodline } from '../../../data/bloodlines-data';
import './bloodline-gallery.css';

interface Step5BloodlineProps {
    medallionOnly?: boolean;
    bloodlines: Bloodline[];
    selectedBloodline: string;
    setSelectedBloodline: (value: string) => void;
}

const colors: Record<string, string> = {
    none: '#94a3b8', augustus: '#60a5fa', sanguine: '#e11d48', tudor: '#dc2626',
    antigono: '#a855f7', castiya: '#eab308', medici: '#f97316', sauron: '#b91c1c', einhorn: '#d97706',
};
const heraldry = (id: string) => ({ '--house': colors[id] ?? colors.none } as CSSProperties);

function Effects({ entries }: { entries: string[] }) {
    return <ul className="mt-3 space-y-3">{entries.map(entry => {
        const [, title, effect] = entry.match(/^(.+?)(?:\s*:\s*|\s+(?=\([+-])|\s+(?=em \d+$))(.+)$/) ?? ['', entry, ''];
        return <li key={entry}><strong className="block font-display text-lg">{title}</strong>
            {effect && <p className="text-sm leading-relaxed text-slate-200">{effect}</p>}</li>;
    })}</ul>;
}

export function Step5Bloodline({ bloodlines, selectedBloodline, setSelectedBloodline, medallionOnly }: Step5BloodlineProps) {
    const [focus, setFocus] = useState(selectedBloodline);
    const reduce = useReducedMotion();
    const house = bloodlines.find(b => b.id === focus)!;
    const common = house.id === 'none';
    const sealed = selectedBloodline === focus;

    return <section className="bloodline-gallery space-y-5">
        <div role="group" aria-label="Galeria de brasões" className="house-standards">
            {bloodlines.map(b => <button type="button" key={b.id} aria-label={b.name} aria-pressed={focus === b.id} title={b.name}
                style={heraldry(b.id)} className="house-standard" onClick={() => { setFocus(b.id); if (b.id === 'none') setSelectedBloodline('none'); }}>
                <BeyondersCrest medallionOnly={medallionOnly} kind="bloodline" id={b.id} name={b.name} />
                <span className="whitespace-nowrap font-display">{b.id === 'none' ? 'Sangue Comum' : b.name.replace(/^Linhagem /, '').split(' (')[0]}</span>
                <span className="house-cost">{b.cost} PB</span>
            </button>)}
        </div>
        <AnimatePresence initial={false} mode="wait">
            <motion.article key={focus} aria-label="Balança do Sangue" style={heraldry(house.id)}
                initial={{ opacity: 0, y: reduce ? 0 : -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .12 }}
                className="house-charter relative isolate overflow-hidden rounded-2xl border border-[#d6aa5e]/30 p-4 backdrop-blur-md sm:p-6">
                <div aria-hidden="true" className="house-watermark"><BeyondersCrest medallionOnly={medallionOnly} kind="bloodline" id={house.id} name={house.name} /></div>
                <header className="house-heading">
                    <BeyondersCrest medallionOnly={medallionOnly} kind="bloodline" id={house.id} name={house.name} />
                    <div className="house-legend"><h3 className="font-display text-2xl">{house.name}</h3>
                        <p className="mt-1 italic text-[#e3d7c3]">{house.description}</p></div>
                    <span className="house-cost self-start">{house.cost} PB</span>
                </header>
                <div aria-hidden="true" className="house-divider">◆</div>
                <div className="grid gap-4 md:grid-cols-2">
                    <section className="rounded-lg border border-[#d6aa5e]/25 bg-linear-to-b from-[#d6aa5e]/10 to-transparent p-4">
                        <h4 className="flex items-center gap-2 font-display text-xl"><Sparkles size={17} className="text-amber-300" aria-hidden/>Dádivas do Sangue</h4>
                        {common ? <p className="mt-2 text-slate-300">Sem privilégios hereditários.</p> : <Effects entries={house.privileges}/>}
                    </section>
                    <section className="rounded-lg border border-rose-500/25 bg-linear-to-b from-rose-950/35 to-transparent p-4">
                        <h4 className="flex items-center gap-2 font-display text-xl"><Skull size={17} className="text-rose-300" aria-hidden/>Preço da Linhagem</h4>
                        {common ? <p className="mt-2 text-slate-300">Sem maldições ou inimigos de linhagem.</p> : <Effects entries={house.curses}/>}
                        {!!house.enemies?.length && <div className="mt-4 border-t border-rose-300/25 pt-3"><strong className="text-rose-200">Inimigos automáticos</strong>
                            {house.enemies.map(e => <p key={e.name}>{e.name} · nível {e.level}</p>)}</div>}
                    </section>
                </div>
                <button type="button" disabled={sealed} onClick={() => setSelectedBloodline(focus)} className="house-confirm">
                    {sealed ? <><Check size={16} aria-hidden/>Linhagem Selada</> : `✦ Assumir esta Linhagem (−${house.cost} PB)`}
                </button>
            </motion.article>
        </AnimatePresence>
    </section>;
}
