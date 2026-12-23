import { Lock } from "lucide-react";
import { WOD_DICE_FACES as faces } from "@/lib/v5/wodAssets";
import "./v5-die.css";

function faceFor(value: number, hunger: boolean) {
  if (value === 10) return hunger ? faces.hungerMessyCritical : faces.regularCritical;
  if (value >= 6) return hunger ? faces.hungerSuccess : faces.regularSuccess;
  if (hunger && value === 1) return faces.hungerBestialFailure;
  return hunger ? faces.hungerFailure : faces.regularFailure;
}

export function V5Die({ value, hunger, small, locked, title, delay }: {
  value: number;
  hunger: boolean;
  small: boolean;
  locked: boolean;
  title?: string;
  delay?: number;
}) {
  const label = (hunger ? "Fome" : "Normal") + " · " + value + (locked ? " · Não pode rerrolar" : "");
  return (
    <span className="v5-die" role="img" aria-label={label} title={title ?? label}
      data-small={small || undefined} data-hunger={hunger || undefined}
      data-cast={delay !== undefined || undefined} style={{ animationDelay: delay === undefined ? undefined : delay + "ms" }}>
      <img src={faceFor(value, hunger)} alt="" draggable={false} />
      <span>{value}</span>
      {locked && <Lock size={15} aria-hidden />}
    </span>
  );
}

export function V5PoolPreview({ total, hunger }: { total: number; hunger: number }) {
  const normal = total - hunger;
  return (
    <div className="v5-preview">
      <div aria-hidden="true" data-dense={total > 10 || undefined}>
        {Array.from({ length: total }, (_, i) => (
          <img key={i} alt="" draggable={false} src={i < normal ? faces.regularFailure : faces.hungerFailure} />
        ))}
      </div>
      <p><strong>{total}d10</strong> {normal} {normal === 1 ? "normal" : "normais"} <span>· {hunger} de Fome</span></p>
    </div>
  );
}
