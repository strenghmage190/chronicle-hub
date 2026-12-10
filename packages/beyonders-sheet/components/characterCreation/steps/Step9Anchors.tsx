import { useRef, type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Shield, Focus, Droplet, Eye, Flame, CloudFog, Link2, Lamp, LockKeyhole } from 'lucide-react';

const natures = {
    amor: { label: 'Fé / Amor', color: '#e4bf74', Icon: Heart },
    medo: { label: 'Medo / Subjugação', color: '#e09b61', Icon: Shield },
    obsessao: { label: 'Obsessão', color: '#b38fe4', Icon: Focus },
    corrupcao: { label: 'Corrupção / Decadência', color: '#d47e90', Icon: Droplet },
    misterio: { label: 'Mistério / Sagrado', color: '#bac6df', Icon: Eye },
};
export interface AnchorItem {
    conviction: string;
    symbol: string;
    type: keyof typeof natures;
}
interface Step9AnchorsProps {
    anchors: (AnchorItem | null)[];
    setAnchors: Dispatch<SetStateAction<(AnchorItem | null)[]>>;
    requireDogmas?: boolean;
    anchorDogmas: [string, string, string];
    setAnchorDogmas: Dispatch<SetStateAction<[string, string, string]>>;
}
const vows = [
    'Nunca trair um pacto selado',
    'Proteger quem não conhece a névoa',
    'A verdade vale qualquer preço',
    'Dar sepultura aos esquecidos',
];
const examples = [
    ['O relógio de bolso quebrado de meu pai', 'Nenhum inocente pagará pela minha ascensão.'],
    ['As cartas da minha irmã em Tingen', 'Sempre voltarei para ouvir o que ela tem a dizer.'],
    ['O sino da capela abandonada nas docas', 'Quem pedir abrigo encontrará a porta aberta.'],
    ['Um bilhete de trem para Backlund', 'Nunca deixarei alguém para trás na estação.'],
    ['O dedal de prata de minha mãe', 'Minhas mãos hão de reparar o que eu ferir.'],
    ['A lanterna do vigia da ponte', 'Enquanto eu respirar, alguém manterá a vigília.'],
    ['A fotografia desbotada do coro', 'Lembrarei o nome de cada desaparecido.'],
    ['Uma chave do orfanato de Tingen', 'Nenhuma criança será entregue à névoa.'],
    ['O caderno de plantão da enfermaria', 'Atenderei até quem me considera inimigo.'],
];
const numeral = ['I', 'II', 'III'];
const forged = (a: AnchorItem | null) => Boolean(a?.symbol.trim() && a.conviction.trim());
const field =
    'block w-full rounded border border-white/20 bg-[#11101a] px-3 py-2 text-slate-100 focus-visible:outline-amber-200';
export function Step9Anchors({ anchors, setAnchors, requireDogmas = false, anchorDogmas, setAnchorDogmas }: Step9AnchorsProps) {
    const reduce = useReducedMotion();
    const turn = useRef([0, 3, 6]);
    const count = anchors.filter(forged).length;
    const time = reduce ? 0 : 0.24;
    const patch = (slot: number, value: Partial<AnchorItem> | null) =>
        setAnchors((prev) =>
            prev.map((a, i) =>
                i !== slot ? a : value === null ? null : { conviction: '', symbol: '', type: 'amor', ...a, ...value },
            ),
        );
    function writeDogma(i: number, value: string) {
        setAnchorDogmas((prev) => {
            const next: typeof prev = [...prev];
            next[i] = value;
            return next;
        });
    }
    return (
        <div className="space-y-6">
            <section
                className="rounded-t-[2rem] border-y border-[#ae9567]/70 bg-[#191820] p-4 sm:p-5"
                aria-label="Estabilidade da alma"
            >
                <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-1 text-[#efd195]">
                        <Flame aria-hidden size={20} />
                        Humanidade
                    </span>
                    <span className="flex items-center gap-1 text-[#c6b5de]">
                        Divindade / Névoa
                        <CloudFog aria-hidden size={20} className={count ? undefined : 'motion-safe:animate-pulse'} />
                    </span>
                </div>
                <div className="relative mx-auto my-3 flex max-w-md justify-between before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-gradient-to-r before:from-[#d3b078] before:to-[#8b789f]">
                    {anchors.map((a, i) => (
                        <motion.span
                            key={i}
                            aria-label={`Elo ${numeral[i]} ${forged(a) ? 'forjado' : 'aberto'}`}
                            initial={false}
                            animate={{
                                color: forged(a) ? '#efce89' : '#a39aad',
                                boxShadow: forged(a) ? '0 0 18px #c69f534d' : '0 0 0px #c69f5300',
                            }}
                            transition={{ duration: time }}
                            className="relative grid size-10 place-items-center rounded-full border border-current bg-[#201b27]"
                        >
                            <Link2 aria-hidden size={19} />
                        </motion.span>
                    ))}
                </div>
                <p aria-live="polite" className="text-center text-sm text-[#e9dec9]">
                    {count} / 3 ·{' '}
                    {count
                        ? count === 3
                            ? 'Os três vínculos sustentam sua Humanidade.'
                            : 'A chama da Humanidade se firma.'
                        : 'Alma sem vínculo — forje ao menos uma Âncora.'}
                </p>
            </section>
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                {anchors.map((a, i) => {
                    const { color, Icon, label } = natures[a?.type ?? 'amor'];
                    return (
                        <motion.section
                            key={i}
                            aria-label={`Relicário ${numeral[i]}`}
                            initial={false}
                            animate={{
                                borderColor: a ? color : '#565060',
                                boxShadow: a ? `inset 0 8px 24px -20px ${color}` : 'inset 0 8px 24px -20px #565060',
                            }}
                            transition={{ duration: time }}
                            className="min-w-0 rounded-t-[2.25rem] rounded-b-md border bg-[#191722]/95 p-3 sm:p-4"
                        >
                            <header className="flex flex-col items-center gap-1 text-center">
                                {a ? (
                                    <Icon aria-hidden style={{ color }} size={26} />
                                ) : (
                                    <LockKeyhole aria-hidden size={23} className="text-[#a69caf]" />
                                )}
                                <h3 className="font-display text-2xl">Relicário {numeral[i]}</h3>
                                <p className="text-xs text-slate-300">
                                    {i === 0 ? 'Âncora obrigatória' : 'Âncora opcional'}
                                </p>
                            </header>
                            <AnimatePresence initial={false} mode="wait">
                                <motion.div
                                    key={a ? 'open' : 'sealed'}
                                    initial={{ opacity: 0, y: reduce ? 0 : 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: time / 2 }}
                                >
                                    {!a ? (
                                        <button
                                            onClick={() => patch(i, {})}
                                            className="mt-4 min-h-11 w-full rounded border border-[#ad9b76]/45 text-sm text-amber-100"
                                        >
                                            + Forjar Âncora {numeral[i]}
                                        </button>
                                    ) : (
                                        <div className="mt-4 space-y-3">
                                            <fieldset>
                                                <legend className="mb-2 text-sm">Natureza do vínculo</legend>
                                                <div className="flex flex-wrap gap-1">
                                                    {(Object.keys(natures) as AnchorItem['type'][]).map((type) => {
                                                        const nature = natures[type];
                                                        return (
                                                            <button
                                                                key={type}
                                                                onClick={() => patch(i, { type })}
                                                                aria-pressed={a.type === type}
                                                                aria-label={nature.label}
                                                                title={nature.label}
                                                                className="grid size-10 place-items-center rounded-full border border-transparent bg-white/5 aria-pressed:border-current"
                                                                style={{ color: nature.color }}
                                                            >
                                                                <nature.Icon size={17} aria-hidden />
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <p className="mt-1 text-sm" style={{ color }}>
                                                    {label}
                                                </p>
                                            </fieldset>
                                            {(['symbol', 'conviction'] as const).map((key) => (
                                                <div key={key}>
                                                    <label htmlFor={`anchor-${key}-${i}`}>
                                                        {key === 'symbol' ? 'Símbolo' : 'Convicção'}
                                                    </label>
                                                    <textarea
                                                        rows={2}
                                                        className={field}
                                                        id={`anchor-${key}-${i}`}
                                                        value={a[key]}
                                                        placeholder={
                                                            key === 'symbol'
                                                                ? 'Uma pessoa, lugar ou objeto'
                                                                : 'O que você jurou defender'
                                                        }
                                                        onChange={(e) => patch(i, { [key]: e.target.value })}
                                                    />
                                                </div>
                                            ))}
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <button
                                                    className="flex min-h-11 items-center gap-1 text-sm text-amber-200"
                                                    onClick={() => {
                                                        const [symbol, conviction] =
                                                            examples[turn.current[i]++ % examples.length];
                                                        patch(i, { symbol, conviction });
                                                    }}
                                                >
                                                    <Lamp aria-hidden size={16} />
                                                    Inspirar
                                                </button>
                                                {i > 0 && (
                                                    <button
                                                        className="min-h-11 text-sm text-slate-300"
                                                        onClick={() => patch(i, null)}
                                                    >
                                                        Remover
                                                    </button>
                                                )}
                                            </div>
                                            <p className="border-t border-white/15 pt-2 text-xs text-slate-300">
                                                Quebrar a convicção põe a Humanidade em risco. Perder o símbolo pode
                                                causar Luto.
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </motion.section>
                    );
                })}
            </div>
            <section className="space-y-4 border-y-4 border-double border-[#ae9567] bg-[#292324] p-4 sm:p-6">
                <h3 className="font-display text-2xl">Tábuas de Juramento</h3>
                <p className="text-sm text-[#e8d9c1]">{requireDogmas ? 'Inscreva três Dogmas pessoais distintos.' : 'Inscreva até três Dogmas.'} Violar um Dogma pode gerar Máculas.</p>
                {anchorDogmas.map((v, i) => (
                    <label key={i} className="flex items-baseline gap-3">
                        <span className="w-6 text-[#daba80]">{numeral[i]}</span>
                        <input
                            id={`anchor-dogma-${i}`}
                            aria-label={`Dogma ${numeral[i]}`}
                            value={v}
                            onChange={(e) => writeDogma(i, e.target.value)}
                            placeholder="Escreva seu juramento"
                            className="min-h-11 min-w-0 flex-1 border-b border-[#ac9878]/60 bg-transparent px-2 italic"
                        />
                    </label>
                ))}
                <div className="flex flex-wrap gap-2">
                    {vows.map((v) => (
                        <button
                            key={v}
                            disabled={anchorDogmas.includes(v) || anchorDogmas.every((s) => s.trim())}
                            onClick={() =>
                                writeDogma(
                                    anchorDogmas.findIndex((s) => !s.trim()),
                                    v,
                                )
                            }
                            className="min-h-11 rounded-full border border-[#b39f7c]/40 px-3 text-sm text-[#e7d6ba] disabled:opacity-40"
                        >
                            {v}
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
}
