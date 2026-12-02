import { useState, useMemo } from "react";
import { caminhosData } from "../../../../../data/beyonders-data";
import { computeDerivedFromPrimary } from "../../../../../utils/calculations";
import { ATTR_KEYS_FOR_AWAKENING, normalizeSkillName, canonicalSkillName } from "../utils/characterMapping";
import type { Permissions } from "./PathwayManager";

export interface AwakeningModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: any;
  d: any;
  permissions: Permissions;
  localSecondary: string[];
  onConfirm: (updatedFields: {
    attributes: any;
    habilidades: any;
    character: any;
    awakeningPathway: string;
  }) => void;
}

export function AwakeningModal({
  isOpen,
  onClose,
  agent,
  d,
  permissions,
  localSecondary,
  onConfirm,
}: AwakeningModalProps) {
  const [awakeningPathway, setAwakeningPathway] = useState('');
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

  const awakeningVisiblePathways = useMemo(() => {
    return caminhosData.filter((p: any) => {
      const name = (p.pathway || '').toUpperCase();
      if (!p.isSecret) return true;
      if (name.includes('ÉON') || name.includes('AEON')) return permissions.can_see_pathway_aeon === true;
      if (name.includes('PRIMOGÊNITO') || name.includes('PRIMOGENITO') || name.includes('VÉU')) return permissions.can_see_pathway_veu === true;
      if (name.includes('PATRIARCA')) return permissions.can_see_pathway_patriarca === true;
      if (name.includes('DEVORADOR')) return permissions.can_see_pathway_devorador === true;
      return false;
    });
  }, [permissions]);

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

  const confirmAwakening = () => {
    if (!awakeningPathway) return;
    if (awakeningAttrRemaining !== 0 || awakeningPrimaryRemaining !== 0 || awakeningSecondaryRemaining !== 0 || awakeningTertiaryRemaining !== 0) return;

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

    const pathwayData = caminhosData.find((p) => p.pathway === awakeningPathway);
    let nextCharacterPatch: Record<string, any> = {
      pathways: {
        primary: awakeningPathway,
        secondary: localSecondary,
      },
      pathway: awakeningPathway,
      isMundane: false,
      humanity: 9,
      divinity: 1,
      sequence: Number(agent.character?.sequence || 9),
      maxSanity: Math.min(Number(agent.character?.maxSanity || 10), 10),
      sanity: Math.min(Number(agent.character?.sanity || 10), 10),
    };

    if (pathwayData) {
      try {
        const derived = computeDerivedFromPrimary(
          {
            attributes: nextAttrs,
            character: {
              ...(agent.character || {}),
              sequence: Number(agent.character?.sequence || 9),
            },
            protections: agent.protections ?? [],
          } as any,
          pathwayData,
        );

        if (typeof derived.maxVitality === 'number' && !Number.isNaN(derived.maxVitality)) {
          nextCharacterPatch.maxVitality = derived.maxVitality;
          nextCharacterPatch.vitality = derived.maxVitality;
        }
        if (typeof derived.maxSpirituality === 'number' && !Number.isNaN(derived.maxSpirituality)) {
          nextCharacterPatch.maxSpirituality = derived.maxSpirituality;
          nextCharacterPatch.spirituality = derived.maxSpirituality;
        }
        if (typeof derived.maxSanity === 'number' && !Number.isNaN(derived.maxSanity)) {
          nextCharacterPatch.maxSanity = derived.maxSanity;
          nextCharacterPatch.sanity = Math.min(nextCharacterPatch.sanity, derived.maxSanity);
        }
      } catch {
        nextCharacterPatch.spirituality = Math.max(1, Number(agent.character?.spirituality || 1));
      }
    }

    onConfirm({
      attributes: nextAttrs,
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
      character: nextCharacterPatch,
      awakeningPathway,
    });
  };

  if (!isOpen || !agent) return null;

  return (
    <div className="fixed inset-0 z-[9998] bg-zinc-950/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border border-amber-700/40 bg-zinc-900 p-4 md:p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-amber-300 text-base" style={{ fontFamily: "'Cinzel', serif" }}>Despertar Beyonder</h3>
            <p className="text-xs text-zinc-300 mt-1">
              Escolha o Caminho e distribua o pacote de despertar: +4 atributos, +3 na categoria primária de perícias e +2 na secundária.
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-200">✕</button>
        </div>

        <div className="rounded-lg border border-zinc-700/50 bg-zinc-950/40 p-3 mb-4">
          <label className="text-xs text-zinc-400 block mb-1">Caminho do Despertar</label>
          <select
            value={awakeningPathway}
            onChange={(e) => setAwakeningPathway(e.target.value)}
            className="w-full rounded-md bg-zinc-900 border border-zinc-700 px-2 py-2 text-sm text-zinc-100"
          >
            <option value="" className="bg-zinc-900 text-zinc-100">Selecione um caminho...</option>
            {awakeningVisiblePathways.map((p: any) => (
              <option key={p.pathway} value={p.pathway} className="bg-zinc-900 text-zinc-100">{p.pathway}</option>
            ))}
          </select>
        </div>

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
                    <span className="text-zinc-300">{attrKey}</span>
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

        <div className="mt-4 rounded-lg border border-zinc-700/50 bg-zinc-950/40 p-3 text-xs text-zinc-300">
          <p>Ao confirmar, será aplicado automaticamente: Espiritualidade = 1 (mínimo), Humanidade = 9, Divindade = 1, estado mundano removido e Caminho definido como primário.</p>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button className="px-3 py-1.5 rounded border border-zinc-700 text-zinc-300" onClick={onClose}>Cancelar</button>
          <button
            className="px-3 py-1.5 rounded bg-amber-700 text-amber-100 disabled:opacity-40 font-bold"
            disabled={!awakeningPathway || awakeningAttrRemaining !== 0 || awakeningPrimaryRemaining !== 0 || awakeningSecondaryRemaining !== 0 || awakeningTertiaryRemaining !== 0}
            onClick={confirmAwakening}
          >
            Confirmar Despertar
          </button>
        </div>
      </div>
    </div>
  );
}
