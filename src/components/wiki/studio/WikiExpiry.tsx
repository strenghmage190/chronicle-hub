import { localExpiry } from "./wikiMedia";

export function WikiExpiry({
  value,
  onChange,
}: {
  value?: string;
  onChange: (expiresAt?: string) => void;
}) {
  return (
    <label className="block min-w-0 text-sm">
      Acesso até (opcional, hora local)
      <input
        type="datetime-local"
        className="input-dark min-h-11 w-full min-w-0"
        value={localExpiry(value)}
        onChange={(e) => {
          const input = e.currentTarget;
          if (input.validity.valid)
            onChange(
              input.value ? new Date(input.value).toISOString() : undefined,
            );
        }}
      />
      {value && !(Date.parse(value) > Date.now()) && (
        <span>Prazo encerrado. Ajuste a data para renovar.</span>
      )}
    </label>
  );
}
