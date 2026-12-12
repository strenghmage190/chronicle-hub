import type { CSSProperties } from "react";

const pips = ["", "5", "19", "159", "1379", "13579", "134679"];

function Face({ n }: { n: number }) {
  return (
    <span className="ed-face">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <i key={i} data-pip={pips[n]?.includes(String(i))} />
      ))}
    </span>
  );
}

export function DiceStage({
  dice,
  total,
  success,
  magic,
  effort,
  sequence,
  landings,
  caption,
}: {
  dice: number[];
  total?: number;
  success: boolean;
  magic: boolean;
  effort: number[];
  sequence: number;
  landings?: number[];
  caption: string;
}) {
  return (
    <div className="ed-stage" data-magic={magic} role="img" aria-label={caption}>
      {dice.length === 0 ? (
        <strong>Sem teste de fadiga</strong>
      ) : (
        dice.map((n, i) => (
          <div
            className="ed-piece"
            key={i + ":" + (landings?.[i] ?? sequence)}
            data-extreme={n === 6 ? "max" : n === 1 ? "min" : ""}
            style={
              { "--tilt": (((landings?.[i] ?? sequence) * 7 + i * 11) % 19) - 9 + "deg" } as CSSProperties
            }
          >
            <div className="ed-die" data-effort={effort.includes(i)}>
              <Face n={n} />
              <div className="ed-spin">
                {[4, 1, 6, 2, 5, 3].map((v) => (
                  <Face n={v} key={v} />
                ))}
              </div>
            </div>
          </div>
        ))
      )}
      <div key={sequence} className="ed-stamp" data-pass={success}>
        {total !== undefined && <b>{total}</b>}
        {success ? "Sucesso" : "Falha"}
      </div>
    </div>
  );
}
