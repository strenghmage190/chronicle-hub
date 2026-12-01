const glyphs = {
  sucesso: {
    label: "Sucesso · Joaninha",
    path: "M9 5a3 3 0 0 1 6 0M12 6v15M8 8l-3-2m11 2 3-2M6 12l-3 1m15-1 3 1M7 17l-3 2m13-2 3 2M5 13a7 8 0 1 0 14 0 7 8 0 1 0-14 0Zm3-1h1m6-2h1m-1 6h1m-8 0h1",
  },
  adaptacao: {
    label: "Adaptação · Cervo",
    path: "m8 12-4-4-1-6m2 7 2-5m9 8 4-4 1-6m-2 7-2-5M8 13l-5-2 2 5 4 1 2 5h2l2-5 4-1 2-5-5 2q-4-3-8 0Z",
  },
  pressao: {
    label: "Pressão · Predador",
    path: "M4 12 3 3l6 4q3-1 6 0l6-4-1 9-2 6-6 4-6-4Zm3-1 3 2m7-2-3 2m-4 3h4l-2 2Z",
  },
};

export function AssimilationGlyph({ kind }: { kind: keyof typeof glyphs }) {
  const { label, path } = glyphs[kind];
  return (
    <svg className="assim-glyph" data-kind={kind} viewBox="0 0 24 24" role="img" aria-label={label}>
      <title>{label}</title>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Only replace result tokens in rule phrases. A is also a Portuguese article.
export function AssimilationRuleText({ text }: { text: string }) {
  const tokens = text.split(/(\bB\b|\bC{1,2}\b|(?<=\b(?:em|um|ou|e|Perde) )A\b)/gu);
  return <>{tokens.map((token, index) => {
    if (token === "CC") return <span key={index}><AssimilationGlyph kind="pressao" /><AssimilationGlyph kind="pressao" /></span>;
    const kind = token === "A" ? "sucesso" : token === "B" ? "adaptacao" : token === "C" ? "pressao" : null;
    return kind ? <AssimilationGlyph key={index} kind={kind} /> : token;
  })}</>;
}
