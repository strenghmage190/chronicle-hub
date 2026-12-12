// Pequenas matrizes de cordel. Os vazios deixam a cor do papel aparecer.
const cuts = {
  turma:
    "M12 2 16 5 15 11 12 13 9 11 8 5ZM2 7 6 6 7 10 5 13 2 12ZM18 6 22 7 22 12 19 13 17 10ZM1 16 6 14 4 20 0 20ZM18 14 23 16 24 20 20 20ZM6 22 8 15 12 14 16 15 18 22ZM10 16 12 21 14 16 12 17Z",
  chama:
    "M13 0Q17 6 15 10L21 6Q24 16 17 21L13 23Q18 18 12 13Q12 17 9 18L10 23Q1 19 3 9L7 12Q5 6 13 0ZM9 10 13 3 10 6Z",
  pena: "M1 23 6 15 6 10 10 5 10 10 13 3 23 1 20 10 13 13 19 13 14 17 8 18 3 23ZM7 16 20 4 13 9Z",
  dado: "M1 6 12 1 23 6 22 18 12 23 2 18ZM4 7 11 11 11 21 13 21 13 11 21 7 20 6 12 9 5 6ZM10 5 12 4 14 5 12 7ZM4 10 7 11 7 14 4 13ZM7 15 10 16 10 19 7 18ZM15 14 17 13 17 16 15 17ZM18 10 20 9 20 12 18 13ZM18 15 20 14 20 17 18 18Z",
  carta: "M1 5 22 3 24 19 3 21ZM3 7 12 15 21 5 12 12ZM5 18 10 14 8 14ZM15 13 21 17 17 13Z",
  sol: "M12 0 14 6 20 3 18 9 24 11 18 14 21 20 15 18 12 24 10 18 3 21 6 15 0 12 6 10 3 4 10 6ZM7 12 9 16 14 17 17 13 16 9 12 7 8 9ZM10 12 12 9 15 12 12 15Z",
  livro:
    "M1 3 8 4 12 7 16 4 23 3 22 20 16 20 12 23 7 20 2 20ZM11 8 12 20 13 8ZM4 7 9 9 9 11 4 9ZM4 12 9 14 9 16 4 14ZM15 9 21 6 20 9 15 11ZM15 14 20 12 20 14 15 16Z",
  olho: "M0 13Q12 -2 24 13Q12 28 0 13ZM4 13 9 17Q6 13 9 9ZM15 9Q18 13 15 17L21 13ZM10 12 12 10 13 12 11 14ZM11 0 14 0 12 5ZM3 3 6 2 7 7ZM18 7 19 2 22 3Z",
  raio: "M12 1 22 0 14 9 21 8 4 24 9 13 2 14Z",
  saci: "M2 18Q3 3 15 2L23 3 18 10 16 7Q20 10 20 16ZM5 14 10 6 6 9ZM1 19 22 17 23 21 2 23Z",
  lua: "M15 1Q3 12 19 18Q6 26 2 14Q0 4 15 1ZM18 3 20 7 24 8 20 10 19 15 17 11 13 9 17 7ZM4 11 7 17 4 15Z",
  mural: "M2 2 11 1 10 10 1 11ZM14 3 23 2 22 11 13 10ZM2 14 11 13 10 23 1 22ZM13 13 22 14 23 22 14 23Z",
  lista:
    "M1 4 5 3 5 7 1 7ZM8 4 23 3 22 6 8 7ZM1 11 5 10 5 14 1 14ZM8 11 23 10 22 13 8 14ZM1 18 5 17 5 21 1 21ZM8 18 23 17 22 20 8 21Z",
} as const;

export type StampKind = keyof typeof cuts;
export function Stamp({ kind }: { kind: StampKind }) {
  return (
    <svg
      className="et-stamp"
      data-print={kind}
      aria-hidden="true"
      focusable="false"
      width="21"
      height="21"
      viewBox="0 0 24 24"
    >
      <path fill="currentColor" fillRule="evenodd" d={cuts[kind]} />
    </svg>
  );
}
