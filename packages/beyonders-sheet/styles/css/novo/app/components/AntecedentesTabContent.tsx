import { useState, memo } from "react";
import { Users, Building, Plus, X, ChevronDown, ChevronUp, Droplets } from "lucide-react";
import { AFFILIATIONS } from "../../../../../data/affiliations-data";
import { BLOODLINES } from "../../../../../data/bloodlines-data";

const PREDEFINED_AFILIACOES = [
  ...AFFILIATIONS.filter(a => a.id !== 'none').map(a => ({
    id: a.id, name: a.name, type: 'Afiliação' as const,
    description: a.description,
    statusBenefits: a.statusBenefits,
    privileges: [] as string[],
    curses: [] as string[],
  })),
  ...BLOODLINES.filter(b => b.id !== 'none').map(b => ({
    id: b.id, name: b.name, type: 'Linhagem' as const,
    description: b.description,
    statusBenefits: [] as { status: number; title: string; description: string; benefits: string[] }[],
    privileges: b.privileges,
    curses: b.curses,
  })),
];

const ANTECEDENTES_BASE = [
  { id: 'aliados', name: 'Aliados' },
  { id: 'contatos', name: 'Contatos' },
  { id: 'fama', name: 'Fama' },
  { id: 'lacaio', name: 'Lacaio' },
  { id: 'mentor', name: 'Mentor' },
  { id: 'recursos', name: 'Recursos' },
  { id: 'status', name: 'Status' },
];

interface Background {
  id: string;
  name: string;
  points: number;
  description: string;
  free?: boolean;
}

interface Afiliacao {
  id: string;
  name: string;
  description: string;
  status?: number;
}

interface AntecedentesData {
  backgrounds: Background[];
  afiliacoes: Afiliacao[];
  pointsAvailable: number;
  pointsTotal: number;
}

interface CharacterOrigin {
  bloodline?: string;
  bloodlineCost?: number;
  affiliation?: string;
  affiliationStatus?: number;
}

interface AntecedentesTabContentProps {
  antecedentes: AntecedentesData;
  onUpdate: (patch: Partial<AntecedentesData>) => void;
  character?: CharacterOrigin;
}

export const AntecedentesTabContent = memo(function AntecedentesTabContent({ antecedentes, onUpdate, character }: AntecedentesTabContentProps) {
  const backgrounds = antecedentes.backgrounds ?? [];
  const afiliacoes = antecedentes.afiliacoes ?? [];
  const pointsTotal = antecedentes.pointsTotal ?? 5;

  const totalSpent = backgrounds.reduce((s, b) => s + (b.free ? 0 : (b.points || 0)), 0);
  const available = pointsTotal - totalSpent;

  const [selectedToAdd, setSelectedToAdd] = useState('');
  const [isNewAnteFree, setIsNewAnteFree] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);
  const [newAnteName, setNewAnteName] = useState('');
  const [newAnteDesc, setNewAnteDesc] = useState('');
  const [newAffName, setNewAffName] = useState('');
  const [newAffDesc, setNewAffDesc] = useState('');
  const [newAffStatus, setNewAffStatus] = useState(0);
  const [showAddAff, setShowAddAff] = useState(false);
  const [selectedAff, setSelectedAff] = useState('');
  const [showBloodlineDetail, setShowBloodlineDetail] = useState(false);
  const [expandedAffListId, setExpandedAffListId] = useState<string | null>(null);

  const availableOptions = ANTECEDENTES_BASE.filter(base => !backgrounds.some(b => b.id === base.id));

  // When a predefined affiliation is selected, populate description
  const selectedAffData = PREDEFINED_AFILIACOES.find(a => a.id === selectedAff);
  const previewDescription = selectedAffData?.description ?? '';
  const previewBenefits = selectedAffData?.statusBenefits ?? [];

  const handleSelectAff = (id: string) => {
    setSelectedAff(id);
    setNewAffName('');
    setNewAffDesc('');
    setNewAffStatus(0);
  };

  const handleAddAntecedente = () => {
    if (!selectedToAdd) return;
    if (selectedToAdd === 'CREATE_NEW') {
      setIsCreatingCustom(true);
      setSelectedToAdd('');
      return;
    }
    if (!isNewAnteFree && available < 1) return;
    const base = ANTECEDENTES_BASE.find(b => b.id === selectedToAdd);
    if (base) {
      onUpdate({ backgrounds: [...backgrounds, { id: base.id, name: base.name, points: 1, description: '', free: isNewAnteFree }] });
    }
    setSelectedToAdd('');
    setIsNewAnteFree(false);
  };

  const handleAddCustom = () => {
    if (!newAnteName.trim()) return;
    if (!isNewAnteFree && available < 1) return;
    onUpdate({
      backgrounds: [...backgrounds, {
        id: `custom-${Date.now()}`,
        name: newAnteName.trim(),
        points: 1,
        description: newAnteDesc.trim(),
        free: isNewAnteFree,
      }],
    });
    setNewAnteName('');
    setNewAnteDesc('');
    setIsCreatingCustom(false);
    setIsNewAnteFree(false);
  };

  const handlePointChange = (id: string, newPoints: number) => {
    const existing = backgrounds.find(b => b.id === id);
    if (!existing) return;
    const diff = newPoints - (existing.points || 0);
    const isFree = !!existing.free;
    if (newPoints < 0 || newPoints > 5 || (diff > 0 && !isFree && diff > available)) return;
    if (newPoints === 0) {
      onUpdate({ backgrounds: backgrounds.filter(b => b.id !== id) });
    } else {
      onUpdate({ backgrounds: backgrounds.map(b => b.id === id ? { ...b, points: newPoints } : b) });
    }
  };

  const handleToggleFree = (id: string, free: boolean) => {
    const target = backgrounds.find(b => b.id === id);
    if (!target) return;
    if (!free) {
      const pts = target.points || 0;
      if (pts > available) return;
    }
    onUpdate({
      backgrounds: backgrounds.map(b => b.id === id ? { ...b, free } : b)
    });
  };

  const handleRemoveBg = (id: string) => {
    onUpdate({ backgrounds: backgrounds.filter(b => b.id !== id) });
  };

  const handleAddAff = () => {
    if (selectedAff && selectedAff !== '__custom__') {
      const data = PREDEFINED_AFILIACOES.find(a => a.id === selectedAff);
      if (!data) return;
      if (afiliacoes.some(a => a.id === selectedAff)) return;
      onUpdate({
        afiliacoes: [...afiliacoes, {
          id: selectedAff,
          name: data.name,
          description: data.description,
          status: newAffStatus || undefined,
        }],
      });
    } else {
      const name = newAffName.trim();
      if (!name) return;
      onUpdate({
        afiliacoes: [...afiliacoes, {
          id: `aff-${Date.now()}`,
          name,
          description: newAffDesc.trim(),
          status: newAffStatus || undefined,
        }],
      });
    }
    setSelectedAff('');
    setNewAffName('');
    setNewAffDesc('');
    setNewAffStatus(0);
    setShowAddAff(false);
  };

  const handleAffStatusChange = (id: string, status: number) => {
    onUpdate({ afiliacoes: afiliacoes.map(a => a.id === id ? { ...a, status } : a) });
  };

  const handleRemoveAff = (id: string) => {
    onUpdate({ afiliacoes: afiliacoes.filter(a => a.id !== id) });
  };

  const showCustomInput = selectedAff === '__custom__' || !selectedAff;

  // Current preview benefit for selected level
  const previewBenefit = newAffStatus > 0
    ? previewBenefits.find(b => b.status === newAffStatus)
    : null;

  return (
    <div className="space-y-6">

      {/* -- Da Criação ------------------------------------------- */}
      {(character?.bloodline || character?.affiliation) && (
        <div className="rounded-xl bg-zinc-900/50 border border-zinc-700/40 p-4 space-y-3">
          <h4 className="text-xs tracking-widest uppercase text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
            Da Criação do Personagem
          </h4>

          {character.bloodline && character.bloodline !== 'Sem Linhagem' && character.bloodline !== 'Nenhuma' && (
            <div className="flex items-start gap-3">
              <Droplets className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-zinc-200 font-medium">{character.bloodline}</span>
                  {(character.bloodlineCost ?? 0) > 0 && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-red-900/30 border border-red-800/40 text-red-400">
                      {character.bloodlineCost} PB
                    </span>
                  )}
                </div>
                {(() => {
                  const bl = BLOODLINES.find(b => b.name === character.bloodline);
                  return (
                    <>
                      {bl?.description && (
                        <p className="text-xs text-zinc-500 mt-1">{bl.description}</p>
                      )}
                      {(bl?.privileges?.length || bl?.curses?.length) ? (
                        <div className="mt-2">
                          <button
                            onClick={() => setShowBloodlineDetail(v => !v)}
                            className="flex items-center gap-1 text-xs text-red-400/70 hover:text-red-400 transition-colors"
                          >
                            {showBloodlineDetail ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            {showBloodlineDetail ? 'Ocultar detalhes' : 'Ver privilégios e maldições'}
                          </button>
                          {showBloodlineDetail && (
                            <div className="mt-2 space-y-2">
                              {bl.privileges?.length > 0 && (
                                <div>
                                  <span className="text-xs text-emerald-500 uppercase tracking-wider font-medium">Privilégios</span>
                                  <ul className="mt-1 space-y-0.5">
                                    {bl.privileges.map((p, i) => (
                                      <li key={i} className="text-xs text-zinc-400 flex items-start gap-1.5">
                                        <span className="text-emerald-600 mt-0.5 shrink-0">+</span>{p}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {bl.curses?.length > 0 && (
                                <div>
                                  <span className="text-xs text-red-500/70 uppercase tracking-wider font-medium">Maldições</span>
                                  <ul className="mt-1 space-y-0.5">
                                    {bl.curses.map((c, i) => (
                                      <li key={i} className="text-xs text-zinc-400 flex items-start gap-1.5">
                                        <span className="text-red-600 mt-0.5 shrink-0">−</span>{c}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : null}
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {character.affiliation && character.affiliation !== 'Sem Afiliação' && character.affiliation !== 'Nenhum' && (
            <div className="flex items-start gap-3">
              <Building className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-zinc-200 font-medium">{character.affiliation}</span>
                  {(character.affiliationStatus ?? 0) > 0 && (
                    <span className="text-xs text-zinc-400">
                      Status {character.affiliationStatus}
                    </span>
                  )}
                </div>
                {AFFILIATIONS.find(a => a.name === character.affiliation)?.description && (
                  <p className="text-xs text-zinc-500 mt-1">
                    {AFFILIATIONS.find(a => a.name === character.affiliation)?.description}
                  </p>
                )}
                {(character.affiliationStatus ?? 0) > 0 && (() => {
                  const aff = AFFILIATIONS.find(a => a.name === character.affiliation);
                  const benefit = aff?.statusBenefits.find(b => b.status === character.affiliationStatus);
                  return benefit ? (
                    <div className="mt-2 text-xs space-y-1">
                      <p className="text-zinc-500 italic">{benefit.description}</p>
                      <span className="font-medium text-purple-300/70">{benefit.title}</span>
                      <ul className="list-disc list-inside text-zinc-500 mt-0.5 space-y-0.5">
                        {benefit.benefits.map((b, i) => <li key={i}>{b}</li>)}
                      </ul>
                    </div>
                  ) : null;
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Points Tracker */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-700/50">
        <span className="text-xs text-zinc-400 uppercase tracking-wider">Pontos DisponÃ­veis</span>
        <div className="flex items-center gap-1">
          <span className="text-lg text-red-400 tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
            {available}
          </span>
          <span className="text-zinc-600">/</span>
          <span className="text-sm text-zinc-500 tabular-nums">{pointsTotal}</span>
        </div>
      </div>

      {/* Antecedentes */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-amber-400" />
          <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
            Antecedentes
          </h4>
        </div>

        {!isCreatingCustom ? (
          <div className="flex flex-col gap-2 mb-3">
            <div className="flex gap-2">
              <select
                value={selectedToAdd}
                onChange={(e) => setSelectedToAdd(e.target.value)}
                className="flex-1 bg-zinc-800/60 border border-zinc-700/50 text-zinc-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-red-500/50"
              >
                <option value="" className="bg-zinc-900 text-zinc-400">Adicionar antecedente...</option>
                {availableOptions.map(ant => (
                  <option key={ant.id} value={ant.id} className="bg-zinc-900 text-zinc-200">{ant.name}</option>
                ))}
                <option value="CREATE_NEW" className="bg-zinc-900 text-zinc-200">+ Criar personalizado...</option>
              </select>
              <button
                onClick={handleAddAntecedente}
                disabled={!selectedToAdd || (!isNewAnteFree && available < 1)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-900/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-900/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-3 h-3" />
                Adicionar
              </button>
            </div>
            {selectedToAdd && selectedToAdd !== 'CREATE_NEW' && (
              <div className="flex items-center px-1">
                <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isNewAnteFree}
                    onChange={(e) => setIsNewAnteFree(e.target.checked)}
                    className="appearance-none w-3.5 h-3.5 rounded border border-zinc-700 bg-zinc-800 checked:bg-red-500 checked:border-red-500 cursor-pointer relative after:content-[''] after:absolute after:hidden checked:after:block after:left-[4px] after:top-[1px] after:w-[3px] after:h-[6px] after:border-white after:border-r-2 after:border-b-2 after:rotate-45 transition-all focus:outline-none focus:ring-1 focus:ring-red-500/50"
                  />
                  <span>Adicionar de graça (não consome pontos)</span>
                </label>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-zinc-800/30 border border-zinc-700/50 p-3 mb-3 space-y-2">
            <h5 className="text-xs text-zinc-400 uppercase tracking-wider">Criar Personalizado</h5>
            <input
              type="text"
              placeholder="Nome do antecedente"
              value={newAnteName}
              onChange={(e) => setNewAnteName(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-200 text-xs rounded-lg px-2 py-1.5"
            />
            <textarea
              rows={2}
              placeholder="Descrição (opcional)"
              value={newAnteDesc}
              onChange={(e) => setNewAnteDesc(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-200 text-xs rounded-lg px-2 py-1.5 resize-none"
            />
            <div className="flex items-center px-1">
              <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isNewAnteFree}
                  onChange={(e) => setIsNewAnteFree(e.target.checked)}
                  className="appearance-none w-3.5 h-3.5 rounded border border-zinc-700 bg-zinc-800 checked:bg-red-500 checked:border-red-500 cursor-pointer relative after:content-[''] after:absolute after:hidden checked:after:block after:left-[4px] after:top-[1px] after:w-[3px] after:h-[6px] after:border-white after:border-r-2 after:border-b-2 after:rotate-45 transition-all focus:outline-none focus:ring-1 focus:ring-red-500/50"
                />
                <span>Criar de graça (não consome pontos)</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddCustom}
                disabled={!newAnteName.trim() || (!isNewAnteFree && available < 1)}
                className="px-3 py-1.5 rounded-lg bg-red-900/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-900/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isNewAnteFree ? 'Criar (Grátis)' : 'Criar (1 ponto)'}
              </button>
              <button
                onClick={() => { setIsCreatingCustom(false); setNewAnteName(''); setNewAnteDesc(''); setIsNewAnteFree(false); }}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {backgrounds.map((bg) => (
            <div
              key={bg.id}
              className="rounded-xl bg-zinc-900/30 border border-zinc-800/40 p-4 hover:border-zinc-700/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <button
                  className="text-sm text-zinc-200 text-left flex items-center gap-2"
                  onClick={() => setExpandedId(expandedId === bg.id ? null : bg.id)}
                >
                  <span>{bg.name}</span>
                  {bg.free && (
                    <span className="text-[9px] px-1 py-0.5 rounded bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 uppercase tracking-wider font-semibold">
                      Grátis
                    </span>
                  )}
                  {bg.description && (expandedId === bg.id
                    ? <ChevronUp className="w-3 h-3 text-zinc-500" />
                    : <ChevronDown className="w-3 h-3 text-zinc-500" />
                  )}
                </button>
                <button onClick={() => handleRemoveBg(bg.id)} className="text-zinc-600 hover:text-red-400 transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePointChange(bg.id, p === (bg.points || 0) ? p - 1 : p)}
                      className={`w-4 h-4 rounded-full border-2 transition-all ${
                        p <= (bg.points || 0)
                          ? "bg-red-500 border-red-400"
                          : "bg-transparent border-zinc-600 hover:border-zinc-400"
                      }`}
                    />
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={!!bg.free}
                    onChange={(e) => handleToggleFree(bg.id, e.target.checked)}
                    className="appearance-none w-3.5 h-3.5 rounded border border-zinc-700 bg-zinc-800 checked:bg-emerald-500 checked:border-emerald-500 cursor-pointer relative after:content-[''] after:absolute after:hidden checked:after:block after:left-[4px] after:top-[1px] after:w-[3px] after:h-[6px] after:border-white after:border-r-2 after:border-b-2 after:rotate-45 transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  />
                  <span>Grátis</span>
                </label>
              </div>
              {expandedId === bg.id && bg.description && (
                <p className="text-xs text-zinc-500">{bg.description}</p>
              )}
            </div>
          ))}
          {backgrounds.length === 0 && (
            <p className="text-xs text-zinc-600 text-center py-3">Nenhum antecedente adicionado</p>
          )}
        </div>
      </div>

      {/* Affiliations */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-purple-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              Afiliações / Linhagens
            </h4>
          </div>
          <button
            onClick={() => setShowAddAff(!showAddAff)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors"
          >
            <Plus className="w-3 h-3" />
            Adicionar
          </button>
        </div>

        {showAddAff && (
          <div className="rounded-xl bg-zinc-800/30 border border-zinc-700/50 p-3 mb-3 space-y-2">
            <select
              value={selectedAff}
              onChange={(e) => handleSelectAff(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-purple-500/50"
            >
              <option value="" className="bg-zinc-900 text-zinc-400">Escolher existente...</option>
              <optgroup label="Afiliações" className="bg-zinc-900 text-purple-400 font-semibold">
                {PREDEFINED_AFILIACOES.filter(a => a.type === 'Afiliação' && !afiliacoes.some(ex => ex.id === a.id)).map(a => (
                  <option key={a.id} value={a.id} className="bg-zinc-900 text-zinc-200">{a.name}</option>
                ))}
              </optgroup>
              <optgroup label="Linhagens" className="bg-zinc-900 text-red-400 font-semibold">
                {PREDEFINED_AFILIACOES.filter(a => a.type === 'Linhagem' && !afiliacoes.some(ex => ex.id === a.id)).map(a => (
                  <option key={a.id} value={a.id} className="bg-zinc-900 text-zinc-200">{a.name}</option>
                ))}
              </optgroup>
              <option value="__custom__" className="bg-zinc-900 text-zinc-200">+ Personalizado...</option>
            </select>

            {/* Auto-filled description preview */}
            {selectedAff && selectedAff !== '__custom__' && previewDescription && (
              <p className="text-xs text-zinc-500 italic px-1">{previewDescription}</p>
            )}

            {showCustomInput && (
              <>
                <input
                  type="text"
                  placeholder="Ou escreva o nome manualmente"
                  value={newAffName}
                  onChange={(e) => setNewAffName(e.target.value)}
                  className="w-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-200 text-xs rounded-lg px-2 py-1.5"
                />
                <textarea
                  rows={2}
                  placeholder="Descrição..."
                  value={newAffDesc}
                  onChange={(e) => setNewAffDesc(e.target.value)}
                  className="w-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-200 text-xs rounded-lg px-2 py-1.5 resize-none"
                />
              </>
            )}

            {/* Status level picker (for affiliations that have statusBenefits) */}
            {selectedAff && selectedAff !== '__custom__' && previewBenefits.length > 0 && (
              <div className="space-y-1">
                <span className="text-xs text-zinc-500">NÃ­vel de Status</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map(p => (
                    <button
                      key={p}
                      onClick={() => setNewAffStatus(p === newAffStatus ? 0 : p)}
                      className={`w-4 h-4 rounded-full border-2 transition-all ${
                        p <= newAffStatus
                          ? "bg-purple-500 border-purple-400"
                          : "bg-transparent border-zinc-600 hover:border-zinc-400"
                      }`}
                    />
                  ))}
                  {newAffStatus > 0 && (
                    <span className="text-xs text-purple-300 ml-1">{newAffStatus}</span>
                  )}
                </div>
                {previewBenefit && (
                  <div className="mt-1 p-2 rounded-lg bg-purple-950/20 border border-purple-900/30 space-y-1">
                    <span className="text-xs font-medium text-purple-300">{previewBenefit.title}</span>
                    <ul className="list-disc list-inside text-xs text-zinc-500 space-y-0.5">
                      {previewBenefit.benefits.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleAddAff}
                disabled={!selectedAff && !newAffName.trim()}
                className="px-3 py-1.5 rounded-lg bg-zinc-700 border border-zinc-600 text-zinc-300 text-xs hover:bg-zinc-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Adicionar
              </button>
              <button
                onClick={() => { setShowAddAff(false); setSelectedAff(''); setNewAffName(''); setNewAffDesc(''); setNewAffStatus(0); }}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {afiliacoes.map((aff) => {
            const predefined = PREDEFINED_AFILIACOES.find(a => a.id === aff.id);
            const benefits = predefined?.statusBenefits ?? [];
            const privileges = predefined?.privileges ?? [];
            const curses = predefined?.curses ?? [];
            const activeBenefit = (aff.status ?? 0) > 0 ? benefits.find(b => b.status === aff.status) : null;
            const isAffExpanded = expandedAffListId === aff.id;
            return (
              <div
                key={aff.id}
                className="rounded-xl bg-purple-950/10 border border-purple-900/30 p-4 hover:border-purple-800/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-zinc-200">{aff.name}</span>
                    {aff.description && (
                      <p className="text-xs text-zinc-500 mt-1">{aff.description}</p>
                    )}
                  </div>
                  <button onClick={() => handleRemoveAff(aff.id)} className="text-zinc-600 hover:text-red-400 transition-colors shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Status dots (editable if has status benefits) */}
                {benefits.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map(p => (
                        <button
                          key={p}
                          onClick={() => handleAffStatusChange(aff.id, p === (aff.status ?? 0) ? 0 : p)}
                          className={`w-4 h-4 rounded-full border-2 transition-all ${
                            p <= (aff.status ?? 0)
                              ? "bg-purple-500 border-purple-400"
                              : "bg-transparent border-zinc-600 hover:border-zinc-400"
                          }`}
                        />
                      ))}
                      {(aff.status ?? 0) > 0 && (
                        <span className="text-xs text-purple-400 ml-1">
                          {benefits.find(b => b.status === aff.status)?.title}
                        </span>
                      )}
                    </div>
                    {activeBenefit && (
                      <div className="mt-1 p-2 rounded-lg bg-purple-950/20 border border-purple-900/20 space-y-1">
                        {activeBenefit.description && (
                          <p className="text-xs text-zinc-500 italic">{activeBenefit.description}</p>
                        )}
                        <ul className="list-disc list-inside text-xs text-zinc-500 space-y-0.5">
                          {activeBenefit.benefits.map((b, i) => <li key={i}>{b}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Bloodline privileges/curses */}
                {(privileges.length > 0 || curses.length > 0) && (
                  <div className="mt-2">
                    <button
                      onClick={() => setExpandedAffListId(isAffExpanded ? null : aff.id)}
                      className="flex items-center gap-1 text-xs text-red-400/70 hover:text-red-400 transition-colors"
                    >
                      {isAffExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      {isAffExpanded ? 'Ocultar detalhes' : 'Ver privilégios e maldições'}
                    </button>
                    {isAffExpanded && (
                      <div className="mt-2 space-y-2">
                        {privileges.length > 0 && (
                          <div>
                            <span className="text-xs text-emerald-500 uppercase tracking-wider font-medium">Privilégios</span>
                            <ul className="mt-1 space-y-0.5">
                              {privileges.map((p, i) => (
                                <li key={i} className="text-xs text-zinc-400 flex items-start gap-1.5">
                                  <span className="text-emerald-600 mt-0.5 shrink-0">+</span>{p}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {curses.length > 0 && (
                          <div>
                            <span className="text-xs text-red-500/70 uppercase tracking-wider font-medium">Maldições</span>
                            <ul className="mt-1 space-y-0.5">
                              {curses.map((c, i) => (
                                <li key={i} className="text-xs text-zinc-400 flex items-start gap-1.5">
                                  <span className="text-red-600 mt-0.5 shrink-0">−</span>{c}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {afiliacoes.length === 0 && (
            <p className="text-xs text-zinc-600 text-center py-3">Nenhuma afiliação adicionada</p>
          )}
        </div>
      </div>
    </div>
  );
});
