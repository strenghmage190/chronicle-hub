import { getBeyondersBloodlineCrestSrc } from "@/lib/systems/beyondersAssets";
import { BeyondersCrest } from "@/components/ui/BeyondersCrest";
import React from 'react';

interface Step5BloodlineProps {
    bloodlines: any[];
    selectedBloodline: string;
    setSelectedBloodline: (value: string) => void;
}

export const Step5Bloodline: React.FC<Step5BloodlineProps> = ({
    bloodlines,
    selectedBloodline,
    setSelectedBloodline
}) => {
    const [query, setQuery] = React.useState("");
    return (
        <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#dfbf85]">Linhagem do Personagem</h2>
            <p className="text-sm leading-relaxed text-slate-300">
                Você herdou seu poder ou tropeçou nele? Escolher uma Linhagem concede privilégios poderosos,
                mas impõe Maldições permanentes. Linhagens são adquiridas com Pontos de Bônus (PB) na criação.
            </p>

            <input aria-label="Buscar linhagem" placeholder="Buscar linhagem" className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100" value={query} onChange={e => setQuery(e.target.value)} />
            <div className="grid items-start gap-3 sm:grid-cols-2">
                {bloodlines.filter(b => b.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())).map(bloodline => (
                    <article
                        key={bloodline.id}
                        className={`rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3 ${selectedBloodline === bloodline.id ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}

                    >
                        <div>
                            <button type="button" aria-pressed={selectedBloodline === bloodline.id} onClick={() => setSelectedBloodline(bloodline.id)} className="flex w-full items-center gap-3 text-left font-display text-lg text-amber-100"><BeyondersCrest src={getBeyondersBloodlineCrestSrc(bloodline.id)} kind="bloodline" name={bloodline.name} />{bloodline.name}</button>
                            {bloodline.cost > 0 && (
                                <span>{bloodline.cost} PB</span>
                            )}
                        </div>
                        <p>{bloodline.description}</p>

                        {bloodline.privileges.length > 0 && (
                            <details className="text-sm text-emerald-200"><summary className="cursor-pointer font-semibold">Privilégios</summary>
                                <ul className="list-disc space-y-1 pl-5">
                                    {bloodline.privileges.map((priv: string, idx: number) => (
                                        <li key={idx}>{priv}</li>
                                    ))}
                                </ul>
                            </details>
                        )}

                        {bloodline.curses.length > 0 && (
                            <details className="text-sm text-rose-200"><summary className="cursor-pointer font-semibold">Maldições</summary>
                                <ul className="list-disc space-y-1 pl-5">
                                    {bloodline.curses.map((curse: string, idx: number) => (
                                        <li key={idx}>{curse}</li>
                                    ))}
                                </ul>
                            </details>
                        )}
                    </article>
                ))}
            </div>
        </div>
    );
};
