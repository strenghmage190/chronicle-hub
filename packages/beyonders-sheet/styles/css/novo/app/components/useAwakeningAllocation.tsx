import { useState, useMemo } from "react";
import { ATTR_KEYS_FOR_AWAKENING, normalizeSkillName, canonicalSkillName } from "../utils/characterMapping";

const attributeLabels = { forca: 'Força', destreza: 'Destreza', vigor: 'Vigor', carisma: 'Carisma',
  manipulacao: 'Manipulação', autocontrole: 'Autocontrole', percepcao: 'Percepção',
  inteligencia: 'Inteligência', raciocinio: 'Raciocínio' };

export function useAwakeningAllocation(agent: any, d: any) {
  const [awakeningAttrAlloc, setAwakeningAttrAlloc] = useState<Record<string, number>>({});
  const [awakeningGeneralAlloc, setAwakeningGeneralAlloc] = useState<Record<string, number>>({});
  const [awakeningSocialAlloc, setAwakeningSocialAlloc] = useState<Record<string, number>>({});
  const [awakeningInvestigativeAlloc, setAwakeningInvestigativeAlloc] = useState<Record<string, number>>({});

  const sortedSkillGroups = useMemo(() => {
    const geraisSum = (agent.habilidades?.gerais || []).reduce((sum: number, s: any) => sum + (s.pts ?? s.points ?? 0), 0);
    const socialSum = (agent.habilidades?.sociais || []).reduce((sum: number, s: any) => sum + (s.pts ?? s.points ?? 0), 0);
    const investigativeSum = (agent.habilidades?.investigativas || []).reduce((sum: number, s: any) => sum + (s.pts ?? s.points ?? 0), 0) +
      ((agent.habilidades as any)?.ocultismo?.pts ?? (agent.habilidades as any)?.ocultismo?.points ?? 0);

    if (geraisSum === 0 && socialSum === 0 && investigativeSum === 0) {
      const priority = (agent.character as any)?.mundaneSkillPriority;
      if (priority === 'investigative') {
        return ['investigative', 'general', 'social'];
      }
      return ['general', 'investigative', 'social'];
    }

    const sums = [
      { group: 'general', sum: geraisSum },
      { group: 'social', sum: socialSum },
      { group: 'investigative', sum: investigativeSum }
    ];
    sums.sort((a, b) => b.sum - a.sum);
    return sums.map(s => s.group);
  }, [agent]);

  const primaryGroup = sortedSkillGroups[0];
  const secondaryGroup = sortedSkillGroups[1];
  const tertiaryGroup = sortedSkillGroups[2];

  const awakeningAttrPool = 4;
  const awakeningPrimaryPool = 3;
  const awakeningSecondaryPool = 2;
  const awakeningTertiaryPool = 2;

  const awakeningPrimaryRemaining = useMemo(() => {
    const list = primaryGroup === 'general' ? awakeningGeneralAlloc
               : primaryGroup === 'social' ? awakeningSocialAlloc
               : awakeningInvestigativeAlloc;
    const used = Object.values(list).reduce((sum, val) => sum + (val || 0), 0);
    return awakeningPrimaryPool - used;
  }, [primaryGroup, awakeningGeneralAlloc, awakeningSocialAlloc, awakeningInvestigativeAlloc]);

  const awakeningSecondaryRemaining = useMemo(() => {
    const list = secondaryGroup === 'general' ? awakeningGeneralAlloc
               : secondaryGroup === 'social' ? awakeningSocialAlloc
               : awakeningInvestigativeAlloc;
    const used = Object.values(list).reduce((sum, val) => sum + (val || 0), 0);
    return awakeningSecondaryPool - used;
  }, [secondaryGroup, awakeningGeneralAlloc, awakeningSocialAlloc, awakeningInvestigativeAlloc]);

  const awakeningTertiaryRemaining = useMemo(() => {
    const list = tertiaryGroup === 'general' ? awakeningGeneralAlloc
               : tertiaryGroup === 'social' ? awakeningSocialAlloc
               : awakeningInvestigativeAlloc;
    const used = Object.values(list).reduce((sum, val) => sum + (val || 0), 0);
    return awakeningTertiaryPool - used;
  }, [tertiaryGroup, awakeningGeneralAlloc, awakeningSocialAlloc, awakeningInvestigativeAlloc]);

  const awakeningAttrRemaining = useMemo(() => {
    const used = Object.values(awakeningAttrAlloc).reduce((sum, val) => sum + (val || 0), 0);
    return awakeningAttrPool - used;
  }, [awakeningAttrAlloc]);

  const adjustAwakeningAttr = (attrKey: string, delta: number) => {
    const currentAlloc = awakeningAttrAlloc[attrKey] || 0;
    const nextAlloc = currentAlloc + delta;
    if (nextAlloc < 0) return;
    if (delta > 0 && awakeningAttrRemaining <= 0) return;
    const currentVal = Number(agent.attributes?.[attrKey] || 0);
    if (currentVal + nextAlloc > 5) return;
    setAwakeningAttrAlloc((prev) => ({ ...prev, [attrKey]: nextAlloc }));
  };

  const adjustAwakeningSkill = (skillName: string, category: 'general' | 'social' | 'investigative', delta: number) => {
    const remaining = category === primaryGroup ? awakeningPrimaryRemaining
                    : category === secondaryGroup ? awakeningSecondaryRemaining
                    : awakeningTertiaryRemaining;
    const currentMap = category === 'general' ? awakeningGeneralAlloc
                     : category === 'social' ? awakeningSocialAlloc
                     : awakeningInvestigativeAlloc;
    const currentAlloc = currentMap[skillName] || 0;
    const nextAlloc = currentAlloc + delta;
    if (nextAlloc < 0) return;
    if (delta > 0 && remaining <= 0) return;

    if (category === 'general') {
      setAwakeningGeneralAlloc((prev) => ({ ...prev, [skillName]: nextAlloc }));
    } else if (category === 'social') {
      setAwakeningSocialAlloc((prev) => ({ ...prev, [skillName]: nextAlloc }));
    } else {
      setAwakeningInvestigativeAlloc((prev) => ({ ...prev, [skillName]: nextAlloc }));
    }
  };

    const currentAttrs = { ...(agent.attributes || {}) } as Record<string, number>;
    const nextAttrs = { ...currentAttrs };
    ATTR_KEYS_FOR_AWAKENING.forEach((key) => {
      const add = awakeningAttrAlloc[key] || 0;
      nextAttrs[key] = Math.min(5, Math.max(1, Number(nextAttrs[key] || 0) + add));
    });
    nextAttrs.espiritualidade = Math.max(1, Number(nextAttrs.espiritualidade || 0));

    const baseHabilidades =
      (agent?.habilidades as any) ??
      (agent?.character?.habilidades as any) ??
      {};

    const normalizeName = (value: string) => normalizeSkillName(value || '');

    const fallbackGerais = d.skillsGerais.map((s: any) => ({
      name: canonicalSkillName(String(s.name || '')),
      attr: s.attr,
      pts: Number(s.pts || 0),
      points: Number(s.pts || 0),
    }));
    const fallbackSociais = d.skillsSociais.map((s: any) => ({
      name: canonicalSkillName(String(s.name || '')),
      attr: s.attr,
      pts: Number(s.pts || 0),
      points: Number(s.pts || 0),
    }));
    const fallbackInvestigativas = d.skillsInvestigativas.map((s: any) => ({
      name: canonicalSkillName(String(s.name || '')),
      attr: s.attr,
      pts: Number(s.pts || 0),
      points: Number(s.pts || 0),
      maxPts: Number(s.maxPts ?? 3),
      especializacao: s.especializacao,
    }));

    const geraisSource = Array.isArray(baseHabilidades.gerais) && baseHabilidades.gerais.length > 0
      ? baseHabilidades.gerais
      : fallbackGerais;
    const sociaisSource = Array.isArray(baseHabilidades.sociais) && baseHabilidades.sociais.length > 0
      ? baseHabilidades.sociais
      : fallbackSociais;
    const investigativasSource = Array.isArray(baseHabilidades.investigativas) && baseHabilidades.investigativas.length > 0
      ? baseHabilidades.investigativas
      : fallbackInvestigativas;

    const nextGerais = geraisSource.map((skill: any) => {
      const skillName = String(skill?.name || '');
      const add = awakeningGeneralAlloc[skillName] || 0;
      const basePts = Number(skill?.pts ?? skill?.points ?? 0);
      const nextPts = Math.min(3, Math.max(0, basePts + add));
      return {
        ...skill,
        name: canonicalSkillName(skillName),
        pts: nextPts,
        points: nextPts,
      };
    });

    const nextInvestigativas = investigativasSource.map((skill: any) => {
      const skillName = String(skill?.name || '');
      const add = awakeningInvestigativeAlloc[skillName] || 0;
      const basePts = Number(skill?.pts ?? skill?.points ?? 0);
      const nextPts = Math.min(3, Math.max(0, basePts + add));
      return {
        ...skill,
        name: canonicalSkillName(skillName),
        pts: nextPts,
        points: nextPts,
        maxPts: nextPts,
      };
    });

    const nextSociais = sociaisSource.map((skill: any) => {
      const skillName = String(skill?.name || '');
      const add = awakeningSocialAlloc[skillName] || 0;
      const basePts = Number(skill?.pts ?? skill?.points ?? 0);
      const nextPts = Math.min(3, Math.max(0, basePts + add));
      return {
        ...skill,
        name: canonicalSkillName(skillName),
        pts: nextPts,
        points: nextPts,
      };
    });

    const normalizedGeneralAlloc = Object.entries(awakeningGeneralAlloc).reduce((acc, [name, value]) => {
      if ((value || 0) <= 0) return acc;
      acc[normalizeName(name)] = Number(value);
      return acc;
    }, {} as Record<string, number>);
    const normalizedSocialAlloc = Object.entries(awakeningSocialAlloc).reduce((acc, [name, value]) => {
      if ((value || 0) <= 0) return acc;
      acc[normalizeName(name)] = Number(value);
      return acc;
    }, {} as Record<string, number>);
    const normalizedInvestigativeAlloc = Object.entries(awakeningInvestigativeAlloc).reduce((acc, [name, value]) => {
      if ((value || 0) <= 0) return acc;
      if (normalizeName(name) === 'ocultismo') return acc;
      acc[normalizeName(name)] = Number(value);
      return acc;
    }, {} as Record<string, number>);

    const applyMissingAlloc = (list: any[], alloc: Record<string, number>, isInvestigativa: boolean) => {
      const existingNames = new Set(list.map((skill) => normalizeName(String(skill?.name || ''))));
      Object.entries(alloc).forEach(([normalized, amount]) => {
        if (existingNames.has(normalized)) return;
        if (amount <= 0) return;
        const pts = Math.min(3, amount);
        list.push({
          name: canonicalSkillName(normalized),
          attr: isInvestigativa ? 'INT' : 'RAC',
          pts,
          points: pts,
          ...(isInvestigativa ? { maxPts: pts } : {}),
        });
      });
    };

    applyMissingAlloc(nextGerais, normalizedGeneralAlloc, false);
    applyMissingAlloc(nextSociais, normalizedSocialAlloc, false);
    applyMissingAlloc(nextInvestigativas, normalizedInvestigativeAlloc, true);

  const complete = [awakeningAttrRemaining, awakeningPrimaryRemaining, awakeningSecondaryRemaining, awakeningTertiaryRemaining].every(n => n === 0);
  return { complete, attributes: nextAttrs,
      habilidades: {
        ...baseHabilidades,
        gerais: nextGerais,
        sociais: nextSociais,
        investigativas: nextInvestigativas,
        ocultismo: {
          ...(baseHabilidades.ocultismo || {}),
          pts: Math.min(3, Number(baseHabilidades.ocultismo?.pts ?? baseHabilidades.ocultismo?.points ?? d.ocultismo?.pts ?? 0) + (awakeningInvestigativeAlloc['Ocultismo'] || 0)),
          maxPts: Math.min(3, Number(baseHabilidades.ocultismo?.pts ?? baseHabilidades.ocultismo?.points ?? d.ocultismo?.pts ?? 0) + (awakeningInvestigativeAlloc['Ocultismo'] || 0)),
        },
      },
    controls: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-zinc-700/50 bg-zinc-950/40 p-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm text-zinc-100" style={{ fontFamily: "'Cinzel', serif" }}>Atributos (+4)</h4>
              <span className="text-xs text-amber-300">Restante: {awakeningAttrRemaining}</span>
            </div>
            <div className="space-y-2">
              {ATTR_KEYS_FOR_AWAKENING.map((attrKey) => {
                const current = Number((agent?.attributes as any)?.[attrKey] ?? 0);
                const add = awakeningAttrAlloc[attrKey] || 0;
                const next = current + add;
                return (
                  <div key={attrKey} className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">{attributeLabels[attrKey]}</span>
                    <div className="flex items-center gap-2">
                      <button className="w-5 h-5 rounded bg-zinc-800 text-zinc-200" onClick={() => adjustAwakeningAttr(attrKey, -1)}>−</button>
                      <span className="text-zinc-200 min-w-[78px] text-center">{current} + {add} = {next}</span>
                      <button className="w-5 h-5 rounded bg-zinc-800 text-zinc-200" onClick={() => adjustAwakeningAttr(attrKey, 1)}>+</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-700/50 bg-zinc-950/40 p-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm text-zinc-100" style={{ fontFamily: "'Cinzel', serif" }}>Perícias do Despertar</h4>
              <span className="text-xs text-amber-300">Primária: {awakeningPrimaryRemaining} | Secundária: {awakeningSecondaryRemaining} | Terciária: {awakeningTertiaryRemaining}</span>
            </div>
            <p className="text-[11px] text-zinc-400 mb-2">
              Prioridade: Primária (+3 pts), Secundária (+2 pts), Terciária (+2 pts).
            </p>
            <div className="max-h-[360px] overflow-y-auto space-y-3 pr-1">
              {/* Físicas (Gerais) */}
              <div>
                <p className="text-xs text-zinc-300 font-semibold mb-1">
                  Habilidades Físicas ({primaryGroup === 'general' ? 'Primária (+3 pts)' : secondaryGroup === 'general' ? 'Secundária (+2 pts)' : 'Terciária (+2 pts)'})
                </p>
                <div className="space-y-1">
                  {d.skillsGerais.map((skill: any) => {
                    const add = awakeningGeneralAlloc[skill.name] || 0;
                    const basePts = skill.pts ?? skill.points ?? 0;
                    const remaining = primaryGroup === 'general' ? awakeningPrimaryRemaining : secondaryGroup === 'general' ? awakeningSecondaryRemaining : awakeningTertiaryRemaining;
                    return (
                      <div key={skill.name} className="flex items-center justify-between text-[11px] p-1 rounded hover:bg-zinc-800/20">
                        <span className="text-zinc-400 truncate mr-2">{skill.name} ({basePts}{add > 0 ? ` + ${add}` : ''})</span>
                        <div className="flex items-center gap-1">
                          <button
                            className="w-4 h-4 rounded bg-zinc-800 text-zinc-200 disabled:opacity-30"
                            onClick={() => adjustAwakeningSkill(skill.name, 'general', -1)}
                            disabled={add <= 0}
                          >
                            −
                          </button>
                          <button
                            className="w-4 h-4 rounded bg-zinc-800 text-zinc-200 disabled:opacity-30"
                            onClick={() => adjustAwakeningSkill(skill.name, 'general', 1)}
                            disabled={(basePts + add >= 3) || remaining <= 0}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sociais */}
              <div>
                <p className="text-xs text-zinc-300 font-semibold mb-1">
                  Habilidades Sociais ({primaryGroup === 'social' ? 'Primária (+3 pts)' : secondaryGroup === 'social' ? 'Secundária (+2 pts)' : 'Terciária (+2 pts)'})
                </p>
                <div className="space-y-1">
                  {d.skillsSociais.map((skill: any) => {
                    const add = awakeningSocialAlloc[skill.name] || 0;
                    const basePts = skill.pts ?? skill.points ?? 0;
                    const remaining = primaryGroup === 'social' ? awakeningPrimaryRemaining : secondaryGroup === 'social' ? awakeningSecondaryRemaining : awakeningTertiaryRemaining;
                    return (
                      <div key={skill.name} className="flex items-center justify-between text-[11px] p-1 rounded hover:bg-zinc-800/20">
                        <span className="text-zinc-400 truncate mr-2">{skill.name} ({basePts}{add > 0 ? ` + ${add}` : ''})</span>
                        <div className="flex items-center gap-1">
                          <button
                            className="w-4 h-4 rounded bg-zinc-800 text-zinc-200 disabled:opacity-30"
                            onClick={() => adjustAwakeningSkill(skill.name, 'social', -1)}
                            disabled={add <= 0}
                          >
                            −
                          </button>
                          <button
                            className="w-4 h-4 rounded bg-zinc-800 text-zinc-200 disabled:opacity-30"
                            onClick={() => adjustAwakeningSkill(skill.name, 'social', 1)}
                            disabled={(basePts + add >= 3) || remaining <= 0}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Investigativas */}
              <div>
                <p className="text-xs text-zinc-300 font-semibold mb-1">
                  Habilidades Investigativas ({primaryGroup === 'investigative' ? 'Primária (+3 pts)' : secondaryGroup === 'investigative' ? 'Secundária (+2 pts)' : 'Terciária (+2 pts)'})
                </p>
                <div className="space-y-1">
                  {[
                    ...d.skillsInvestigativas.filter((s: any) => s.name !== 'Ocultismo'),
                    { name: 'Ocultismo', pts: d.ocultismo?.pts ?? 0 }
                  ].map((skill: any) => {
                    const add = awakeningInvestigativeAlloc[skill.name] || 0;
                    const basePts = skill.pts ?? skill.points ?? 0;
                    const remaining = primaryGroup === 'investigative' ? awakeningPrimaryRemaining : secondaryGroup === 'investigative' ? awakeningSecondaryRemaining : awakeningTertiaryRemaining;
                    return (
                      <div key={skill.name} className="flex items-center justify-between text-[11px] p-1 rounded hover:bg-zinc-800/20">
                        <span className="text-zinc-400 truncate mr-2">{skill.name} ({basePts}{add > 0 ? ` + ${add}` : ''})</span>
                        <div className="flex items-center gap-1">
                          <button
                            className="w-4 h-4 rounded bg-zinc-800 text-zinc-200 disabled:opacity-30"
                            onClick={() => adjustAwakeningSkill(skill.name, 'investigative', -1)}
                            disabled={add <= 0}
                          >
                            −
                          </button>
                          <button
                            className="w-4 h-4 rounded bg-zinc-800 text-zinc-200 disabled:opacity-30"
                            onClick={() => adjustAwakeningSkill(skill.name, 'investigative', 1)}
                            disabled={(basePts + add >= 3) || remaining <= 0}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
    ) };
}
