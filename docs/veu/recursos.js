// Valores de ensaio locais. Nenhum gasto, teste ou avanço automático.
const reservas = {
 assimilacao:[['desgaste','Durabilidade',4,6]],
 ordem_paranormal:[['carga','Esforço · PE',8,12],['fratura','Sanidade',13,20],['fita','Determinação · PD',4,8]],
 vtm_v5:[['fome','Fome',3,5],['vontade','Força de vontade',5,7],['humanidade','Humanidade',7,10],['maculas','Máculas',2,10]],
 vtm_v20:[['sangue','Reserva de sangue',7,10],['vontade','Força de vontade',6,10],['via','Humanidade',7,10]],
 beyonders:[['espirito','Espiritualidade · PE',16,20],['pocao','Digestão',65,100,5]],
 generic:[['carga','Energia',6,10],['fita','Progresso',4,8]]
}
function montarRecursos(personagem){
 const root=document.querySelector('#reserves')
 root.replaceChildren()
 const state=personagem.reservas??={}
 if(personagem.id==='assimilacao') montarCabo(root,state)
 const soul=document.querySelector('#soul')
 soul.replaceChildren()
 if(personagem.id==='beyonders')montarAlma(soul,state)
 const refs={}
 for(const [id,label,initial,max,step=1] of reservas[personagem.id]){
  state[id]??=initial
  const el=document.createElement('section')
  el.className='reserva '+id
  el.innerHTML=`<div class="legenda"><b>${label}</b><output aria-live="polite"></output></div>
   <div class="escala"><button aria-label="Diminuir ${label}">−</button>
   <div class="marcas" aria-hidden="true"></div><button aria-label="Aumentar ${label}">+</button></div>`
  root.append(el)
  const [menos,mais]=el.querySelectorAll('button')
  const trilha=el.querySelector('.marcas')
  if(id==='fratura'||id==='pocao'){
   trilha.innerHTML='<i></i>'
  }else{
   for(let k=0;k<max;k++)trilha.append(document.createElement('i'))
  }
  refs[id]=trilha
  function atualizar(delta){
   const n=state[id]=Math.min(max,Math.max(0,state[id]+delta))
   menos.disabled=n===0
   mais.disabled=n===max
   el.querySelector('output').value=id==='pocao'?n+'%':n+' / '+max
   trilha.style.setProperty('--parte',n/max)
   Array.from(trilha.children).forEach((mark,i)=>{
    mark.classList.toggle('cheio',id==='maculas'?i>=max-n:i<n)
    if(id==='espirito')mark.style.setProperty('--altura',10+20*Math.sin((i+1)*Math.PI/(max+1))+'px')
    if(id==='espirito')mark.style.setProperty('--onda',Math.sin(i*.58)*7+'px')
   })
   if(refs.maculas){
    const sobreposicao=Math.max(0,state.humanidade+state.maculas-10)
    for(const t of [refs.humanidade,refs.maculas]){
     Array.from(t.children).forEach((m,i)=>m.classList.toggle('conflito',i<state.humanidade&&i>=10-state.maculas))
    }
    root.querySelector('.maculas small').textContent=sobreposicao?'Sobreposição em '+sobreposicao+(sobreposicao===1?' posição':' posições'):''
   }
  }
  const aviso=document.createElement('small')
  if(id==='maculas'){
   aviso.setAttribute('role','status')
   el.append(aviso)
  }
  menos.onclick=()=>atualizar(-step)
  mais.onclick=()=>atualizar(step)
  atualizar(0)
 }
}

// Estudo de preenchimento, sem aplicar perdas, mutações ou recuperação automática.
function montarCabo(root,state){
 const cabo=state.cabo??={nivel:6,d:6,a:4}
 const panel=document.createElement('section')
 panel.className='cabo'
 panel.innerHTML=`<h2>Cabo de guerra</h2>
  <div class="polos"><span>Determinação</span><span>Assimilação</span></div>
  <div class="corda" aria-hidden="true"><b></b>
   ${repeat(10,()=>'<i></i>')}<b></b></div>
  <div class="legenda-cabo">Triângulo cheio indica ponto disponível</div>`
 root.append(panel)
 const controles=[
  ['nivel','Níveis',10],['d','Pontos de Determinação'],['a','Pontos de Assimilação']
 ].map(([key,title])=>{
  const row=document.createElement('div')
  row.className='ajuste '+key
  row.innerHTML=`<button aria-label="Diminuir ${key==='nivel'?'nível de Determinação':title}">−</button>
   <span>${title}<output aria-live="polite"></output></span>
   <button aria-label="Aumentar ${key==='nivel'?'nível de Determinação':title}">+</button>`
  panel.append(row)
  const [less,more]=row.querySelectorAll('button')
  function editar(delta){
   cabo[key]+=delta
   cabo.d=Math.min(cabo.d,cabo.nivel)
   cabo.a=Math.min(cabo.a,10-cabo.nivel)
   pintar()
  }
  less.onclick=()=>editar(-1)
  more.onclick=()=>editar(1)
  return {key,less,more,value:row.querySelector('output')}
 })
 function pintar(){
  const {nivel,d,a}=cabo
  const limites={nivel:10,d:nivel,a:10-nivel}
  const [left,right]=panel.querySelectorAll('.corda b')
  left.textContent=nivel
  right.textContent=10-nivel
  panel.querySelectorAll('.corda i').forEach((par,i)=>{
   par.classList.toggle('humano',i<nivel)
   par.classList.toggle('ativo',i<d||i>=10-a)
  })
  for(const {key,less,more,value} of controles){
   less.disabled=cabo[key]===0
   more.disabled=cabo[key]===limites[key]
   value.value=key==='nivel'?nivel+' × '+(10-nivel):cabo[key]+' / '+limites[key]
  }
 }
 pintar()
}
