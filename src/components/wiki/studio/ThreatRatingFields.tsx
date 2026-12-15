import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
} from "@/lib/systems/assimilacao";
import type { ThreatRatings } from "@/lib/v5/types";

export function ThreatRatingFields({
  ratings = {},
  change,
}: {
  ratings?: ThreatRatings;
  change: (ratings: ThreatRatings) => void;
}) {
  return (
    <div className="grid gap-3">
      {(
        [
          ["Instintos", ASSIMILACAO_INSTINCTS],
          ["Práticas", ASSIMILACAO_PRACTICES],
          ["Conhecimentos", ASSIMILACAO_KNOWLEDGES],
        ] as const
      ).map(([title, fields]) => (
        <fieldset key={title} className="min-w-0">
          <legend className="mb-2 font-semibold">{title}</legend>
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,10.25rem),1fr))" }}
          >
            {fields.map(({ key, label }) => (
              <label key={key} className="flex items-center justify-between gap-2 text-sm">
                {label}
                <select
                  className="input-dark"
                  style={{ width: "4rem" }}
                  value={ratings[key] ?? ""}
                  onChange={(e) => {
                    const next = { ...ratings };
                    if (e.target.value === "") delete next[key];
                    else next[key] = Number(e.target.value);
                    change(next);
                  }}
                >
                  <option value="">—</option>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
