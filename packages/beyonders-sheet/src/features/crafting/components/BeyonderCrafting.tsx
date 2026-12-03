import React, { useState } from 'react'
import SpiritualForge from './SpiritualForge'
import '../styles/beyonder-crafting.css'
import HardcoreAssembly from './HardcoreAssembly'
import PolishingStage from './PolishingStage'
import HardcorePurification from './HardcorePurification'
import type { Material } from '../../../../types'
import { getDifficultyModifier } from '../../../../utils/crafting'

type Stage = 'intro'|'purification'|'tuning'|'fusion'|'assembly'|'polish'|'result'

export default function BeyonderCrafting({ materiais = [], recipeName='Artefato Beyonder', difficulty = 1, masteryLevel = 0, diagramQuality = 100, innovation = false, onCancel, onComplete = () => {} }: { materiais?: Material[]; recipeName?: string; difficulty?: number; masteryLevel?: number; diagramQuality?: number; innovation?: boolean; onCancel: () => void; onComplete?: (res: any) => void }) {
  const [stage, setStage] = useState<Stage>('intro')
  const [purityScore, setPurityScore] = useState(100)
  const [structureScore, setStructureScore] = useState(0)
  const [fusionScore, setFusionScore] = useState(0)
  const [assemblyScore, setAssemblyScore] = useState(0)
  const [polishScore, setPolishScore] = useState(0)

  return (
    <div className="craft-modal-overlay">
      <div className="craft-station-container">
        <button className="lotm-btn" onClick={onCancel}>Cancelar projeto</button>
        <div className="craft-header">
          <div className={`step-dot ${stage === 'purification' ? 'active' : ''}`}>1. Purificar</div>
          <div className="line" />
          <div className={`step-dot ${stage === 'tuning' ? 'active' : ''}`}>2. Sintonizar</div>
          <div className="line" />
          <div className={`step-dot ${stage === 'fusion' ? 'active' : ''}`}>3. Fundir</div>
          <div className="line" />
          <div className={`step-dot ${stage === 'assembly' ? 'active' : ''}`}>4. Montar</div>
          <div className="line" />
          <div className={`step-dot ${stage === 'polish' ? 'active' : ''}`}>5. Polir</div>
        </div>

        {stage === 'intro' && (
          <div className="stage-card intro">
            <h2>Criar: {recipeName}</h2>
            <p className="flavor-text">"A característica remanescente se contorce na bancada. Ela não quer ser uma ferramenta."</p>
            <button className="lotm-btn start" onClick={() => setStage('purification')}>INICIAR PROCESSO</button>
          </div>
        )}

        {stage === 'purification' && (
          <HardcorePurification difficulty={difficulty} masteryLevel={masteryLevel} onFinish={(score:number) => { setPurityScore(score); setStage('tuning') }} />
        )}

        {stage === 'tuning' && (
          <RuneTuningMinigame difficulty={difficulty} masteryLevel={masteryLevel} onFinish={(score:number) => { setStructureScore(score); setStage('fusion') }} />
        )}

        {stage === 'fusion' && (
          <div>
            <FusionMinigame materiais={materiais} difficulty={difficulty} bonus={structureScore>80} masteryLevel={masteryLevel} diagramQuality={diagramQuality} innovation={innovation} onFinish={(score:number) => { setFusionScore(score); setStage('assembly') }} />
          </div>
        )}

        {stage === 'assembly' && (
          <HardcoreAssembly difficulty={difficulty} onFinish={(res:any) => { const score = typeof res === 'number' ? res : (res?.stability || 0); setAssemblyScore(Math.max(0, Math.min(100, Math.round(score)))); setStage('polish') }} />
        )}

        {stage === 'polish' && (
          <PolishingStage onFinish={(score:number) => { setPolishScore(score); setStage('result') }} />
        )}

        {stage === 'result' && (
          <div className="stage-card result">
            <h2>Artefato Completo</h2>
            <div className="final-stats">
              <div className="stat-row">Pureza da Alma: <span>{purityScore}%</span></div>
              <div className="stat-row">Estrutura Rúnica: <span>{structureScore}%</span></div>
              <div className="stat-row">Estabilidade da Fusão: <span>{fusionScore}%</span></div>
              <div className="stat-row">Alinhamento da Montagem: <span>{assemblyScore}%</span></div>
              <div className="stat-row">Polimento: <span>{polishScore}%</span></div>
            </div>
            <div className="item-outcome">
              {(() => {
                const avg = Math.round((purityScore + structureScore + fusionScore + assemblyScore + polishScore) / 5)
                if (avg > 90) return <span className="legendary">RANK: 🌟 OBRA-PRIMA</span>
                if (avg > 60) return <span className="common">RANK: SUCESSO</span>
                return <span className="cursed">RANK: ☠️ AMALDIÇOADO</span>
              })()}
            </div>
            <div style={{ display:'flex', gap:8, justifyContent:'center', marginTop:12 }}>
              <button className="lotm-btn" onClick={() => {
                const avg = Math.round((purityScore + structureScore + fusionScore + assemblyScore + polishScore) / 5)
                const result = { avg, purityScore, structureScore, fusionScore, assemblyScore, polishScore };
                onComplete(result)
              }}>Finalizar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}



// ------------------- Rune tuning minigame --------------------
function RuneTuningMinigame({ difficulty=1, masteryLevel=0, onFinish }: { difficulty?: number; masteryLevel?: number; onFinish: (score:number)=>void }){
  // initialize dials and randomized targets so the correct frequency isn't always centered
  const randVal = () => Math.floor(10 + Math.random() * 80) // range ~10-90
  const randTarget = () => Math.floor(25 + Math.random() * 50) // range ~25-75
  const [dials, setDials] = useState<number[]>(() => [randVal(), randVal(), randVal()])
  const [targets, setTargets] = useState<number[]>(() => [randTarget(), randTarget(), randTarget()])
  const handleSliderChange = (index:number, val:number) => {
    let nextVal = val
    // If blueprint mastery gives magnetism, snap/pull toward target when close
    if ((masteryLevel||0) >= 3) {
      const t = targets[index] || 50
      const diff = Math.abs(t - val)
      if (diff <= 8) {
        // snap to target for ease
        nextVal = t
      } else if (diff <= 18) {
        // gentle pull: move 60% of the way towards target
        nextVal = Math.round(val + (t - val) * 0.6)
      }
    }
    const next = [...dials]; next[index]=nextVal; setDials(next)
  }
  const randomize = () => { setDials([randVal(), randVal(), randVal()]); setTargets([randTarget(), randTarget(), randTarget()]); }
  const tryLock = () => {
    const totalError = dials.reduce((acc,val,i)=>acc+Math.abs((targets[i]||50)-val),0)
    const score = Math.max(0, 100 - (totalError * 1.25))
    onFinish(Math.round(score))
  }
  return (
    <div className="minigame-container tuning-bg">
      <h3>Sintonize as Frequências Espirituais</h3>
      <div className="dials-area">
        { [0,1,2].map(i=> (
          <div key={i} className="rune-slider-row" style={{ position: 'relative' }}>
            <span className="rune-icon">ᚨ</span>
            <input type="range" min={0} max={100} value={dials[i]} onChange={e=>handleSliderChange(i, Number(e.target.value))} className={`rune-slider ${Math.abs((targets[i]||50)-dials[i])<6 ? 'aligned' : ''}`} />
            <div className="center-marker" style={{ left: `${targets[i]}%` }} />
          </div>
        ))}
      </div>
      <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
        <button className="lotm-btn" onClick={randomize} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.06)' }}>RANDOMIZAR</button>
        <button className="lotm-btn pulse" onClick={tryLock}>ESTABILIZAR AGORA</button>
      </div>
    </div>
  )
}

// ------------------- Fusion minigame wrapper (uses SpiritualForge) --------------------
function FusionMinigame({ materiais, difficulty=1, bonus=false, masteryLevel=0, diagramQuality=100, innovation=false, onFinish }: { materiais?: Material[]; difficulty?: number; bonus?: boolean; masteryLevel?: number; diagramQuality?: number; innovation?: boolean; onFinish: (score:number)=>void }){
  // We'll render SpiritualForge and map its finish payload into a 0-100 score
  const handleFinish = (res?: any) => {
    let score = 0
    if (!res) score = 0
    else if (typeof res.quality === 'number') score = Math.max(0, Math.min(100, res.quality * 10))
    else if (typeof res.integrity === 'number') score = Math.max(0, Math.min(100, Math.round(res.integrity)))
    if (bonus) score = Math.min(100, Math.round(score * 1.08))
    onFinish(score)
  }

  const mods = getDifficultyModifier(masteryLevel);
  let zoneSize = Math.round(20 * mods.zoneSizeMult)
  let speed = mods.speedMult * 1.5
  let hasWhispers = masteryLevel < 4

  // Apply diagramQuality modifiers: better diagrams increase zone and reduce speed difficulty
  try {
    const dq = Math.max(20, Math.min(100, (diagramQuality || 100)))
    // if diagram poor, shrink zone and increase speed difficulty
    const qualityFactor = (dq / 100)
    zoneSize = Math.max(10, Math.round(zoneSize * (0.6 + qualityFactor * 0.8)))
    speed = Math.max(0.8, speed * (1.1 - (qualityFactor - 0.5) * 0.6))
    if (dq < 50) {
      // more chaos for bad diagrams
      hasWhispers = true
    }
  } catch(e) {}

  // Aggregate material-driven modifiers: materials can specify `forgeDifficulty` and `instabilityPct`.
  // We'll combine them to influence zoneSize, speed and an instability factor passed to SpiritualForge.
  try {
    let matZoneMult = 1
    let matSpeedMult = 1
    let instabilitySum = 0
    const mats = materiais || []
    mats.forEach(m => {
      const fd = (m as any).forgeDifficulty || 0
      const inst = (m as any).instabilityPct || 0
      // difficulty: softer playtest values — each point reduces zone by ~4.5% and increases speed by ~6%
      const fdZoneMult = Math.max(0.6, 1 - Math.min(0.6, 0.045 * fd))
      const fdSpeedMult = 1 + Math.min(0.9, 0.06 * fd)
      matZoneMult *= fdZoneMult
      matSpeedMult *= fdSpeedMult
      instabilitySum += inst
      // volatile behavior adds a small extra instability
      const beh = (m as any).behavior || ''
      if (typeof beh === 'string' && beh.toLowerCase().includes('volatile')) {
        instabilitySum += 6
      }
    })
    const instabilityAvg = mats.length ? (instabilitySum / mats.length) : 0
    // apply material multipliers (playtest tuned)
    zoneSize = Math.max(8, Math.round(zoneSize * matZoneMult))
    speed = Math.max(0.7, speed * matSpeedMult)
    // pass instability as 0..100 (clamped)
    var materialInstability = Math.max(0, Math.min(100, Math.round(instabilityAvg)))
  } catch(e) { var materialInstability = 0 }

  return (
    <div>
      <h3>Fusão Final</h3>
      <SpiritualForge materiais={materiais||[]} config={{ zoneSize, speed, hasWhispers, innovation: !!innovation, instability: materialInstability }} allowSkip={(masteryLevel||0) >= 5} onFinish={handleFinish} />
    </div>
  )
}
