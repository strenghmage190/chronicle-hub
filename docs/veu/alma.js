// Beyonders 0.982S, PDF 86–95. Reservas base, sem luto ou bônus.
function montarAlma(root,state){
 const alma=state.alma??={divina:1,vontade:7,sussurros:1}
 const painel=document.createElement('section')
 painel.className='alma'
 const prato=x=>`<g transform="translate(${x} 20)">
   <g class="prato"><path d="M0 0L-14 24H14ZM-15 24Q0 38 15 24" fill="none"/>
   <path d="M-15 24Q0 38 15 24Z" fill="currentColor"/></g></g>`
 painel.innerHTML=`<div class="titulo-alma"><img alt="" width="24" height="24" src="../../public/images/beyonders/pathways/Darkness_Symbol2.webp">
  <h2>Balança da Alma</h2><span class="estagio"></span></div>
  <div class="polos-alma">
   <button class="mais-h" aria-label="Aumentar Humanidade e reduzir Divindade">+</button>
   <button class="divisao" aria-expanded="false" aria-controls="escolhas">
    <span>Humanidade<strong></strong></span>
    <svg viewBox="0 0 110 66" stroke="currentColor" fill="none" aria-hidden="true">
     <path d="M55 6V55M34 59Q55 53 55 42Q55 53 76 59Z"/>
     <g class="fiel"><path d="M18 20Q37 14 55 20T92 20" stroke-width="2"/>
     ${prato(18)}${prato(92)}</g>
     <path d="M55 10L58 17L64 20L58 23L55 30L52 23L46 20L52 17Z" fill="currentColor"/>
    </svg>
    <span>Divindade<strong></strong></span>
   </button>
   <button class="mais-d" aria-label="Aumentar Divindade e reduzir Humanidade">+</button>
  </div>
  <button class="ajustar" aria-expanded="false" aria-controls="escolhas">Escolher divisão ▾</button>
  <div id="escolhas" hidden>
   <small>Humanidade / Divindade</small>
   <div class="pares">${repeat(10,i=>`<button aria-label="Humanidade ${9-i}, Divindade ${1+i}">${9-i} / ${1+i}</button>`)}</div>
   <small>Exemplo de Sequência 9, sem bônus ou luto. Reduzir um limite corta os pontos excedentes.</small>
  </div>
  <div class="reservas-alma"></div>`
 root.append(painel)
 const humano=painel.querySelector('.mais-h'), divino=painel.querySelector('.mais-d')
 const divisao=painel.querySelector('.divisao'), ajustar=painel.querySelector('.ajustar')
 const opcoes=painel.querySelector('#escolhas'), pares=[...opcoes.querySelectorAll('button')]
 function abrir(aberto){
  opcoes.hidden=!aberto
  for(const b of [divisao,ajustar])b.setAttribute('aria-expanded',String(aberto))
  ajustar.textContent=aberto?'Fechar opções ▴':'Escolher divisão ▾'
  if(aberto)pares[alma.divina-1].focus()
  else ajustar.focus({preventScroll:true})
 }
 divisao.onclick=ajustar.onclick=()=>abrir(opcoes.hidden)
 opcoes.onkeydown=e=>{if(e.key==='Escape')abrir(false)}
 pares.forEach((btn,i)=>btn.onclick=()=>{alma.divina=i+1;atualizar();abrir(false)})
 const trilhas=['vontade','sussurros'].map((key,i)=>{
  const nome=i?'Sussurros':'Vontade'
  const el=document.createElement('div')
  el.className='destino '+key
  el.innerHTML=`<div class="legenda"><b>${nome}</b><output aria-live="polite"></output></div><div class="escala">
   <button aria-label="Diminuir ${nome}">−</button><span aria-hidden="true"></span><button aria-label="Aumentar ${nome}">+</button></div>`
  painel.querySelector('.reservas-alma').append(el)
  const [menos,mais]=el.querySelectorAll('button')
  menos.onclick=()=>{alma[key]--;atualizar()}
  mais.onclick=()=>{alma[key]++;atualizar()}
  return {key,el,menos,mais}
 })
 function atualizar(){
  const d=alma.divina,h=10-d
  const fase=d===10?'Rampager':d===9?'IV · Beira do Abismo':d>=7?'III · Metamorfose':d>=5?'II · Intrusão':d>=3?'I · Sussurros':'0 · Estável'
  painel.style.setProperty('--angulo',(d-5)*2.2+'deg')
  const [esq,dir]=divisao.querySelectorAll('strong')
  esq.textContent=h
  dir.textContent=d
  divisao.setAttribute('aria-label',`Escolher divisão. Humanidade ${h}, Divindade ${d}`)
  humano.disabled=d===1
  divino.disabled=d===10
  pares.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===d)))
  painel.querySelector('.estagio').textContent=fase
  for(const {key,el,menos,mais} of trilhas){
   const max=key==='vontade'?h:d
   const n=alma[key]=Math.min(max,alma[key])
   menos.disabled=n===0
   mais.disabled=n===max
   el.querySelector('output').value=n+' / '+max
   const marcas=el.querySelector('span')
   if(marcas.children.length!==max)marcas.innerHTML=repeat(max,()=>'<i></i>')
   Array.from(marcas.children).forEach((m,k)=>m.classList.toggle('aceso',k<n))
  }
 }
 humano.onclick=()=>{alma.divina--;atualizar()}
 divino.onclick=()=>{alma.divina++;atualizar()}
 atualizar()
}
