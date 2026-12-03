import React, { useEffect, useRef, useState } from 'react'
import '../styles/purification.css'
import { getDifficultyModifier } from '../../../../utils/crafting'

type Whisper = {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  createdAt: number
  type: 'worm'|'eye'
  hits?: number
}

export default function HardcorePurification({ difficulty = 1, masteryLevel = 0, onFinish }: { difficulty?: number; masteryLevel?: number; onFinish: (score:number)=>void }){
  const [sanity, setSanity] = useState(100)
  const sanityRef = useRef(sanity);
  useEffect(() => { sanityRef.current = sanity }, [sanity]);
  const [timeLeft, setTimeLeft] = useState(10)
  const [whispers, setWhispers] = useState<Whisper[]>([])
  const frameRef = useRef<number|undefined>(undefined)
  const spawnerRef = useRef<number|null>(null)
  const whispersRef = useRef<Whisper[]>([])
  const lastUiUpdate = useRef<number>(0)
  const lastSanityTick = useRef<number>(0)
  const MAX_WHISPERS = 60

  useEffect(()=>{
    // apply mastery modifiers to reduce perceived difficulty
    const mods = getDifficultyModifier(masteryLevel || 0)
    const adjDifficulty = Math.max(1, difficulty * (mods.speedMult || 1))
    // initial spawn: more at higher difficulty
    spawnWhisper(3 + Math.min(3, Math.floor(adjDifficulty)))

    const loop = () => {
      const timestamp = Date.now()

      // update physics on refs (no state update every frame)
      const arr = whispersRef.current
      for (let i = 0; i < arr.length; i++){
        const w = arr[i]
        let nextX = w.x + w.vx
        let nextY = w.y + w.vy
        if (nextX <= 2 || nextX >= 96) w.vx *= -1
        if (nextY <= 2 || nextY >= 96) w.vy *= -1
        w.x = Math.max(2, Math.min(96, nextX))
        w.y = Math.max(2, Math.min(96, nextY))

        const age = timestamp - w.createdAt
        // faster split at higher difficulty to increase proliferation (adjDifficulty accounts for mastery)
        const splitTime = 1200 / Math.max(1,adjDifficulty)
        if (age > splitTime && !(w as any).lastSplitAt){
          // schedule split if under cap
          if (whispersRef.current.length < MAX_WHISPERS){
            const ww: any = w
            ww.lastSplitAt = timestamp
            ww.shouldSplit = true
          }
        }
      }

      // perform splits in a controlled way (one per frame max)
      for (let i = 0; i < whispersRef.current.length; i++){
        const w = whispersRef.current[i] as any
        if (w.shouldSplit){
          delete w.shouldSplit
          // guard cap
          if (whispersRef.current.length >= MAX_WHISPERS) break
          // decide split count: at high difficulty sometimes triple split
          const splitCount = (difficulty >= 4 && Math.random() < 0.45) ? 3 : 2
          const children: Whisper[] = []
          for (let s = 0; s < splitCount; s++){
              const child: Whisper = {
              ...w,
              id: Math.random(),
              createdAt: Date.now(),
              x: Math.min(96, w.x + (s * 2)),
              y: Math.min(96, w.y + (s * 2)),
              vx: (Math.random()-0.5) * (0.6 + adjDifficulty*0.08),
              vy: (Math.random()-0.5) * (0.6 + adjDifficulty*0.08),
              hits: 0
            }
            children.push(child)
          }
          // replace current with first child and append the others
          whispersRef.current[i] = children[0]
          for (let k = 1; k < children.length; k++) whispersRef.current.push(children[k])
          break // one split per loop iteration
        }
      }

      // Occasionally merge a few into a stronger 'eye' (reduces count but increases required hits)
      if (whispersRef.current.length > 6 && Math.random() < 0.02 * Math.max(1,difficulty)){
        const a = Math.floor(Math.random()*whispersRef.current.length)
        let b = Math.floor(Math.random()*whispersRef.current.length)
        if (a === b) b = (b + 1) % whispersRef.current.length
        const w1 = whispersRef.current[a]
        const w2 = whispersRef.current[b]
        const big: Whisper = { id: Math.random(), x: (w1.x + w2.x)/2, y: (w1.y + w2.y)/2, vx: (w1.vx + w2.vx)/2, vy: (w1.vy + w2.vy)/2, createdAt: Date.now(), type: 'eye', hits: Math.min(3, 1 + Math.floor(difficulty/2)) }
        // remove the higher index first
        const removeIdx = [a,b].sort((x,y)=>y-x)
        for (const idx of removeIdx) whispersRef.current.splice(idx,1)
        whispersRef.current.push(big)
      }

      // occasional sanity drain when population high (throttled)
      if (whispersRef.current.length > 12 && timestamp - lastSanityTick.current > 350){
        // harsher drain at higher difficulty
        const drain = 0.6 + (difficulty * 0.3)
        setSanity(s => Math.max(0, s - drain))
        lastSanityTick.current = timestamp
      }

      // throttle UI updates to ~12-20 FPS
      if (timestamp - lastUiUpdate.current > 80){
        lastUiUpdate.current = timestamp
        // trim if over cap
        if (whispersRef.current.length > MAX_WHISPERS){
          whispersRef.current = whispersRef.current.slice(0, MAX_WHISPERS)
        }
        setWhispers([...whispersRef.current])
      }

      frameRef.current = requestAnimationFrame(loop)
    }

    frameRef.current = requestAnimationFrame(loop)

    let remaining = 10;
    const timerInterval = window.setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining === 0) {
        clearInterval(timerInterval);
        onFinish(sanityRef.current);
      }
    }, 1000)

    // spawn cadence: slower and difficulty-scaled but safe
    spawnerRef.current = window.setInterval(()=>{
      // don't spawn if at cap
      if (whispersRef.current.length < Math.min(10 + difficulty * 3, MAX_WHISPERS)){
        // spawn more at higher difficulty
        const amt = difficulty >= 4 ? 2 : 1
        spawnWhisper(amt)
      }
    }, Math.max(350, 900 / Math.max(1,difficulty)))

    return ()=>{
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      clearInterval(timerInterval)
      if (spawnerRef.current) clearInterval(spawnerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const spawnWhisper = (amount: number) => {
    const newWhispers: Whisper[] = Array.from({ length: amount }).map(()=>({
      id: Math.random(),
      x: Math.random()*80 + 10,
      y: Math.random()*80 + 10,
      vx: (Math.random()-0.5) * (0.5 * difficulty),
      vy: (Math.random()-0.5) * (0.5 * difficulty),
      createdAt: Date.now(),
      // eyes are more common at higher difficulty
      type: Math.random() > (0.8 - Math.min(0.15, difficulty*0.02)) ? 'eye' : 'worm',
      hits: 0
    }))
    whispersRef.current = [...whispersRef.current, ...newWhispers]
    // immediate small UI sync
    setWhispers([...whispersRef.current])
  }

  const killWhisper = (id: number) => {
    // operate on ref to avoid heavy re-renders
    const idx = whispersRef.current.findIndex(w=>w.id===id)
    if (idx === -1) return
    const found = whispersRef.current[idx]
    const required = found.type === 'eye' ? 2 : 1
    if ((found.hits||0) + 1 < required){
      whispersRef.current[idx] = { ...found, hits: (found.hits||0) + 1 }
    }else{
      whispersRef.current.splice(idx,1)
    }
    // sync UI (throttled by physics loop but do an immediate minor update)
    setWhispers([...whispersRef.current])
    setSanity(s => Math.min(100, s + 1.2))
  }

  const handleArenaClick = (e: React.MouseEvent) => {
    // if clicked empty space, small penalty (miss)
    setSanity(s => Math.max(0, s - 0.8))
  }

  return (
    <div className={`purify-arena ${whispers.length > 10 ? 'critical-state' : ''}`}>
      <div className="sanity-header">
        <span className="timer-text">{timeLeft}s</span>
        <div className="sanity-bar-bg">
          <div className="sanity-bar-fill" style={{ width: `${sanity}%`, background: sanity < 50 ? 'red' : '#9d00ff' }} />
        </div>
      </div>

      <div className="void-container" onMouseDown={handleArenaClick}>
        {whispers.map(w => (
          <div key={w.id} className={`entity-mob ${w.type}`} style={{ left: `${w.x}%`, top: `${w.y}%` }} onMouseDown={(ev)=>{ ev.stopPropagation(); killWhisper(w.id) }}>
            <div className="entity-aura" />
            <div className="entity-core" />
          </div>
        ))}

        {whispers.length > 10 && <div className="danger-overlay">ELES ESTÃO MULTIPLICANDO!</div>}
      </div>
    </div>
  )
}
