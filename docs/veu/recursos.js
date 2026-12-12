// Valores de ensaio locais. Nenhum gasto, teste ou avanço automático.
const reservas = {
 assimilacao:[['equilibrio','Determinação',6,10],['desgaste','Durabilidade',4,6]],
 ordem_paranormal:[['carga','Esforço · PE',8,12],['fratura','Sanidade',13,20],['fita','Determinação · PD',4,8]],
 vtm_v5:[['fome','Fome',3,5],['vontade','Força de vontade',5,7],['humanidade','Humanidade',7,10],['maculas','Máculas',2,10]],
 vtm_v20:[['sangue','Reserva de sangue',7,10],['vontade','Força de vontade',6,10],['via','Humanidade',7,10]],
 beyonders:[['espirito','Espiritualidade',9,14],['lua','Sanidade',6,8],['pocao','Digestão',65,100,5]],
 generic:[['carga','Energia',6,10],['fita','Progresso',4,8]]
}
function montarRecursos(personagem){
 const root=document.querySelector('#reserves')
 root.replaceChildren()
 const state=personagem.reservas??={}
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
   el.querySelector('output').value=id==='pocao'?n+'%':id==='equilibrio'?n+' · Assimilação '+(max-n):n+' / '+max
   trilha.style.setProperty('--parte',n/max)
   Array.from(trilha.children).forEach((mark,i)=>{
    mark.classList.toggle('cheio',id==='maculas'?i>=max-n:i<n)
    if(id==='espirito')mark.style.setProperty('--altura',10+20*Math.sin((i+1)*Math.PI/(max+1))+'px')
    if(id==='lua')mark.style.setProperty('--fase',i*100/(max-1)+'%')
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
