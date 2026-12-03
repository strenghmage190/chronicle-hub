import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BeyondersCrest } from '@/components/ui/BeyondersCrest';
import type { Bloodline } from '../../../data/bloodlines-data';

interface Step5BloodlineProps {
    bloodlines: Bloodline[];
    selectedBloodline: string;
    setSelectedBloodline: (value: string) => void;
}

export function Step5Bloodline({ bloodlines, selectedBloodline, setSelectedBloodline }: Step5BloodlineProps) {
    const [focus, setFocus] = useState(selectedBloodline);
    const [query, setQuery] = useState('');
    const reduce = useReducedMotion();
    const house = bloodlines.find(b => b.id === focus)!;
    const common = house.id === 'none';
    const shortName = (b: Bloodline) => b.id === 'none' ? 'Sangue Comum' : b.name.replace(/^Linhagem /, '').split(' (')[0];
    const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const matches = bloodlines.filter(b => fold(b.name + ' ' + shortName(b)).includes(fold(query.trim())));

    return <section className="space-y-5">
        <input type="search" aria-label="Buscar linhagem" placeholder="Buscar linhagem" value={query} onChange={e => setQuery(e.target.value)}
            className="min-h-11 w-full rounded-md border border-amber-200/25 bg-[#13121a] px-3 sm:max-w-xs" />
        <div role="group" aria-label="Galeria de brasões" className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-9">
            {matches.map(b => <button type="button" key={b.id} aria-label={b.name} aria-pressed={focus === b.id} title={b.name}
                onClick={() => { setFocus(b.id); if (b.id === 'none') setSelectedBloodline('none'); }}
                className="flex min-w-0 flex-col items-center gap-1 rounded-b-[1.5rem] border border-amber-200/20 bg-[#19151e] px-1 py-2 text-center aria-pressed:border-[#e1be7e] aria-pressed:bg-[#392a2c]">
                <BeyondersCrest kind="bloodline" id={b.id} name={b.name} />
                <span className="font-display text-sm">{shortName(b)}</span><span className="rounded-full bg-[#432d2e] px-2 text-xs text-[#f4d49f]">{b.cost} PB</span>
            </button>)}
        </div>
        {!matches.length && <p role="status">Nenhuma linhagem encontrada.</p>}
        <AnimatePresence initial={false} mode="wait">
            <motion.article key={focus} aria-label="Balança do Sangue" initial={{ opacity: 0, y: reduce ? 0 : -6, scaleY: reduce ? 1 : .97 }} animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .12 }} className="origin-top space-y-5 border-y-2 border-double border-[#ae9468] bg-[#221d21]/95 p-4 sm:p-6">
                <header className="flex items-center gap-4 [&_[role=img]]:size-16">
                    <BeyondersCrest kind="bloodline" id={house.id} name={house.name} />
                    <div><p className="text-sm text-amber-200">{house.cost} PB</p><h3 className="font-display text-2xl">{house.name}</h3></div>
                </header>
                <p className="italic text-[#e7d7bf]">{house.description}</p>
                <div className="grid gap-4 md:grid-cols-2">
                    <section className="border-t border-[#c8ad75] bg-[#292722] p-4"><h4 className="font-display text-xl text-amber-200">✦ Dádivas do Sangue</h4>
                        {common ? <p>Sem privilégios hereditários.</p> : <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-amber-300">{house.privileges.map(p => <li key={p}>{p}</li>)}</ul>}
                    </section>
                    <section className="border-t border-[#bc7782] bg-[#302027] p-4"><h4 className="font-display text-xl text-rose-200">☠ Preço da Linhagem</h4>
                        {common ? <p>Sem maldições ou inimigos de linhagem.</p> : <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-rose-300">{house.curses.map(c => <li key={c}>{c}</li>)}</ul>}
                        {!!house.enemies?.length && <div className="mt-4 border-t border-rose-300/25 pt-3"><strong className="text-rose-200">Inimigos automáticos</strong>
                            {house.enemies.map(e => <p key={e.name}>{e.name} · nível {e.level}</p>)}</div>}
                    </section>
                </div>
                <button type="button" disabled={selectedBloodline === focus} onClick={() => setSelectedBloodline(focus)}
                    className="min-h-11 rounded bg-[#dfc28d] px-4 py-2 text-[#251c20] disabled:bg-[#473b35] disabled:text-amber-100">
                    {common ? '✓ Sangue Comum' : selectedBloodline === focus ? '✓ Linhagem Selecionada' : `✦ Assumir esta Linhagem (−${house.cost} PB)`}
                </button>
            </motion.article>
        </AnimatePresence>
    </section>;
}
