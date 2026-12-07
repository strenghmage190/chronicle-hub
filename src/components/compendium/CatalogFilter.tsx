export function CatalogFilter({ label, values, value, onChange }: {
  label: string;
  values: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const options = [...new Set([...values, value].filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "pt-BR", { numeric: true }));
  if (!options.length && !value) return null;
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      <select className="min-h-11 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-2 text-zinc-100"
        value={value} onChange={e => onChange(e.target.value)}>
        <option value="">Todos</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}
