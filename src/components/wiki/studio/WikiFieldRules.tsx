import {
  calculatedValue,
  isWikiPicture,
  type WikiField,
} from "@/lib/wiki/wikiStyle";

type Props = {
  field: WikiField;
  fields: WikiField[];
  patch: (next: Partial<WikiField>) => void;
};

export function WikiCalculation({ field, fields, patch }: Props) {
  const formula = field.formula!;
  const numbers = fields.filter(
    (f) => !f.when && (f.type === "number" || f.type === "progress"),
  );
  const options = numbers.map((f, i) => (
    <option key={i} value={f.label}>
      {f.label}
    </option>
  ));
  const result = calculatedValue(field, fields);
  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-3">
        <label>
          Número
          <select
            className="input-dark"
            data-field-label={field.label}
            value={formula.left}
            onChange={(e) =>
              patch({ formula: { ...formula, left: e.target.value } })
            }
          >
            <option value="">Escolha o campo</option>
            {options}
          </select>
        </label>
        <label>
          Operação
          <select
            className="input-dark"
            value={formula.op}
            onChange={(e) =>
              patch({
                formula: {
                  ...formula,
                  op: e.target.value as typeof formula.op,
                },
              })
            }
          >
            <option value="+">Somar</option>
            <option value="-">Subtrair</option>
            <option value="*">Multiplicar</option>
            <option value="/">Dividir</option>
          </select>
        </label>
        <label>
          Com
          <select
            className="input-dark"
            value={formula.constant !== undefined ? "" : formula.right}
            onChange={(e) =>
              patch({
                formula: {
                  ...formula,
                  right: e.target.value,
                  constant: e.target.value ? undefined : "",
                },
              })
            }
          >
            <option value="">Valor fixo</option>
            {options}
          </select>
        </label>
        {!formula.right && (
          <label>
            Valor fixo
            <input
              className="input-dark"
              type="number"
              step="any"
              value={formula.constant ?? ""}
              onChange={(e) =>
                patch({ formula: { ...formula, constant: e.target.value } })
              }
            />
          </label>
        )}
      </div>
      <output className="font-mono-num">
        {result || "Confira os números, os nomes únicos e o divisor."}
      </output>
    </div>
  );
}

export function WikiFieldRules({
  field,
  fields,
  patch,
  privateMode,
}: Props & { privateMode: boolean }) {
  const sources = fields.filter(
    (f) => f !== field && !f.when && f.type !== "formula" && !isWikiPicture(f),
  );
  const when = field.when;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={!!field.pinned}
          onChange={(e) => patch({ pinned: e.target.checked })}
        />
        Fixar no topo
      </label>
      {field.type !== "formula" && (
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={!!field.required}
            onChange={(e) => patch({ required: e.target.checked })}
          />
          Obrigatório
        </label>
      )}
      {!privateMode && (
        <>
          <label>
            Mostrar quando
            <select
              className="input-dark"
              value={when?.field || ""}
              onChange={(e) =>
                patch({
                  when: e.target.value
                    ? { field: e.target.value, equals: "" }
                    : undefined,
                })
              }
            >
              <option value="">Sempre</option>
              {when && !sources.some((f) => f.label === when.field) && (
                <option value={when.field} disabled>
                  {when.field} · indisponível
                </option>
              )}
              {sources.map((f, i) => (
                <option key={i} value={f.label}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          {when && (
            <label>
              For igual a
              <input
                className="input-dark"
                value={when.equals}
                maxLength={2000}
                onChange={(e) =>
                  patch({ when: { ...when, equals: e.target.value } })
                }
              />
            </label>
          )}
          {!isWikiPicture(field) &&
            field.type !== "formula" &&
            field.type !== "relation" && (
              <label>
                Valor inicial no modelo
                {["checklist", "multi"].includes(field.type ?? "") ? (
                  <textarea
                    className="input-dark"
                    placeholder="Uma opção por linha"
                    maxLength={2000}
                    value={field.defaultValue ?? ""}
                    onChange={(e) => patch({ defaultValue: e.target.value })}
                  />
                ) : (
                  <input
                    className="input-dark"
                    type={
                      field.type === "progress" || field.type === "number"
                        ? "number"
                        : field.type === "date"
                          ? "date"
                          : "text"
                    }
                    maxLength={2000}
                    value={field.defaultValue ?? ""}
                    onChange={(e) => patch({ defaultValue: e.target.value })}
                  />
                )}
              </label>
            )}
        </>
      )}
    </div>
  );
}
