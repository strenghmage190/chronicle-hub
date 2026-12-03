import { useState, type ReactNode } from 'react';

export function MasteryTrack({
    name,
    value,
    max,
    remaining,
    attribute = false,
    reserve,
    icon,
    onChange,
}: {
    name: string;
    value: number;
    max: number;
    remaining: number;
    attribute?: boolean;
    reserve?: boolean;
    icon?: ReactNode;
    onChange: (next: number) => void;
}) {
    const [preview, setPreview] = useState<number | null>(null);
    const count = attribute ? 5 : 3;
    const min = attribute ? 1 : 0;
    const canSet = (n: number) => n >= min && n <= max && (n <= value || n - value <= remaining);
    const lit = preview ?? value;
    const rank = attribute
        ? ['', 'Comum', 'Treinado', 'Notável', 'Ápice', 'Sobrenatural'][value]
        : ['Leigo', 'Iniciado', 'Proficiente', 'Mestre'][value];
    return (
        <div className="relative isolate overflow-hidden rounded-lg border border-white/15 bg-[#111422] px-3 py-2">
            {!attribute && (
                <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 -z-10 bg-linear-to-r from-transparent to-[var(--metal)] opacity-15 transition-[width] motion-reduce:transition-none"
                    style={{ width: (value / count) * 100 + '%' }}
                />
            )}
            <div className="flex items-center justify-between gap-1">
                <strong className="flex items-center gap-1.5 font-display text-base">
                    {icon}
                    {name}
                </strong>
                <span className="text-xl tabular-nums text-[var(--metal)]">{value}</span>
            </div>
            <small className="text-slate-300">
                {reserve ? 'Reserva · ' : ''}
                {rank}
            </small>
            <div
                role="group"
                aria-label={name}
                className="flex flex-wrap items-center justify-between"
                onMouseLeave={() => setPreview(null)}
            >
                <div className="relative flex items-center">
                    {attribute && (
                        <span aria-hidden className="absolute inset-x-3 h-px bg-white/20">
                            <span
                                className="block h-full bg-[var(--metal)] transition-[width]"
                                style={{ width: ((lit - 1) / (count - 1)) * 100 + '%' }}
                            />
                        </span>
                    )}
                    {Array.from({ length: count }, (_, i) => {
                        const level = i + 1,
                            next = level === value ? Math.max(min, value - 1) : level;
                        return (
                            <button
                                key={level}
                                type="button"
                                aria-label={name + ' · ' + next}
                                aria-pressed={level <= value}
                                disabled={!canSet(next) || level > max}
                                onFocus={() => setPreview(next)}
                                onBlur={() => setPreview(null)}
                                onMouseEnter={() => setPreview(canSet(next) ? next : null)}
                                onClick={() => {
                                    onChange(next);
                                    setPreview(null);
                                }}
                                className="relative grid size-11 md:h-10 md:w-7 place-items-center text-[var(--metal)] disabled:opacity-35"
                            >
                                <svg
                                    aria-hidden
                                    viewBox="0 0 20 24"
                                    className={
                                        'h-5 w-5 ' +
                                        (level <= lit ? 'drop-shadow-[0_0_4px_var(--metal)]' : '')
                                    }
                                    stroke="currentColor"
                                    fill={level <= lit ? 'currentColor' : '#171723'}
                                >
                                    <path d="m10 1 8 11-8 11-8-11Z" />
                                    <path
                                        d="m10 2-3 10 3 10m-7-10h14"
                                        fill="none"
                                        stroke={level <= lit ? '#594533' : 'currentColor'}
                                    />
                                </svg>
                            </button>
                        );
                    })}
                </div>
                {!attribute && (
                    <div className="flex md:hidden">
                        {[-1, 1].map((delta) => (
                            <button
                                key={delta}
                                aria-label={(delta < 0 ? 'Reduzir ' : 'Aumentar ') + name}
                                disabled={!canSet(value + delta)}
                                onClick={() => onChange(value + delta)}
                                className="size-11 rounded border border-white/15 disabled:opacity-30"
                            >
                                {delta < 0 ? '−' : '+'}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
