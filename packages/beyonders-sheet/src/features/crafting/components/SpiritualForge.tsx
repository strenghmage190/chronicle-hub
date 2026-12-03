import React, { useEffect, useRef, useState } from 'react'
import '../styles/spiritual-forge.css'
import { Material } from '../../../../types'

export const SpiritualForge = ({
  materiais,
  onFinish,
  config,
  recipeId,
  playerLevel,
  allowSkip,
  onStart
}: {
  materiais: Material[];
  onFinish: (res?: any) => void;
  config?: { zoneSize?: number; speed?: number; hasWhispers?: boolean; innovation?: boolean; instability?: number };
  recipeId?: string;
  playerLevel?: number;
  allowSkip?: boolean;
  onStart?: () => void;
}) => {
  const [gameState, setGameState] = useState<'prep' | 'forging' | 'sealing' | 'result'>('prep')
  const [progress, setProgress] = useState(0)
  const [stability, setStability] = useState(100)
  const [cursorPos, setCursorPos] = useState(0)
  const zoneSize = (config && config.zoneSize) ? config.zoneSize : 20
  const initialZoneStart = Math.max(0, Math.min(100 - zoneSize, (config && config.zoneSize) ? 50 - zoneSize / 2 : 40))
  const [targetZone, setTargetZone] = useState({ start: initialZoneStart, end: initialZoneStart + zoneSize })
  // direction used by the animation loop (ref to avoid rAF stale-closure issues)
  const directionRef = useRef(1)
  const [qualityScore, setQualityScore] = useState(0)
  const [madness, setMadness] = useState(0)
  const [glitchActive, setGlitchActive] = useState(false)
  const [whisperText, setWhisperText] = useState<string | null>(null)
  const [sealingProgress, setSealingProgress] = useState(0)
  const [negativeEffect, setNegativeEffect] = useState(0)

  const rafRef = useRef<number | null>(null)
  const chaosRef = useRef<number | null>(null)
  const speedRef = useRef((config && config.speed) ? config.speed : 1.5)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const instabilityFactor = ((config && typeof config.instability === 'number') ? Math.max(0, Math.min(100, config.instability)) : 0) / 100

  // Helper: clamp
  const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v))

  // Move target a bit after a hit to keep it alive
  function moveTargetZone() {
    setTargetZone(z => {
      const shift = (Math.random() * 8 - 4)
      const nextStart = clamp(z.start + shift, 0, 100 - (z.end - z.start))
      return { start: nextStart, end: nextStart + (z.end - z.start) }
    })
  }

  // Escape behavior: when cursor nears, the target slides away
  function targetEscapeBehaviour() {
    const center = (targetZone.start + targetZone.end) / 2
    const distance = cursorPos - center
    const absDist = Math.abs(distance)
    const escapeThreshold = 12 + zoneSize * 0.15
    if (absDist < escapeThreshold) {
      const away = distance >= 0 ? 1 : -1
      const amt = (escapeThreshold - absDist) * 0.12 * (1 + Math.random() * 0.6)
      setTargetZone(z => {
        const nextStart = clamp(z.start - amt * away, 0, 100 - (z.end - z.start))
        return { start: nextStart, end: nextStart + (z.end - z.start) }
      })
    }
  }

  // Animation loop: sweep cursor back and forth
  const loop = () => {
    setCursorPos(prev => {
      let next = prev + (speedRef.current * directionRef.current)
      if (next >= 100) { directionRef.current = -1; next = 100 }
      if (next <= 0) { directionRef.current = 1; next = 0 }
      return next
    })
    // allow target to respond to cursor
    targetEscapeBehaviour()
    rafRef.current = requestAnimationFrame(loop)
  }

  // Start forging
  const startForging = () => {
    try { if (typeof onStart === 'function') onStart(); } catch (e) { }
    setGameState('forging')
    setProgress(0)
    setStability(100)
    setCursorPos(0)
    setQualityScore(0)
    setMadness(0)
    setSealingProgress(0)
    setNegativeEffect(0)
    // make the cursor move faster for increased difficulty
    speedRef.current = ((config && config.speed) ? config.speed : 1.5) * (config?.innovation ? 1.85 : 1.6)
    // start loop
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(loop)
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (chaosRef.current) clearInterval(chaosRef.current)
    }
  }, [])

  // Chaos: whispers and glitch
  useEffect(() => {
    if (gameState !== 'forging' && gameState !== 'sealing') return
    // run chaos at interval
    // compute interval influenced by instability (higher instability -> more frequent chaos)
    const baseInterval = config?.innovation ? 900 + Math.random() * 800 : 1500 + Math.random() * 1200
    const interval = Math.max(220, Math.round(baseInterval * Math.max(0.45, 1 - instabilityFactor * 0.6)))
    chaosRef.current = window.setInterval(() => {
      // glitch chance (higher under innovation and with instability)
      const glitchBase = config?.innovation ? 0.65 : 0.8
      const glitchThreshold = Math.max(0.25, glitchBase - instabilityFactor * 0.45)
      if (Math.random() > glitchThreshold) {
        setGlitchActive(true)
        setTimeout(() => setGlitchActive(false), config?.innovation ? 700 + instabilityFactor * 300 : 350 + instabilityFactor * 300)
      }
      // fake whisper chance (more frequent under innovation and instability)
      if ((config?.hasWhispers ?? true)) {
        const whisperBase = config?.innovation ? 0.7 : 0.75
        const whisperThreshold = Math.max(0.25, whisperBase - instabilityFactor * 0.35)
        if (Math.random() > whisperThreshold) {
          const fake = Math.random() > 0.5
          if (fake) {
            setWhisperText('BATA AGORA! É SEGURO!')
            setTimeout(() => setWhisperText(null), config?.innovation ? 700 - instabilityFactor * 120 : 900 - instabilityFactor * 120)
          } else {
            setWhisperText('Aguarde...')
            setTimeout(() => setWhisperText(null), config?.innovation ? 500 - instabilityFactor * 80 : 700 - instabilityFactor * 80)
          }
        }
      }
      // madness slowly creeps faster under innovation and instability
      setMadness(m => Math.min(100, m + Math.random() * ((config?.innovation ? 1.8 : 1.2) * (1 + instabilityFactor * 1.4))))
    }, interval)
    return () => { if (chaosRef.current) clearInterval(chaosRef.current) }
  }, [gameState, config])

  // End conditions monitor
  useEffect(() => {
    if (gameState === 'forging' && progress >= 100) {
      // pause loop and enter sealing choice
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      setGameState('sealing')
      return
    }
    if (stability <= 0 && (gameState === 'forging' || gameState === 'sealing')) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      setGameState('result')
      setTimeout(() => onFinish({ success: false, quality: qualityScore, sealed: false }), 80)
    }
  }, [progress, stability, gameState, onFinish, qualityScore])

  // Strike handling (player action)
  const handleStrike = () => {
    if (gameState !== 'forging' && gameState !== 'sealing') return
    // compute hit based on visual center of hammer and bar width to account for cursor size
    const rhythmBar = containerRef.current?.querySelector('.rhythm-bar-container') as HTMLElement | null
    const barWidth = rhythmBar ? rhythmBar.clientWidth : 300
    const hammerEl = containerRef.current?.querySelector('.cursor-hammer') as HTMLElement | null
    const hammerPx = hammerEl ? Math.max(6, hammerEl.offsetWidth) : 12
    const hammerHalfPercent = (hammerPx / 2) / Math.max(1, barWidth) * 100
    const hammerCenter = cursorPos
    const isHit = (hammerCenter + hammerHalfPercent) >= targetZone.start && (hammerCenter - hammerHalfPercent) <= targetZone.end
    const perfectMargin = Math.max(3, (targetZone.end - targetZone.start) * (0.25 * (config?.innovation ? 0.7 : 1)))
    const isPerfect = (hammerCenter - hammerHalfPercent) >= (targetZone.start + perfectMargin) && (hammerCenter + hammerHalfPercent) <= (targetZone.end - perfectMargin)

    const el = containerRef.current
    if (isHit) {
      // success
      if (gameState === 'forging') {
        setProgress(p => Math.min(100, p + 15))
      } else {
        setSealingProgress(s => Math.min(100, s + 10))
      }
      setQualityScore(q => q + (isPerfect ? 2 : 1))
      el?.classList.add('hit-anim')
      setTimeout(() => el?.classList.remove('hit-anim'), 220)
      speedRef.current = Math.min(8, speedRef.current * 1.08)
      moveTargetZone()
    } else {
      // miss
      const basePenalty = (config?.innovation ? 12 : 8)
      const madnessPenalty = Math.floor(madness / (config?.innovation ? 15 : 20))
      const instabilityPenalty = Math.round(instabilityFactor * 22)
      setStability(s => Math.max(0, s - basePenalty - madnessPenalty - instabilityPenalty))
      el?.classList.add('shake-anim')
      setTimeout(() => el?.classList.remove('shake-anim'), 260)
    }

    // punishment for following false whisper
    if (whisperText === 'BATA AGORA! É SEGURO!' && !isHit) {
      setStability(s => Math.max(0, s - 40))
      // increment madness and negative effect
      setMadness(m => Math.min(100, m + 10))
      // placeholder sound
    }

    // if sealing, increase negativeEffect on every attempt
    if (gameState === 'sealing') {
      setNegativeEffect(n => {
        const next = clamp(n + (isHit ? 8 : 4) + Math.floor(madness / 25) + Math.round(instabilityFactor * 6))
        if (next >= 100) {
          // catastrophic sealed artifact
          setStability(0)
          setGameState('result')
          setTimeout(() => onFinish({ success: false, quality: qualityScore, sealed: true }), 80)
        }
        return next
      })
      // if sealing prog reaches 100 -> finalize stronger item
      setSealingProgress(s => {
        const next = Math.min(100, s + (isHit ? 12 : 4))
        if (next >= 100) {
          setGameState('result')
          setTimeout(() => onFinish({ success: true, quality: qualityScore + 5, sealed: true, negativeEffect }), 80)
        }
        return next
      })
    }
  }

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); handleStrike() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gameState, cursorPos, targetZone, whisperText, madness, negativeEffect])

  const instaCraft = () => {
    // instant success (lower quality)
    setProgress(100)
    setQualityScore(1)
    setStability(100)
    setGameState('sealing')
  }

  const finalizeSafe = () => {
    // stop and finalize without sealing
    setGameState('result')
    setTimeout(() => onFinish({ success: true, quality: qualityScore, sealed: false, negativeEffect }), 80)
  }

  const continueSealing = () => {
    // resume loop for sealing stage (cursor still moves)
    setGameState('sealing')
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(loop)
  }

  return (
    <div id="forge-container" ref={containerRef} className={`forge-wrapper ${gameState} ${glitchActive ? 'glitch-mode' : ''} ${(instabilityFactor || 0) > 0.45 ? 'high-instability' : ''}`}>
      {whisperText && <div className={`whisper-overlay`}>{whisperText}</div>}

      {gameState === 'prep' && (
        <div className="prep-stage">
          <h3>Ingredientes na Bancada</h3>
          <div className="materials-grid">
            {materiais.map(m => <div key={m.id} className="mat-item">{m.name}</div>)}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
            <button className="lotm-btn start-btn" onClick={startForging}>INICIAR RITUAL DE FUSÃO</button>
            {allowSkip && <button className="lotm-btn" onClick={instaCraft}>FABRICAÇÃO RÁPIDA</button>}
          </div>
        </div>
      )}

      {(gameState === 'forging' || gameState === 'sealing') && (
        <div className="forge-stage" onClick={handleStrike} role="button" tabIndex={0} aria-label="Forge click area">
          <div className="forge-header">
            <div className="bar-label">Estabilidade: {stability}%</div>
            <div className="bar-label">Progresso: {progress}%</div>
          </div>

          <div className="rhythm-bar-container">
            <div className="target-zone" style={{ left: `${targetZone.start}%`, width: `${targetZone.end - targetZone.start}%` }} />
            <div className="cursor-hammer" style={{ left: `${cursorPos}%` }} />
          </div>

          {gameState === 'sealing' && (
            <div className="sealing-area">
              <div className="sealing-bar">
                <div className="sealing-fill" style={{ width: `${sealingProgress}%` }} />
              </div>
              <div className="neg-effect">Efeito Negativo: {Math.round(negativeEffect)}%</div>
            </div>
          )}

          <div className="action-hint">Pressione [CLIQUE] ou [ESPAÇO] quando o olho estiver à vista!</div>

          <div className="item-preview">
            <div className={`hammer-tool ${gameState}`} />
            <div className="item-glow" style={{ opacity: progress / 100 }} />
          </div>

          {gameState === 'sealing' && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
              <button className="lotm-btn" onClick={finalizeSafe}>Parar e Selar Seguro</button>
              <button className="lotm-btn" onClick={continueSealing}>Continuar Selando</button>
            </div>
          )}
        </div>
      )}

      {gameState === 'result' && (
        <div className="result-stage">
          {stability > 0 ? (
            <>
              <h2 className="success-text">Artefato Criado!</h2>
              <p>Qualidade: {qualityScore > 8 ? 'Obra-Prima' : qualityScore > 4 ? 'Bom' : 'Comum'}</p>
              <p>Efeito Negativo: {Math.round(negativeEffect)}%</p>
              {negativeEffect > 50 && <div className="muted">O objeto está instável. Tome cuidado.</div>}
            </>
          ) : (
            <>
              <h2 className="fail-text">Falha Catastrófica!</h2>
              <p>Os materiais foram corrompidos...</p>
            </>
          )}
          <button className="lotm-btn" onClick={() => onFinish()}>Fechar</button>
        </div>
      )}
      {/* instability overlay: visual sparks when instability is high */}
      {(instabilityFactor || 0) > 0.45 && <div className="instability-overlay" aria-hidden />}
    </div>
  )
}

export default SpiritualForge
