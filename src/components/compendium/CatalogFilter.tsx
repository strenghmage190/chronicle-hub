import { ChoiceChips } from "@/components/ui/ChoiceChips";
export function CatalogFilter({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const options = [...new Set([...values, value].filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "pt-BR", { numeric: true }),
  );
  if (!options.length && !value) return null;
  return (
    <ChoiceChips
      label={label}
      scroll={options.length > 8}
      value={value}
      choices={[
        { value: "", label: "Todos" },
        ...options.map((name) => ({ value: name, label: name })),
      ]}
      onChange={onChange}
    />
  );
}
