import React, { useEffect, useRef, useState } from 'react'
import '../styles/cleaning-stage.css'

export default function CorruptionPurgeStage({ onFinish, timeLimit = 8000, difficulty = 1 }: { onFinish: (score:number)=>void; timeLimit?: number; difficulty?: number }){
  const canvasRef = useRef<HTMLCanvasElement|null>(null)
  const containerRef = useRef<HTMLDivElement|null>(null)
  const [progress, setProgress] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [corruptionActive, setCorruptionActive] = useState(true) // Controla animação dos "olhos"

  const brushSize = useRef(50)
  const isDrawingRef = useRef(false)
  const regenRef = useRef<number|null>(null)
  const timerRef = useRef<number|null>(null)
  const whisperLoopRef = useRef<number|null>(null)

  const lastScrubRef = useRef<number>(0)
  const lastParticleRef = useRef<number>(0)

  useEffect(()=>{

    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const width = 600, height = 400
    canvas.width = width
    canvas.height = height

    // Difficulty tuning
    brushSize.current = Math.max(25, 60 - (difficulty-1) * 8)

    // 1. DESENHAR A CORRUPÇÃO (A camada que cobrirá tudo)
    const drawCorruptionBase = () => {
      ctx.globalCompositeOperation = 'source-over'
      // Fundo base escuro (Névoa Mental)
      ctx.fillStyle = '#0f0214'
      ctx.fillRect(0,0,width,height)

      // "Tentáculos" ou manchas de loucura
      for (let i=0;i<120;i++){
        ctx.beginPath()
        const x = Math.random()*width
        const y = Math.random()*height
        const r = Math.random()*70
        ctx.arc(x, y, r, 0, Math.PI*2)
        // Cor: Mistura de preto, roxo escuro e vermelho sangue translúcido
        const rColor = Math.floor(Math.random() * 50)
        ctx.fillStyle = `rgba(${rColor}, 0, ${rColor + 20}, ${0.6 + Math.random()*0.4})`
        ctx.fill()
      }

      // Olhos da Loucura (detalhes na sujeira)
      for (let i=0; i<20; i++) {
        const x = Math.random()*width
        const y = Math.random()*height
        ctx.beginPath()
        ctx.arc(x, y, 4 + Math.random()*6, 0, Math.PI*2)
        ctx.fillStyle = '#ff0033'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(x, y, 1.5, 0, Math.PI*2)
        ctx.fillStyle = '#000'
        ctx.fill()
      }
    }

    drawCorruptionBase()
    ctx.globalCompositeOperation = 'destination-out' // Muda modo para apagar

    // Timer Logic
    let left = Math.ceil(timeLimit/1000)
    timerRef.current = window.setInterval(()=>{
      left -= 1
      if (left <= 0){
        if (timerRef.current) clearInterval(timerRef.current)
        timerRef.current = null
        evaluateClean()
      }
    },1000)

    // Efeito Visual: Corrupção pulsando ou voltando (se Dificuldade Alta)
    // Se parar de purificar, a loucura volta rápido
    const regenInterval = difficulty > 1 ? 500 : 2000

    regenRef.current = window.setInterval(()=>{
        if (isFinished) return
        const now = Date.now()
        // Se o jogador parou de mexer o mouse por 1 segundo...
        if (now - lastScrubRef.current > 1000) {
            // A loucura cresce de volta nas bordas do que foi limpo
            const canvas = canvasRef.current
            if(!canvas) return
            const ctx = canvas.getContext('2d')!
            ctx.globalCompositeOperation = 'source-over'

            // Desenha manchas aleatórias simulando a corrupção voltando
            const growthFactor = difficulty * 3
            for(let i=0; i<growthFactor; i++){
                const rx = Math.random()*width
                const ry = Math.random()*height
                // Apenas desenha se cair perto do centro ou área limpa (lógica simplificada: random)
                ctx.beginPath()
                ctx.arc(rx, ry, 15 + Math.random()*20, 0, Math.PI*2)
                ctx.fillStyle = `rgba(20,0,30, 0.2)`
                ctx.fill()
            }
            // Retorna modo para apagar
            ctx.globalCompositeOperation = 'destination-out'
        }
    }, regenInterval)

    return ()=>{
      if (timerRef.current) clearInterval(timerRef.current)
      if (regenRef.current) clearInterval(regenRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])

  // Efeito de Partícula Espiritual (azul/branca)
  const spawnSpiritParticle = (x:number,y:number) =>{
    const now = Date.now()
    if (now - lastParticleRef.current < 40) return
    lastParticleRef.current = now

    const p = document.createElement('div')
    p.className = 'beyonder-spark' // CSS class diferente
    p.style.left = `${x}px`
    p.style.top = `${y}px`
    p.style.backgroundColor = Math.random() > 0.5 ? '#00e5ff' : '#ffffff' // Cor espiritual

    const dir = (Math.random()-0.5) * 50
    p.style.setProperty('--dir-x', `${dir}px`)

    containerRef.current?.appendChild(p)
    setTimeout(()=> p.remove(), 800)
  }

  const evaluateClean = ()=>{
    if(isFinished) return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!

    // Performance: Amostragem de pixels
    try {
        const img = ctx.getImageData(0,0,canvas.width,canvas.height)
        const totalPixels = img.width * img.height
        const sampleRate = 32 // Amostra 1 pixel a cada 32 para ser muito leve
        const data = img.data
        let clearedCount = 0
        let totalSamples = 0

        for (let i = 3; i < data.length; i += 4 * sampleRate){
            totalSamples++
            if (data[i] < 50) clearedCount++ // Alpha baixo = limpo
        }

        const pct = Math.floor((clearedCount / totalSamples) * 100)
        setProgress(pct)

        // Limiar de sucesso visual: 90%
        if (pct >= 90){
            handleSuccess(pct)
        } else if (!timerRef.current && pct < 90) {
            // Acabou o tempo e não limpou
            onFinish(Math.floor(pct * 0.5)) // Pena por falha
        }
    } catch(e) { onFinish(0) }
  }

  const handleSuccess = (pct: number) => {
      setIsFinished(true)
      setCorruptionActive(false)
      // Toca som de anjo/sucesso

      // Limpa totalmente o canvas visualmente para revelar o prêmio
      const ctx = canvasRef.current!.getContext('2d')!
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillRect(0,0,600,400)

      setTimeout(()=> onFinish(100), 1200)
  }

  const pointerMove = (e: React.PointerEvent) => {
    // Só funciona se clicar (segurar para canalizar espiritualidade)
    if (e.buttons === 0 && !isDrawingRef.current) return
    isDrawingRef.current = true

    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const ctx = canvas.getContext('2d')!

    // Apagando a "Nevoa"
    ctx.beginPath()
    // Variação no tamanho para parecer energia instável
    const noise = Math.random() * 10
    ctx.arc(x,y, brushSize.current + noise, 0, Math.PI*2)

    // Feather edge (suavizar a borda do pincel para parecer fumaça dissipando)
    // O gradiente radial simula a energia espiritual dispersando a névoa
    const g = ctx.createRadialGradient(x,y, brushSize.current*0.5, x,y, brushSize.current+noise)
    g.addColorStop(0, 'rgba(0,0,0,1)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fill()

    spawnSpiritParticle(x,y)
    lastScrubRef.current = Date.now()

    // Checagem de progresso leve a cada frame
    if (Math.random() > 0.85) evaluateClean()
  }

  return (
    <div className="minigame-container assimilation-mode" ref={containerRef}>
      {/* Texto de RPG Imersivo */}
      <h3>{isFinished ? "Estável." : "Suprima a Vontade Residual"}</h3>

      <div style={{ display:'flex', justifyContent:'center', marginTop:15, position:'relative' }}>
        <div className="polishing-surface" style={{ width:600, height:400, position:'relative', borderRadius:'8px', overflow:'hidden', border: '2px solid #333' }}>

          {/* CAMADA DE FUNDO: O PRÊMIO/CARACTERÍSTICA (O que aparece quando limpa) */}
          <div className="beyonder-artifact-bg" style={{
             width:'100%', height:'100%',
             background: 'radial-gradient(circle at center, #1a237e 0%, #000 100%)', // Fundo místico
             display:'flex', alignItems:'center', justifyContent:'center'
          }}>
             {/* A Característica brilhando por baixo da sujeira */}
             <div style={{
                fontSize: '8rem',
                filter: isFinished ? 'drop-shadow(0 0 20px #00e5ff)' : 'blur(5px) drop-shadow(0 0 10px rgba(255,255,255,0.2))',
                transition: 'all 1s ease',
                opacity: 0.8 + (progress/500) // Brilha mais conforme limpa
             }}>
                👁️‍🗨️
             </div>
             {/* Runas decorativas fundo */}
             <div className="runes-overlay" style={{ position:'absolute', color:'rgba(255,255,255,0.1)', fontSize:'20px', userSelect:'none'}}>
                ⏣ ⌬ ⏣
             </div>
          </div>

          {/* CAMADA DE INTERAÇÃO (CANVAS) */}
          <canvas
            ref={canvasRef}
            className="corruption-canvas"
            style={{ position:'absolute', top:0, left:0, cursor: 'crosshair', opacity: isFinished ? 0 : 1, transition:'opacity 1s' }}
            onPointerDown={(e)=>{isDrawingRef.current=true; pointerMove(e)}}
            onPointerUp={()=>{isDrawingRef.current=false}}
            onPointerLeave={()=>{isDrawingRef.current=false}}
            onPointerMove={pointerMove}
          />
        </div>
      </div>

      <div className="cleaning-hud" style={{ marginTop: '15px', fontFamily:'serif' }}>
        <div style={{ background:'#222', width:'60%', height:'10px', margin:'0 auto', borderRadius:'5px', border:'1px solid #555' }}>
             <div style={{
                 width:`${progress}%`,
                 height:'100%',
                 background: progress > 80 ? '#69f0ae' : 'linear-gradient(90deg, #7b1fa2, #e040fb)',
                 transition: 'width 0.2s',
                 boxShadow: '0 0 10px #e040fb'
             }}/>
        </div>
        <div style={{marginTop: '8px', color: '#ccc'}}>
            {isFinished
                ? <span className="stable">Vontade da característica suprimida!</span>
                : <span className={progress < 30 ? "danger" : ""}>
                    Estabilidade Mental: {progress}%
                    {progress < 30 && " (Sussurros muito altos!)"}
                  </span>
            }
        </div>
      </div>

      {!isFinished && <div className="instruction-text" style={{fontSize:'0.85em', color:'#888', fontStyle:'italic', marginTop:'10px'}}>
        "Use sua espiritualidade (Arraste) para dissipar a névoa de loucura..."
      </div>}
    </div>
  )
}
