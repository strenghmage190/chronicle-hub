export function Rating({ name, value, max, min = 0, available = max, onChange }: {
    name: string; value: number; max: number; min?: number; available?: number; onChange: (next: number) => void;
}) {
    return <div role="group" aria-label={name} className="inline-flex flex-wrap">
        {Array.from({ length: max }, (_, i) => {
            const level = i + 1;
            const next = level === value ? Math.max(min, level - 1) : level;
            return <button type="button" key={level} aria-label={name + ' · ' + next}
                aria-pressed={level <= value} disabled={next < min || (next > value && next - value > available)}
                className="grid h-9 w-6 place-items-center text-[#d6aa5e] disabled:opacity-40 focus-visible:outline-2"
                onClick={() => onChange(next)}>
                <span className={'size-3 rounded-full border border-current ' + (level <= value ? 'bg-current' : '')} />
            </button>;
        })}
    </div>;
}
