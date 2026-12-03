import React, { useEffect, useRef, useState } from 'react'
import '../styles/assembly.css'

function normalizeDiff(a:number,b:number){
  let diff = Math.abs(a-b)
  if (diff > 180) diff = 360 - diff
  return diff
}

export default function HardcoreAssembly({ onFinish, difficulty=1 }: { onFinish: (res:any)=>void; difficulty?: number }){
  const [coreAngle, setCoreAngle] = useState(0)
  const [targetAngle, setTargetAngle] = useState(0)
  const [stability, setStability] = useState(100)
  const [isInserted, setIsInserted] = useState(false)
  const [lockProgress, setLockProgress] = useState(0)
  const [repulse, setRepulse] = useState(false)
  const targetRef = useRef(0)
  const insertedRef = useRef(false)
  const inertiaRef = useRef(0)
  const rotIntervalRef = useRef<number|undefined>(undefined)
  const lockIntervalRef = useRef<number|undefined>(undefined)
  const containerRef = useRef<HTMLDivElement|null>(null)

  useEffect(()=>{
    // rotate receptacle continuously via rAF
    let raf: number
    const loop = ()=>{
      if (!insertedRef.current){
        targetRef.current = (targetRef.current + 0.6) % 360
        setTargetAngle(targetRef.current)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return ()=> cancelAnimationFrame(raf)
  },[])

  useEffect(()=>{
    // focus the container so keyboard controls work immediately
    if (containerRef.current){ (containerRef.current as HTMLElement).focus() }
  },[])

  useEffect(()=>{ insertedRef.current = isInserted },[isInserted])

  useEffect(()=>{
    // cleanup on unmount: clear any intervals
    return ()=>{
      if (lockIntervalRef.current){ clearInterval(lockIntervalRef.current); lockIntervalRef.current = undefined }
    }
  },[])

  const handleWheel = (e: React.WheelEvent) =>{
    e.preventDefault()
    if (isInserted) return
    const dir = e.deltaY > 0 ? 1 : -1
    setCoreAngle(a => (a + dir * 15 + 360) % 360)
  }

  const handleKey = (e: React.KeyboardEvent) =>{
    if (isInserted) return
    if (e.key === 'a' || e.key === 'ArrowLeft'){
      inertiaRef.current = -1.5
      setCoreAngle(a => (a - 10 + 360) % 360)
    } else if (e.key === 'd' || e.key === 'ArrowRight'){
      inertiaRef.current = 1.5
      setCoreAngle(a => (a + 10) % 360)
    }
  }

  // Attempt to insert: check angles
  const attemptInsert = () =>{
    if (isInserted) return
    let diff = normalizeDiff(coreAngle, targetAngle)
    if (diff < 15){
      setIsInserted(true)
    } else {
      setStability(s => Math.max(0, s - 10))
      triggerRepulsion()
    }
  }

  const triggerRepulsion = ()=>{
    setRepulse(true)
    setTimeout(()=> setRepulse(false), 360)
  }



  const handleHoldToLock = (e?: React.PointerEvent)=>{
    if (!isInserted) return
    if (lockIntervalRef.current) return
    // reset lockProgress to 0 when started
    setLockProgress(0)
    let progress = 0
    lockIntervalRef.current = window.setInterval(() => {
      progress = Math.min(100, progress + 2 + Math.max(0, Math.floor(difficulty - 1)))
      setLockProgress(progress)
      if (progress === 100) {
        clearInterval(lockIntervalRef.current)
        lockIntervalRef.current = undefined
        onFinish({ stability })
      }
    }, 50)
    // add safety pointerup listener on window to ensure release clears it
    const cleanup = ()=>{
      if (lockIntervalRef.current){ clearInterval(lockIntervalRef.current); lockIntervalRef.current = undefined }
      window.removeEventListener('pointerup', cleanup)
    }
    window.addEventListener('pointerup', cleanup, { once: true })
    try{
      if (e && e.currentTarget && 'setPointerCapture' in e.currentTarget){
        (e.currentTarget as Element).setPointerCapture?.((e as any).pointerId)
      }
    }catch(err){ /* ignore */ }
  }

  const handleMouseUp = ()=>{
    if (lockIntervalRef.current){ clearInterval(lockIntervalRef.current); lockIntervalRef.current = undefined }
  }

  // visual helper
  const close = normalizeDiff(coreAngle, targetAngle) < 15

  return (
    <div className={`assembly-void ${repulse ? 'shake' : ''}`} tabIndex={0} ref={containerRef} onWheel={handleWheel} onKeyDown={handleKey} onPointerUp={handleMouseUp}>
      <h3>Montagem: Alinhe as Runas (Use o Scroll)</h3>
      <div className="hp-bar-small">Estabilidade: {Math.round(stability)}%</div>

      <div className="assembly-center">
        <div className={`receptacle-ring ${isInserted ? 'locked' : ''}`} style={{ transform: `rotate(${targetAngle}deg)` }}>
          <div className="socket-shape triangle-socket" />
          <div className="rune-circle" />
        </div>

        <div className={`core-piece ${isInserted ? 'inserting' : 'floating'}`} style={{ transform: `rotate(${coreAngle}deg) scale(${isInserted ? 0.8 : 1.2})`, filter: `drop-shadow(0 0 10px ${close ? '#0f0' : '#f00'})` }} onClick={!isInserted ? attemptInsert : undefined} onPointerDown={isInserted ? (e)=>handleHoldToLock(e) : undefined}>
          <div className="soul-shape triangle-solid">
            <span className="eye-icon">👁️</span>
          </div>
        </div>

        <div id="repulsion-shockwave" className="shockwave" />
      </div>

      {isInserted && (
        <div className="lock-hud">
          <div className="lock-bar" style={{ width: `${lockProgress}%` }} />
          <span>SEGURE PARA SELAR!</span>
        </div>
      )}

      <p className="hint-text">{isInserted ? 'Não solte até travar!' : 'Use o SCROLL para girar. Clique para encaixar.'}</p>
    </div>
  )
}
