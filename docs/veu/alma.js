// Beyonders 0.982S, PDF 86–95. Ensaio sem modificadores nem automação de ações.
function montarAlma(root,state){
 const alma=state.alma??={divina:1,vontade:7,sussurros:1}
 const painel=document.createElement('section')
 painel.className='alma'
 const prato=(x,lua)=>`<g transform="translate(${x} 39)">
  <g class="prato">
   <circle r="4" fill="#ebd599"/>
   <path d="M0 4L-43 49H43L0 4M0 4V49" stroke-width=".85"/>
   <path d="M-49 49Q0 78 49 49ZM-42 53Q0 69 42 53" fill="#483824"/>
   <path d="M0 64l3 4 -3 5 -3 -5Z" fill="currentColor"/>
   <g transform="translate(0 32)" class="${lua?'lua-nova':'sol'}">
    <circle r="16" fill="#101831"/>
    ${lua?'<path d="M7 -12A13 13 0 1 0 10 9A12 12 0 0 1 7 -12" fill="currentColor"/>':'<circle r="8" fill="currentColor"/>'+repeat(12,i=>`<path transform="rotate(${30*i})" d="M0 10V14"/>`)}
   </g>
  </g></g>`
 const lado=(id,titulo,key,reserva)=>`<div class="lado ${id}">
   <b>${titulo}</b>
   <div class="grau">
    <button aria-label="Diminuir ${titulo}">−</button>
    <button class="numero" aria-expanded="false" aria-controls="escolhas"></button>
    <button aria-label="Aumentar ${titulo}">+</button>
   </div>
   <div class="destino ${key}">
    <span class="pontos" aria-hidden="true"></span>
    <b>${reserva}</b>
    <div class="saldo">
     <button aria-label="Diminuir ${reserva}">−</button>
     <output aria-live="polite"></output>
     <button aria-label="Aumentar ${reserva}">+</button>
    </div>
   </div>
  </div>`
 painel.innerHTML=`<div class="titulo-alma"><img alt="" width="24" height="24" src="../../public/images/beyonders/pathways/Darkness_Symbol2.webp">
  <h2>Balança da Alma</h2><span class="estagio"></span></div>
  <svg viewBox="0 0 360 135" stroke="currentColor" fill="none" aria-hidden="true">
   <g opacity=".45">
    <path d="M25 103Q180 -80 335 103M32 107Q180 -70 328 107"/>
    ${repeat(35,i=>`<path transform="rotate(${(i-17)*3} 180 211)" d="M180 12v${i%3?4:9}"/>`)}
    ${repeat(24,i=>`<circle cx="${18+(i*137)%323}" cy="${25+(i*41)%86}" r=".85"/>`)}
   </g>
   <path d="M180 10L174 78L180 113L186 78ZM137 122Q174 119 180 99Q186 119 223 122Z" fill="#625034"/>
   <path d="M113 127H247M168 91Q150 57 180 48Q210 57 192 91"/>
   <g class="fiel">
    <path d="M90 39Q106 20 142 35Q166 43 180 28Q194 43 218 35Q254 20 270 39Q241 28 218 42Q194 50 180 37Q166 50 142 42Q119 28 90 39Z" fill="#b9975a"/>
    ${prato(90,false)}${prato(270,true)}
   </g>
   <circle cx="180" cy="39" r="12" fill="#11203d"/>
   <path d="M180 23L183 36L195 39L183 42L180 55L177 42L165 39L177 36Z" fill="#ffe5a2"/>
  </svg>
  <div class="lados">
   ${lado('humano','Humanidade','vontade','Vontade')}
   ${lado('divino','Divindade','sussurros','Sussurros')}
  </div>
  <div id="escolhas" hidden>
   <small>Humanidade / Divindade</small>
   <div class="pares">${repeat(10,i=>`<button aria-label="Humanidade ${9-i}, Divindade ${1+i}">${9-i} / ${1+i}</button>`)}</div>
   <small>Exemplo de Sequência 9, sem bônus ou luto. Reduzir um limite corta os pontos excedentes.</small>
  </div>`
 root.append(painel)
 const opcoes=painel.querySelector('#escolhas'), pares=[...opcoes.querySelectorAll('button')]
 let origem
 function abrir(botao){
  const aberto=Boolean(botao)
  opcoes.hidden=!aberto
  for(const b of painel.querySelectorAll('.numero'))b.setAttribute('aria-expanded',String(aberto))
  if(aberto){
   origem=botao
   pares[alma.divina-1].focus()
  }else origem.focus({preventScroll:true})
 }
 opcoes.onkeydown=e=>{if(e.key==='Escape')abrir(null)}
 pares.forEach((btn,i)=>btn.onclick=()=>{alma.divina=i+1;atualizar();abrir(null)})
 const lados=['vontade','sussurros'].map((key,i)=>{
  const el=painel.querySelector(i?'.divino':'.humano')
  const [baixar,numero,subir,menos,mais]=el.querySelectorAll('button')
  const passo=i?1:-1
  baixar.onclick=()=>{alma.divina-=passo;atualizar()}
  subir.onclick=()=>{alma.divina+=passo;atualizar()}
  numero.onclick=()=>abrir(opcoes.hidden?numero:null)
  menos.onclick=()=>{alma[key]--;atualizar()}
  mais.onclick=()=>{alma[key]++;atualizar()}
  return {key,el,baixar,numero,subir,menos,mais}
 })
 function atualizar(){
  const d=alma.divina
  painel.style.setProperty('--angulo',(d-5)*2.2+'deg')
  painel.querySelector('.estagio').textContent=d===10?'Rampager':d===9?'IV · Beira do Abismo':d>=7?'III · Metamorfose':d>=5?'II · Intrusão':d>=3?'I · Sussurros':'0 · Estável'
  pares.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===d)))
  for(const {key,el,baixar,numero,subir,menos,mais} of lados){
   const humano=key==='vontade',max=humano?10-d:d
   numero.textContent=max
   numero.setAttribute('aria-label',el.querySelector('b').textContent+' '+max+'. Escolher divisão')
   baixar.disabled=humano?d===10:d===1
   subir.disabled=humano?d===1:d===10
   const n=alma[key]=Math.min(max,alma[key])
   menos.disabled=n===0
   mais.disabled=n===max
   el.querySelector('output').value=n+' / '+max
   const marcas=el.querySelector('.pontos')
   if(marcas.children.length!==max)marcas.innerHTML=repeat(max,()=>'<i></i>')
   Array.from(marcas.children).forEach((m,k)=>m.classList.toggle('aceso',k<n))
  }
 }
 atualizar()
}
