// A campanha, o usuário autenticado e a persistência pertencem ao site.
let sending = false, issued = false, started = false
function notifyHub(type, state) {
  parent.postMessage({channel:'travessia',type,state}, '*')
}
function exitHub() { if(!sending) notifyHub('exit') }
function quickHub() { if(!sending && !issued) notifyHub('quick') }

function confirmImport() {
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog')
    dialog.innerHTML='<h2>Substituir o rascunho?</h2><form method="dialog" class="row"><button value="cancel">Cancelar</button><button class="action" value="open">Abrir ficha</button></form>'
    document.body.append(dialog)
    dialog.onclose=()=>{resolve(dialog.returnValue==='open');dialog.remove()}
    dialog.showModal()
  })
}

function campaignAgent(){
  const a=sheetPerson(), effects=a.efeitosTrilha, origin=catalog[d.origin]
  const {ability,text}=abilityInfo()
  const powers=[{nome:ability,descricao:text,origem:true},...a.poderesTrilha,...a.poderesClasse,...a.poderesParanormais]
  const training={}
  for(const {step,mark} of classSlots()){
    const chosen=a.poderesClasse.find(p=>p.marco===mark)||overlappingPara(step)
    if(chosen)training[step*5]={power:chosen.nome,...(chosen.tipo==='Versatilidade'?{trail:versPath()}:{})}
  }
  if(origin.powerName)powers.unshift({nome:origin.powerName,descricao:origin.powerDesc,origem:true})
  const skills=Object.fromEntries(Object.entries(classBuild().grades).map(([key,grade])=>[key,5*grade]))
  return {
    name:d.name,classe:role(),origem:origin.name,trilha:selectedPath(),patente:d.rank,
    nex:d.nex,level:d.prog?d.lvl:null,stage:survivor()?d.stage:1,affinity:affinityLabel(),
    ammo:!!d.ammo,pd:!!d.pd,attributes:sheetAttrs(),limits:effects.reservas,
    training,skills,perito:activeRole()===1?d.expert:[],powers,rituals:effects.rituaisConhecidos,
    movement:a.efeitosClasse.deslocamentoExtra||0,
    choices:d.pathPicks,photo:d.photo||undefined,
    items:units().map(i=>{
      const o=stock[i], category=itemCategory(i)
      return {name:o.n,quantity:d.pack[i],spaces:(classItemWeight(i,d.pack[i])??0)/d.pack[i],
        prestigeCategory:category,notes:[o.tag,o.prop,o.src].filter(Boolean).join(' · ')}
    })
  }
}
function issue(){
  if(issued || sending)return
  if(!d.name.trim()){toast('Defina o nome na Identidade.');return}
  saveDraft(true)
  const agent=campaignAgent()
  const pending=checkSheet(packReport()).map(p=>p.msg)
  if(agent.items.some(i=>i.prestigeCategory==='V')){
    toast('Categoria V fora da tabela. Revise os itens no inventário.')
    return
  }
  sending=true
  notifyHub('confirm',{agent,pending})
}
window.addEventListener('message',event=>{
  if(event.source!==parent || event.data?.channel!=='travessia')return
  const {type,state}=event.data
  if(type==='start' && !started){
    started=true
    bootSheet(state)
    notifyHub('ready')
  }else if(type==='saved'){
    saveError=!state
    stamp=state?Date.now():0
    statusDraft()
  }else if(type==='cancel'){
    sending=false
    $('issue')?.focus()
  }else if(type==='created' && sending){
    sending=false
    issued=true
    readyToSave=false
    go(6)
  }
})
