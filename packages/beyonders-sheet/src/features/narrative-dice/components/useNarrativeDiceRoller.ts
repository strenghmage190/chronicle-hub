import { rollBeyondersPool } from "@/lib/dice/engine";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  DadoRolado,
  TipoDado,
  calcularDadosGratuitos,
  calcularResultado,
  obterNomeMaestria,
  rolarDados,
  selecionarDado,
  getFormulaStep,
  rollFormula,
} from '../../../../utils/narrativeDice';
import {
  CombatenteIniciativa,
  CombatenteIniciativaResultado,
  DadoLivreConfig,
  FaseNarrativeRoller,
  ModoNarrativeRoller,
  NarrativeRollResult,
  ResolucaoNumericaLivre,
  ResultadoLivre,
  SelecaoPool,
  WEAVER_INITIAL,
  calcularResumoNumericoLivre,
  weaverReducer,
} from './types';
import { computeSefirahAutoRollModifiers } from '../../../../utils/sefirahEffects';

interface UseNarrativeDiceRollerParams {
  sequence: number;
  initialMode?: 'padrao' | 'controle';
  initialModifier?: number;
  agentData?: any;
  clickedSkillName?: string | null;
  clickedSkillPool?: number | null;
  initialSkillBonus?: number;
  initialVantagem?: number;
  freeKeepsBonus?: number;
  rollBuffOptions?: Array<{
    id: string;
    name: string;
    skillBonus?: number;
    attributeBonus?: number;
    selected?: boolean;
  }>;
  payForSync?: () => Promise<{ whispers:number; willpower:number }>;
  onConsumeWhisperPoint?: () => boolean;
  atributoInicial?: SelecaoPool;
  periciaInicial?: SelecaoPool;
  actionName?: string;
  attributeValue?: number;
  skillValue?: number;
  autoRoll?: boolean;
  allowStandalone?: boolean;
  onRollComplete?: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
  onResult?: (resultado: NarrativeRollResult) => void | Promise<void>;
  onClose?: () => void;
  addLiveToast?: (toast: any) => void;
  damageFormula?: string;
  damageFlatBonus?: number;
  initialArcaneDice?: number;
  initialMythicSync?: boolean;
  combatAttack?: boolean;
  forceArcaneOnly?: boolean;
  rollContext?: any;
}

export const useNarrativeDiceRoller = ({
  sequence,
  initialMode = 'padrao',
  initialModifier = 0,
  agentData,
  clickedSkillName,
  clickedSkillPool,
  initialSkillBonus,
  initialVantagem,
  freeKeepsBonus,
  rollBuffOptions = [],
  onConsumeWhisperPoint,
  payForSync,
  atributoInicial,
  periciaInicial,
  actionName,
  attributeValue,
  skillValue,
  autoRoll = false,
  allowStandalone = false,
  onRollComplete,
  onResult,
  onClose,
  addLiveToast,
  damageFormula,
  damageFlatBonus = 0,
  initialArcaneDice = 0,
  initialMythicSync = false,
  combatAttack = false,
  forceArcaneOnly = false,
  rollContext,
}: UseNarrativeDiceRollerParams) => {
  const [blocked, setBlocked] = useState(false);
  const [modo, setModo] = useState<ModoNarrativeRoller>(initialMode);

  const [atributoSelecionado, setAtributoSelecionado] = useState<SelecaoPool | null>(() => {
    if (atributoInicial && atributoInicial.quantidade > 0) return atributoInicial;
    if (attributeValue && attributeValue > 0) return { nome: 'Atributo', tipo: 'd6', quantidade: attributeValue };
    return null;
  });
  const [atributoSelecionado2, setAtributoSelecionado2] = useState<SelecaoPool | null>(null);
  const [periciaSelecionada, setPericiaSelecionada] = useState<SelecaoPool | null>(() => {
    if (periciaInicial && periciaInicial.quantidade > 0) return periciaInicial;
    if (skillValue && skillValue > 0) return { nome: actionName || 'Perícia', tipo: 'd10', quantidade: skillValue };
    return null;
  });
  const [invocarPoder, setInvocarPoder] = useState(initialMythicSync);
  const [lutarSangrando, setLutarSangrando] = useState(() => {
    return !!forceArcaneOnly || rollContext?.type === 'lutar_sangrando';
  });
  const [arcaneDiceCount, setArcaneDiceCount] = useState(() => initialArcaneDice || 0);

  useEffect(() => {
    if (initialArcaneDice != null) {
      setArcaneDiceCount(initialArcaneDice);
    }
  }, [initialArcaneDice]);

  const [bonusAtrib, setBonusAtrib] = useState(0);
  const [bonusPericia, setBonusPericia] = useState(() =>
    Number.isFinite(initialSkillBonus) ? Math.max(0, Math.floor(initialSkillBonus as number)) : 0
  );
  const [vantagemDados, setVantagemDados] = useState(() => {
    const val = Number.isFinite(freeKeepsBonus) ? freeKeepsBonus : initialVantagem;
    return Number.isFinite(val) ? Math.max(0, Math.floor(val as number)) : 0;
  });
  const [selectedRollBuffIds, setSelectedRollBuffIds] = useState<string[]>(() =>
    (rollBuffOptions || []).filter((buff) => buff.selected).map((buff) => buff.id)
  );

  useEffect(() => {
    // Só sincroniza a seleção inicial quando muda a perícia clicada
    setSelectedRollBuffIds((rollBuffOptions || []).filter((buff) => buff.selected).map((buff) => buff.id));
  }, [clickedSkillName]); // Dependência mudada de rollBuffOptions para clickedSkillName

  // Sincroniza seleções e vantagens iniciais reativamente caso os props mudem após o mount
  useEffect(() => {
    if (atributoInicial !== undefined) {
      setAtributoSelecionado(atributoInicial);
    }
  }, [atributoInicial]);

  useEffect(() => {
    if (periciaInicial !== undefined) {
      setPericiaSelecionada(periciaInicial);
    }
  }, [periciaInicial]);

  useEffect(() => {
    const val = Number.isFinite(freeKeepsBonus) ? freeKeepsBonus : initialVantagem;
    if (Number.isFinite(val)) {
      setVantagemDados(Math.max(0, Math.floor(val as number)));
    }
  }, [initialVantagem, freeKeepsBonus]);

  const selectedRollAttributeBonus = useMemo(
    () =>
      (rollBuffOptions || [])
        .filter((buff) => selectedRollBuffIds.includes(buff.id))
        .reduce((sum, buff) => sum + Number(buff.attributeBonus || 0), 0),
    [rollBuffOptions, selectedRollBuffIds]
  );

  const selectedRollSkillBonus = useMemo(
    () =>
      (rollBuffOptions || [])
        .filter((buff) => selectedRollBuffIds.includes(buff.id))
        .reduce((sum, buff) => sum + Number(buff.skillBonus || 0), 0),
    [rollBuffOptions, selectedRollBuffIds]
  );

  const [livreDados, setLivreDados] = useState<DadoLivreConfig[]>([]);
  const [livreResultados, setLivreResultados] = useState<ResultadoLivre[]>([]);
  const [livreResolucaoNumerica, setLivreResolucaoNumerica] = useState<ResolucaoNumericaLivre>('soma');
  const [livreBonusNumerico, setLivreBonusNumerico] = useState(0);
  const [livreBonusNarrativo, setLivreBonusNarrativo] = useState(0);
  const [modificadorDados, setModificadorDados] = useState(initialModifier);
  const [whisperCost, setWhisperCost] = useState(0);
  const [willCost, setWillCost] = useState(0);

  const [iniciativaCombatentes, setIniciativaCombatentes] = useState<CombatenteIniciativa[]>(() => {
    const attrs = agentData?.attributes || {};
    const nome = agentData?.character?.name || '';
    if (nome) {
      return [{ nome, raciocinio: attrs.raciocinio || 0, percepcao: attrs.percepcao || 0 }];
    }
    return [{ nome: '', raciocinio: 0, percepcao: 0 }];
  });
  const [iniciativaOrdem, setIniciativaOrdem] = useState<CombatenteIniciativaResultado[] | null>(null);

  const [dados, setDados] = useState<DadoRolado[]>([]);
  const [fase, setFase] = useState<FaseNarrativeRoller>('setup');
  const [errorMessage, setErrorMessage] = useState('');
  // Estado para armazenar o resultado de dano calculado em finalizarAcao
  const [damageResult, setDamageResult] = useState<{ total: number; rolls: number[]; formula: string } | null>(null);

  const [weaverState, dispatchWeaver] = useReducer(weaverReducer, WEAVER_INITIAL);
  const { sucessosAdicionados, corrupcaoMitigada, vantagensNarrativas, novaVantagem, error: weaverError } = weaverState;

  const sefirahAutoModifiers = useMemo(
    () =>
      computeSefirahAutoRollModifiers(agentData?.character, {
        rollMode: 'narrative',
        usesBeyonderPower: true,
      }),
    [agentData?.character]
  );

  const calcularResumoNarrativoLivre = useCallback((resultados: ResultadoLivre[]) => {
    const resultadosNarrativos = resultados.filter(resultado => resultado.categoria === 'narrativo');
    const resumoNarrativoLivre = resultadosNarrativos.reduce<{ sucessos: number; corrupcao: number; atuacao: number }>(
      (acc, resultado) => {
        resultado.simbolos.forEach(simbolo => {
          if (simbolo === 'S') acc.sucessos++;
          if (simbolo === 'C') acc.corrupcao++;
          if (simbolo === 'A') acc.atuacao++;
        });
        return acc;
      },
      { sucessos: 0, corrupcao: 0, atuacao: 0 }
    );

    return { resultadosNarrativos, resumoNarrativoLivre };
  }, []);

  const dadosGratuitos = useMemo(() => calcularDadosGratuitos(sequence), [sequence]);
  const limiteDadosGratuitos = useMemo(
    () => Math.max(0, dadosGratuitos + vantagemDados),
    [dadosGratuitos, vantagemDados]
  );
  const nomeMaestria = useMemo(() => obterNomeMaestria(sequence), [sequence]);
  const handleRolarDadosRef = useRef<() => void>(null!);

  useEffect(() => {
    // Hook count restoration
  }, []);

  useEffect(() => {
    // Hook count restoration
    return () => {};
  }, []);

  useEffect(() => {
    if (!clickedSkillName || clickedSkillPool == null) return;

    const clickedPoolQty = Number.isFinite(Number(clickedSkillPool))
      ? Math.max(0, Number(clickedSkillPool))
      : 0;

    let encontrada = false;
    const habilidades = agentData?.habilidades ?? agentData?.character?.habilidades;

    if (habilidades && typeof habilidades === 'object') {
      for (const categoria in habilidades) {
        const skills = habilidades[categoria];
        if (Array.isArray(skills)) {
          const skill = skills.find((s: any) => s.name === clickedSkillName);
          if (skill) {
            // Prioriza o pool calculado na UI (inclui bônus temporários do modal de perícia).
            // Só cai para valor persistido se vier inválido.
            const persistedQty = Number(skill.level ?? skill.pts ?? skill.points ?? 0);
            const qty = Number.isFinite(clickedPoolQty) ? clickedPoolQty : (Number.isFinite(persistedQty) ? persistedQty : 0);
            setPericiaSelecionada({
              nome: clickedSkillName,
              tipo: 'd10',
              quantidade: qty,
            });
            encontrada = true;
            break;
          }
        }
      }
    }

    if (!encontrada) {
      setPericiaSelecionada({
        nome: clickedSkillName,
        tipo: 'd10',
        quantidade: clickedPoolQty,
      });
    }
  }, [clickedSkillName, clickedSkillPool, agentData]);

  useEffect(() => {
    if (autoRoll && fase === 'setup') {
      handleRolarDadosRef.current?.();
    }
  }, [autoRoll, fase]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  useEffect(() => {
    if (weaverError) {
      const timer = setTimeout(() => dispatchWeaver({ type: 'CLEAR_ERROR' }), 3000);
      return () => clearTimeout(timer);
    }
  }, [weaverError]);

  const trySetInvocarPoder = useCallback((v: boolean) => {
    if (!v) {
      setInvocarPoder(false);
      return;
    }
    try {
      const char = agentData?.character;
      const whisperAvailable = Number(char?.whisperPoints ?? char?.divinity ?? 0);
      const currentWill = Number(char?.willpower ?? char?.willPoints ?? 0);
      const canUse = !char || whisperAvailable > 0 || currentWill >= 2;

      if (!canUse) {
        (addLiveToast ?? (() => {}))({
          type: 'warning',
          title: 'Sincronia Mítica indisponível',
          message: 'Sem Sussurros ou Vontade suficientes (Exige 1 Sussurro ou 2 Vontade).',
        });
        return;
      }
      setInvocarPoder(true);
    } catch {
      setInvocarPoder(true);
    }
  }, [agentData, addLiveToast]);

  const adicionarDadoLivre = useCallback((novoDado: Omit<DadoLivreConfig, 'qtd'>) => {
    setLivreDados(prev => {
      const existente = prev.find(d => d.tipo === novoDado.tipo && d.categoria === novoDado.categoria);
      if (!existente) {
        return [...prev, { ...novoDado, qtd: 1 }];
      }
      return prev.map(d =>
        d.tipo === novoDado.tipo && d.categoria === novoDado.categoria ? { ...d, qtd: d.qtd + 1 } : d
      );
    });
  }, []);

  const alterarQtdDadoLivre = useCallback((tipo: string, categoria: DadoLivreConfig['categoria'], delta: number) => {
    setLivreDados(prev =>
      prev
        .map(d => (d.tipo === tipo && d.categoria === categoria ? { ...d, qtd: d.qtd + delta } : d))
        .filter(d => d.qtd > 0)
    );
  }, []);

  const removerDadoLivre = useCallback((tipo: string, categoria: DadoLivreConfig['categoria']) => {
    setLivreDados(prev => prev.filter(d => !(d.tipo === tipo && d.categoria === categoria)));
  }, []);

  const paying = useRef(false);
  const handleRolarDados = useCallback(async () => {
    if (paying.current) return;
    if (modo === 'livre') {
      dispatchWeaver({ type: 'RESET' });

      const results = livreDados.flatMap<ResultadoLivre>(dado => {
        const qtd = Math.max(0, dado.qtd || 0);

        if (qtd === 0) return [];

        if (dado.categoria === 'narrativo') {
          return rolarDados(dado.tipo as TipoDado, qtd).map(rolado => ({
            id: rolado.id,
            tipo: rolado.tipo,
            categoria: 'narrativo',
            valorNumerico: rolado.valorNumerico,
            simbolos: rolado.simbolos.filter(simbolo => simbolo === 'S' || simbolo === 'C' || simbolo === 'A') as Array<'S' | 'C' | 'A'>,
          }));
        }

        const faces = parseInt(dado.tipo.replace('d', ''), 10);
        if (!faces) return [];

        return Array.from({ length: qtd }, (_, index) => ({
          id: `normal-${dado.tipo}-${Date.now()}-${index}`,
          tipo: dado.tipo,
          categoria: 'normal',
          valorNumerico: Math.floor(Math.random() * faces) + 1,
          simbolos: [],
        }));
      });

      if (results.length === 0) {
        setErrorMessage('Adicione pelo menos um dado para a rolagem livre!');
        return;
      }


      setLivreResultados(results);
      const { resultadosNarrativos, resumoNarrativoLivre } = calcularResumoNarrativoLivre(results);
      const resumoNumericoLivre = calcularResumoNumericoLivre(results, livreResolucaoNumerica, livreBonusNumerico);

      if (resultadosNarrativos.length > 0) {
        const dadosNarrativos: DadoRolado[] = resultadosNarrativos.map((resultado, idx) => ({
          id: `livre-narrativo-${idx}-${resultado.id}`,
          valorNumerico: resultado.valorNumerico,
          simbolos: resultado.simbolos,
          tipo: resultado.tipo as TipoDado,
          selecionado: true,
          custoCorrupcao: false,
          selecaoTipo: 'gratis',
        }));

        setDados(dadosNarrativos);

        if (resumoNarrativoLivre.atuacao > 0) {
          setFase('tecelao');
          return;
        }

        const resultadoLivreNarrativo = {
          sucessos: Math.max(0, resumoNarrativoLivre.sucessos + livreBonusNarrativo),
          corrupcao: resumoNarrativoLivre.corrupcao + sefirahAutoModifiers.extraCorrupcao,
          atuacao: resumoNarrativoLivre.atuacao,
          dadosSelecionados: [] as DadoRolado[],
          sucessosExtra: 0,
          corrupcaoMitigada: 0,
          atuacaoGasta: 0,
          narrativeAdvantages: [],
        };

        setFase('finalizado');
        return;
      }

      setDados([]);

      const resultadoLivre = {
        sucessos: resumoNumericoLivre.final,
        corrupcao: 0,
        atuacao: 0,
        dadosSelecionados: [] as DadoRolado[],
      };

      setFase('finalizado');
      return;
    }

    const atributoExtra = atributoSelecionado2?.quantidade || 0;
    const quantidadeAtributo =
      (atributoSelecionado?.quantidade || 0) +
      atributoExtra +
      bonusAtrib +
      selectedRollAttributeBonus +
      (modo === 'controle' ? 0 : sefirahAutoModifiers.autoBonusAtrib);
    const quantidadePericia =
      (periciaSelecionada?.quantidade || 0) +
      (modo === 'controle' ? 0 : bonusPericia + selectedRollSkillBonus + sefirahAutoModifiers.autoBonusPericia);

    if (quantidadePericia === 0 && quantidadeAtributo === 0 && arcaneDiceCount === 0) {
      setErrorMessage('Configure pelo menos um pool de dados (atributo ou perícia)!');
      return;
    }

    // Sincronia Mítica exige pelo menos 1 dado de Atributo para converter em d12.
    if (invocarPoder && modo !== 'controle' && quantidadeAtributo <= 0) {
      setErrorMessage('Sincronia Mítica exige pelo menos 1 dado de Atributo para converter em d12.');
      (addLiveToast ?? (() => {}))({
        type: 'warning',
        title: 'Sincronia Mítica sem efeito',
        message: 'Selecione um Atributo (ou bônus de Atributo) antes de usar Sincronia Mítica.',
      });
      return;
    }

    const forceArcane = (combatAttack && invocarPoder && modo === "padrao") || forceArcaneOnly || lutarSangrando || rollContext?.type === 'lutar_sangrando';
    const todosDados = rollBeyondersPool(quantidadeAtributo, quantidadePericia, modificadorDados,
      invocarPoder && modo !== 'controle', forceArcane, arcaneDiceCount);

    if (todosDados.length === 0) {
      setErrorMessage('Nenhum dado para rolar!');
      return;
    }


    let costOfWhisper = 0;
    let costOfWill = 0;

    if (invocarPoder && modo !== 'controle' && payForSync) {
      paying.current = true;
      try {
        const paid = await payForSync();
        costOfWhisper = paid.whispers;
        costOfWill = paid.willpower;
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Falha ao usar Sincronia Mítica.');
        return;
      } finally {
        paying.current = false;
      }
    } else if (invocarPoder && modo !== 'controle') {
      let consumed = false;
      const char = agentData?.character;
      const whisperAvailable = Math.max(0, Number(char?.whisperPoints ?? 0));

      if (whisperAvailable >= 1) {
        // Tenta rodar o callback do pai primeiro
        const fatherConsumed = onConsumeWhisperPoint ? onConsumeWhisperPoint() : true;
        if (fatherConsumed) {
          consumed = true;
          costOfWhisper = 1;
        }
      }

      if (!consumed && char) {
        // Se falhou ou não tem Sussurros, tenta consumir 2 pontos de Vontade
        const humanity = Number(char.humanity ?? 0);
        const anchors = char.anchors || [];
        const activeAnchorsCount = anchors.filter((a: any) => a.conviction || a.symbol).length;
        const maxWill = humanity + activeAnchorsCount;
        const willPointsSpent = Number(char.willPoints ?? 0);
        const currentWill = Math.max(0, maxWill - willPointsSpent);

        if (currentWill >= 2) {
          consumed = true;
          costOfWill = 2;
          (addLiveToast ?? (() => {}))({
            type: 'info',
            title: 'Sincronia Mítica ativada',
            message: 'Sem Sussurros disponíveis. Consumiu 2 pontos de Vontade.',
          });
        }
      }

      if (!consumed && !char && allowStandalone) {
        // Fallback para rolagens sem ficha vinculada
        consumed = true;
      }

      if (!consumed) {
        setInvocarPoder(false);
        setErrorMessage('Sem recursos suficientes (1 Sussurro ou 2 Vontade) para Sincronia Mítica.');
        (addLiveToast ?? (() => {}))({
          type: 'warning',
          title: 'Sincronia Mítica indisponível',
          message: 'Sem Sussurros ou Vontade suficientes.',
        });
        return;
      }
    }

    setWhisperCost(costOfWhisper);
    setWillCost(costOfWill);

    setDados(todosDados);
    setFase('escolha');
  }, [
    modo, livreDados, livreResolucaoNumerica, livreBonusNumerico, livreBonusNarrativo, modificadorDados,
    atributoSelecionado, atributoSelecionado2, bonusAtrib, periciaSelecionada, bonusPericia,
    invocarPoder, dadosGratuitos, onRollComplete, onResult, calcularResumoNarrativoLivre,
    payForSync, onConsumeWhisperPoint, allowStandalone, addLiveToast, sefirahAutoModifiers, selectedRollAttributeBonus, selectedRollSkillBonus,
    arcaneDiceCount, combatAttack, forceArcaneOnly, rollContext, lutarSangrando,
  ]);

  handleRolarDadosRef.current = handleRolarDados;

  const resumo = useMemo(() => {
    const base = calcularResultado(dados);
    // Mescla dados de dano calculados em finalizarAcao para que ResultsPhase possa exibir
    if (damageResult) {
      return {
        ...base,
        damageTotal: damageResult.total,
        damageDiceRolls: damageResult.rolls,
        finalDamageFormula: damageResult.formula,
      };
    }
    return base;
  }, [dados, damageResult]);

  const handleRolarIniciativa = useCallback(() => {
    const sorted = [...iniciativaCombatentes]
      .filter(c => c.nome.trim() || c.raciocinio > 0 || c.percepcao > 0)
      .map(c => {
        const dadosRolados = c.raciocinio > 0 ? rolarDados('d6', c.raciocinio) : [];
        const sucessos = dadosRolados.reduce((acc, d) => acc + (d.simbolos as string[]).filter(s => s === 'S').length, 0);
        const corrupcao = dadosRolados.reduce((acc, d) => acc + (d.simbolos as string[]).filter(s => s === 'C').length, 0);
        return { ...c, dadosRolados, iniciativaTotal: sucessos, iniciativaRoll: sucessos, corrupcao };
      })
      .sort((a, b) => {
        if (b.iniciativaTotal !== a.iniciativaTotal) return b.iniciativaTotal - a.iniciativaTotal;
        return b.percepcao - a.percepcao;
      });
    setIniciativaOrdem(sorted);
  }, [iniciativaCombatentes]);

  const confirmingRef = useRef(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmationError, setConfirmationError] = useState('');

  const confirmResult = useCallback(async (result: NarrativeRollResult) => {
    if (confirmingRef.current) return;
    confirmingRef.current = true;
    setConfirming(true);
    setConfirmationError('');
    try {
      await onResult?.(result);
      onRollComplete?.(result.sucessos, result.corrupcao, result.atuacao);
      onClose?.();
    } catch {
      setConfirmationError('Não foi possível registrar a rolagem. Confirme novamente para tentar de novo.');
    } finally {
      confirmingRef.current = false;
      setConfirming(false);
    }
  }, [onClose, onResult, onRollComplete]);

  const handleConfirmarIniciativa = useCallback(() => {
    if (!iniciativaOrdem?.length) return;
    void confirmResult({
      mode: 'iniciativa',
      iniciativa: iniciativaOrdem,
      dadosRolados: iniciativaOrdem.flatMap(c => c.dadosRolados),
      sucessos: 0,
      corrupcao: 0,
      atuacao: 0,
      dadosSelecionados: [],
    });
  }, [confirmResult, iniciativaOrdem]);

  const handleSelecionarDado = useCallback((dadoId: string) => {
    const resultado = selecionarDado(dados, dadoId, limiteDadosGratuitos);

    if (resultado.erro) {
      setErrorMessage(resultado.erro);
      setDados(prev => prev.map(d => (d.id === dadoId ? ({ ...d, erro: true } as any) : d)));
      setTimeout(() => {
        setDados(prev => prev.map(d => ({ ...d, erro: false })));
      }, 300);
    } else {
      if (resultado.novoDados) setDados(resultado.novoDados);
      setErrorMessage('');

      if (resultado.dadoCorrupcaoPareado) {
        setTimeout(() => {
          setDados(prev =>
            prev.map(d => (d.id === resultado.dadoCorrupcaoPareado ? ({ ...d, pulsing: true } as any) : d))
          );
          setTimeout(() => {
            setDados(prev => prev.map(d => ({ ...d, pulsing: false })));
          }, 1000);
        }, 100);
      }
    }
  }, [dados, limiteDadosGratuitos]);

  const finalizarAcao = useCallback(() => {
    if (modo === 'livre' && livreResultados.length > 0) {
      const { resultadosNarrativos, resumoNarrativoLivre } = calcularResumoNarrativoLivre(livreResultados);

      if (resultadosNarrativos.length > 0) {
        const resultadoLivreNarrativo = {
          sucessos: Math.max(0, resumoNarrativoLivre.sucessos + livreBonusNarrativo + sucessosAdicionados),
          corrupcao: Math.max(0, resumoNarrativoLivre.corrupcao + sefirahAutoModifiers.extraCorrupcao - corrupcaoMitigada),
          atuacao: resumoNarrativoLivre.atuacao,
          dadosSelecionados: [] as DadoRolado[],
          sucessosExtra: sucessosAdicionados,
          corrupcaoMitigada,
          atuacaoGasta: corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length,
          narrativeAdvantages: vantagensNarrativas,
        };

        setFase('finalizado');
        return;
      }
    }

    const resumoLocal = calcularResultado(dados);

    const totalRolledCorruption = dados.reduce(
      (sum, d) => sum + d.simbolos.filter(s => s === 'C').length,
      0
    );

    const resultado = {
      ...resumoLocal,
      totalRolledCorruption,
      lutarSangrando,
      sucessos: resumoLocal.sucessos + sucessosAdicionados,
      corrupcao: Math.max(0, resumoLocal.corrupcao + sefirahAutoModifiers.extraCorrupcao - corrupcaoMitigada),
      sucessosExtra: sucessosAdicionados,
      corrupcaoMitigada,
      atuacaoGasta: corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length,
      narrativeAdvantages: vantagensNarrativas,
      usedPower: invocarPoder,
      powerCost: invocarPoder ? 1 : 0,
      whisperCost: whisperCost,
      willCost: willCost,
    };

    // Lógica de Dano Automático (FPS)
    if (damageFormula && resultado.sucessos > 0) {
      const extraSuccesses = Math.max(0, resultado.sucessos - 1);
      // Remove qualquer texto de "sucessos" escrito manualmente pelo jogador para limpar a fórmula base
      const formulaLimpa = damageFormula.replace(/(?:\+|\-)?\s*sucessos?/gi, '');
      const finalFormula = getFormulaStep(formulaLimpa, extraSuccesses);

      const { total, rolls } = rollFormula(finalFormula);

      // O sistema automaticamente adiciona os sucessos ao total de dano!
      const totalComSucessos = total + resultado.sucessos + damageFlatBonus;

      resultado.damageTotal = totalComSucessos;
      resultado.damageDiceRolls = rolls;
      resultado.finalDamageFormula = finalFormula !== formulaLimpa ? finalFormula : formulaLimpa;
      // Persiste dano no estado para o ResultsPhase acessar via resumo
      // E enviamos a fórmula estendida textualmente para melhor visualização no card de finalização
      setDamageResult({
        total: totalComSucessos,
        rolls,
        formula: `${resultado.finalDamageFormula} + Sucessos`
      });
    }

    setFase('finalizado');
  }, [
    modo,
    livreResultados,
    livreBonusNarrativo,
    sucessosAdicionados,
    corrupcaoMitigada,
    vantagensNarrativas,
    calcularResumoNarrativoLivre,
    dados,
    resumo,
    invocarPoder,
    sefirahAutoModifiers,
    onRollComplete,
    onResult,
    lutarSangrando,
    whisperCost,
    willCost,
  ]);

  const handleResetar = useCallback(() => {
    setAtributoSelecionado(null);
    setAtributoSelecionado2(null);
    setPericiaSelecionada(null);
    setInvocarPoder(false);
    setBonusAtrib(0);
    setBonusPericia(0);
    setVantagemDados(0);
    setArcaneDiceCount(initialArcaneDice || 0);
    setLivreDados([]);
    setLivreResultados([]);
    setLivreResolucaoNumerica('soma');
    setLivreBonusNumerico(0);
    setLivreBonusNarrativo(0);
    setIniciativaOrdem(null);
    setDados([]);
    setFase('setup');
    setErrorMessage('');
    setConfirmationError('');
    setDamageResult(null);
    setWhisperCost(0);
    setWillCost(0);
    setModificadorDados(0);
    dispatchWeaver({ type: 'RESET' });
  }, [initialArcaneDice]);

  const handleMudarModo = useCallback((novoModo: ModoNarrativeRoller) => {
    setModo(novoModo);

    if (novoModo === 'padrao') {
      setLivreResultados([]);
      return;
    }

    if (novoModo === 'controle') {
      setPericiaSelecionada(null);
      setInvocarPoder(false);
      setLivreResultados([]);
      return;
    }

    if (novoModo === 'livre') {
      setLivreResultados([]);
      return;
    }

    if (novoModo === 'iniciativa') {
      setIniciativaOrdem(null);
    }
  }, []);

  const atuacaoRestante = useMemo(
    () => resumo.atuacao - (corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length),
    [resumo.atuacao, corrupcaoMitigada, sucessosAdicionados, vantagensNarrativas]
  );

  const handleMitigarRapido = useCallback(() => {
    if (invocarPoder) {
      setErrorMessage('Sincronia Mítica: Atuação não tem efeito e a Corrupção não pode ser mitigada!');
      return;
    }
    dispatchWeaver({ type: 'MITIGATE_CORRUPTION', atuacaoTotal: resumo.atuacao, corrupcaoTotal: resumo.corrupcao });
  }, [resumo, invocarPoder]);

  const handleAdicionarSucessoRapido = useCallback(() => {
    if (invocarPoder) {
      setErrorMessage('Sincronia Mítica: Atuação não tem efeito!');
      return;
    }
    dispatchWeaver({ type: 'ADD_SUCCESS', atuacaoTotal: resumo.atuacao });
  }, [resumo, invocarPoder]);

  const handleAdicionarVantagemRapida = useCallback(() => {
    if (invocarPoder) {
      setErrorMessage('Sincronia Mítica: Atuação não tem efeito!');
      return;
    }
    dispatchWeaver({ type: 'ADD_ADVANTAGE', advantage: novaVantagem, atuacaoTotal: resumo.atuacao });
  }, [novaVantagem, resumo, invocarPoder]);

  const handleAdicionarSucessoTecelao = useCallback(() => {
    if (invocarPoder) {
      setErrorMessage('Sincronia Mítica: Atuação não tem efeito!');
      return;
    }
    dispatchWeaver({ type: 'ADD_SUCCESS', atuacaoTotal: resumo.atuacao });
  }, [resumo, invocarPoder]);

  const handleMitigarTecelao = useCallback(() => {
    if (invocarPoder) {
      setErrorMessage('Sincronia Mítica: Atuação não tem efeito e a Corrupção não pode ser mitigada!');
      return;
    }
    dispatchWeaver({ type: 'MITIGATE_CORRUPTION', atuacaoTotal: resumo.atuacao, corrupcaoTotal: resumo.corrupcao });
  }, [resumo, invocarPoder]);

  const handleAdicionarVantagemTecelao = useCallback(() => {
    if (invocarPoder) {
      setErrorMessage('Sincronia Mítica: Atuação não tem efeito!');
      return;
    }
    dispatchWeaver({ type: 'ADD_ADVANTAGE', advantage: novaVantagem, atuacaoTotal: resumo.atuacao });
  }, [novaVantagem, resumo, invocarPoder]);

  const handleRemoverVantagem = useCallback((index: number) => {
    dispatchWeaver({ type: 'REMOVE_ADVANTAGE', index });
  }, []);

  const dadosSelecionados = useMemo(() => dados.filter(d => d.selecionado).length, [dados]);
  const dadosGratuitosRestantes = useMemo(
    () => Math.max(0, limiteDadosGratuitos - dadosSelecionados),
    [limiteDadosGratuitos, dadosSelecionados]
  );

  const formulaLivre = useMemo(
    () => livreDados.map(d => (d.categoria === 'narrativo' ? `${d.qtd}${d.tipo} narrativo` : `${d.qtd}${d.tipo}`)).join(' + '),
    [livreDados]
  );
  const livreResultadosNarrativos = useMemo(
    () => livreResultados.filter(resultado => resultado.categoria === 'narrativo'),
    [livreResultados]
  );
  const livreResumoNumerico = useMemo(
    () => calcularResumoNumericoLivre(livreResultados, livreResolucaoNumerica, livreBonusNumerico),
    [livreResultados, livreResolucaoNumerica, livreBonusNumerico]
  );
  const livreResumoNarrativo = useMemo(
    () => calcularResumoNarrativoLivre(livreResultados).resumoNarrativoLivre,
    [livreResultados, calcularResumoNarrativoLivre]
  );

  const descricaoResolucaoLivre = useMemo(
    () =>
      livreResolucaoNumerica === 'maior'
        ? 'Maior resultado'
        : livreResolucaoNumerica === 'menor'
          ? 'Menor resultado'
          : livreResolucaoNumerica === 'doisMaiores'
            ? 'Soma dos 2 maiores'
            : livreResolucaoNumerica === 'somaDescartaMenor'
              ? 'Soma descartando o menor'
              : 'Soma dos dados',
    [livreResolucaoNumerica]
  );

  const livreSucessosNarrativosFinais = useMemo(
    () => Math.max(0, livreResumoNarrativo.sucessos + livreBonusNarrativo + sucessosAdicionados),
    [livreResumoNarrativo.sucessos, livreBonusNarrativo, sucessosAdicionados]
  );

  const handleConfirmarRolagem = useCallback(() => {
    const allDice = modo === 'livre' ? livreResultados : dados;
    const totalRolledCorruption = allDice.reduce((acc, d) => {
      return acc + (d.simbolos || []).filter(s => s === 'C').length;
    }, 0);

    if (modo === 'livre' && livreResultados.length > 0) {
      const { resultadosNarrativos, resumoNarrativoLivre } = calcularResumoNarrativoLivre(livreResultados);

      const numeric = calcularResumoNumericoLivre(livreResultados, livreResolucaoNumerica, livreBonusNumerico);
      if (resultadosNarrativos.length > 0) {
        const resultadoLivreNarrativo = {
          dadosRolados: livreResultados,
          totalNumerico: numeric.possuiDados ? numeric.final : undefined,
          sucessos: Math.max(0, resumoNarrativoLivre.sucessos + livreBonusNarrativo + sucessosAdicionados),
          corrupcao: Math.max(0, resumoNarrativoLivre.corrupcao + sefirahAutoModifiers.extraCorrupcao - corrupcaoMitigada),
          atuacao: resumoNarrativoLivre.atuacao,
          dadosSelecionados: [] as DadoRolado[],
          sucessosExtra: sucessosAdicionados,
          corrupcaoMitigada,
          atuacaoGasta: corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length,
          narrativeAdvantages: vantagensNarrativas,
          lutarSangrando,
          totalRolledCorruption,
        };

        void confirmResult({ ...resultadoLivreNarrativo, mode: modo });
      } else {
        const resultadoLivre = {
          dadosRolados: livreResultados,
          sucessos: numeric.final,
          totalNumerico: numeric.final,
          corrupcao: 0,
          atuacao: 0,
          dadosSelecionados: [] as DadoRolado[],
          lutarSangrando,
          totalRolledCorruption,
        };
        void confirmResult({ ...resultadoLivre, mode: modo });
      }
    } else {
      const resumoLocal = calcularResultado(dados);
      const resultado = {
        ...resumoLocal,
        dadosRolados: dados,
        sucessos: resumoLocal.sucessos + sucessosAdicionados,
        corrupcao: Math.max(0, resumoLocal.corrupcao + sefirahAutoModifiers.extraCorrupcao - corrupcaoMitigada),
        sucessosExtra: sucessosAdicionados,
        corrupcaoMitigada,
        atuacaoGasta: corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length,
        narrativeAdvantages: vantagensNarrativas,
        usedPower: invocarPoder,
        powerCost: invocarPoder ? 1 : 0,
        whisperCost: whisperCost,
        willCost: willCost,
        lutarSangrando,
        totalRolledCorruption,
      };

      if (damageResult) {
        (resultado as any).damageTotal = damageResult.total;
        (resultado as any).damageDiceRolls = damageResult.rolls;
        (resultado as any).finalDamageFormula = damageResult.formula;
      }

      void confirmResult({ ...resultado, mode: modo });
    }
  }, [
    modo, livreResultados, livreResolucaoNumerica, livreBonusNumerico, livreBonusNarrativo,
    sucessosAdicionados, corrupcaoMitigada, vantagensNarrativas,
    calcularResumoNarrativoLivre, dados, invocarPoder, sefirahAutoModifiers, damageResult,
    confirmResult, lutarSangrando, whisperCost, willCost
  ]);

  return {
    blocked,
    confirming,
    confirmationError,
    modo,
    fase,
    errorMessage: errorMessage || weaverError,
    dados,
    resumo,
    atuacaoRestante,
    dadosGratuitos,
    vantagemDados,
    limiteDadosGratuitos,
    nomeMaestria,
    atributoSelecionado,
    atributoSelecionado2,
    periciaSelecionada,
    invocarPoder,
    bonusAtrib,
    bonusPericia,
    rollBuffOptions,
    selectedRollBuffIds,
    setSelectedRollBuffIds,
    selectedRollAttributeBonus,
    selectedRollSkillBonus,
    sefirahAutoModifiers,
    livreDados,
    livreResultados,
    livreResolucaoNumerica,
    livreBonusNumerico,
    livreBonusNarrativo,
    modificadorDados,
    setModificadorDados,
    iniciativaCombatentes,
    iniciativaOrdem,
    sucessosAdicionados,
    corrupcaoMitigada,
    vantagensNarrativas,
    novaVantagem,
    dadosSelecionados,
    dadosGratuitosRestantes,
    formulaLivre,
    livreResultadosNarrativos,
    livreResumoNumerico,
    livreResumoNarrativo,
    descricaoResolucaoLivre,
    livreSucessosNarrativosFinais,
    setFase,
    setAtributoSelecionado,
    setAtributoSelecionado2,
    setPericiaSelecionada,
    setBonusAtrib,
    setBonusPericia,
    setVantagemDados,
    setLivreResolucaoNumerica,
    setLivreBonusNumerico,
    setLivreBonusNarrativo,
    setIniciativaCombatentes,
    setNovaVantagem: useCallback((v: string) => dispatchWeaver({ type: 'SET_NOVA_VANTAGEM', value: v }), []),
    trySetInvocarPoder,
    adicionarDadoLivre,
    alterarQtdDadoLivre,
    removerDadoLivre,
    handleRolarDados,
    handleRolarIniciativa,
    handleConfirmarIniciativa,
    handleSelecionarDado,
    finalizarAcao,
    handleResetar,
    handleMudarModo,
    handleMitigarRapido,
    handleAdicionarSucessoRapido,
    handleAdicionarVantagemRapida,
    handleAdicionarSucessoTecelao,
    handleMitigarTecelao,
    handleAdicionarVantagemTecelao,
    handleRemoverVantagem,
    handleConfirmarRolagem,
    lutarSangrando,
    setLutarSangrando,
  };
};
