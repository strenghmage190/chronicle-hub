const glyphs = {
  sucesso: {
    label: "Sucesso · Joaninha",
    path: "M9.5 4.5a2.5 2.5 0 0 1 5 0M12 6.5v13.5M7.5 8.5 4 6.5m12.5 2L20 6.5M5.5 12.5 2.5 13.5m16-1 3 1M7 17l-3 2.5m13-2.5 3 2.5M6 13a6 7 0 1 0 12 0 6 7 0 1 0-12 0Z",
    dots: [
      { cx: 9, cy: 11.5, r: 1 },
      { cx: 15, cy: 11.5, r: 1 },
      { cx: 9, cy: 15.5, r: 1 },
      { cx: 15, cy: 15.5, r: 1 },
    ],
  },
  adaptacao: {
    label: "Adaptação · Cervo",
    path: "M8.5 11.5 4.5 7 3.5 2.5m2.5 6 1.5-4.5m8 7.5 4-4.5 1-4.5m-2.5 6-1.5-4.5M8.5 12.5 4 11l1.5 4 3.5 1.5L11 21h2l2-4.5L18.5 15 20 11l-4.5 1.5q-3.5-2.2-7 0Z",
    dots: [],
  },
  pressao: {
    label: "Pressão · Coruja",
    path: "M4.5 11.5 3.5 4l5.5 3.5q3-.9 6 0L20.5 4l-1 7.5-2 6.5-5.5 3.5-5.5-3.5Zm2.5-.5 3 2m7-2-3 2m-3.5 3.5h3L12 19Z",
    dots: [
      { cx: 8.5, cy: 12.5, r: 0.9 },
      { cx: 15.5, cy: 12.5, r: 0.9 },
    ],
  },
};

export function AssimilationGlyph({ kind }: { kind: keyof typeof glyphs }) {
  const { label, path, dots } = glyphs[kind];
  return (
    <svg className="assim-glyph" data-kind={kind} viewBox="0 0 24 24" role="img" aria-label={label}>
      <title>{label}</title>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" />
      ))}
    </svg>
  );
}

// Only replace result tokens in rule phrases. A is also a Portuguese article.
export function AssimilationRuleText({ text }: { text: string }) {
  if (/\[(?:Sucesso|Adaptação|Pressão)\]/u.test(text)) {
    const kinds = { "[Sucesso]": "sucesso", "[Adaptação]": "adaptacao", "[Pressão]": "pressao" } as const;
    return <>{text.split(/(\[(?:Sucesso|Adaptação|Pressão)\])/gu).map((part, i) =>
      part in kinds ? <AssimilationGlyph key={i} kind={kinds[part as keyof typeof kinds]}/> : part)}</>;
  }
  const tokens = text.split(/(\bB\b|\bC{1,2}\b|(?<=\b(?:em|um|ou|e|Perde) )A\b)/gu);
  return <>{tokens.map((token, index) => {
    if (token === "CC") return <span key={index}><AssimilationGlyph kind="pressao" /><AssimilationGlyph kind="pressao" /></span>;
    const kind = token === "A" ? "sucesso" : token === "B" ? "adaptacao" : token === "C" ? "pressao" : null;
    return kind ? <AssimilationGlyph key={index} kind={kind} /> : token;
  })}</>;
}
