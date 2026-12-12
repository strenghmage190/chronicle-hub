// Oficina local. Livro-base, pp. 71, 110–111, 118–120, 146 e 181.
;(() => {
 const root = document.querySelector('#etmos')
 const find = selector => root.querySelector(selector)
 const words = [...root.querySelectorAll('#etWords button')]
 const degree = find('#etDegree')
 const intent = find('#etIntent')
 const book = find('#etBook')
 const grades = [['Trivial',0,0],['Regular',1,0],['Difícil',2,2],['Complexa',4,4],['Milagre',7,6]]
 grades.forEach(([label],i) => degree.add(new Option(label,i)))
 degree.value = '1'
 let stress = 3
 let word = 0
 const phrase = () => word ? 'Eveli Quan' : 'Eveli Ig'
 function preview() {
  const [,cost,mind] = grades[degree.value]
  find('#etCost').textContent = phrase() + ' · +' + cost + ' Estresse' +
   (mind > 2 ? ' · Requer Mente ' + mind : ' · Após conjurar ' + (stress + cost) + '/6')
  find('#etSave').disabled = !intent.value.trim()
 }
 function choose(index) {
  const examples = [intent.defaultValue,'Encher a moringa da feira']
  if (intent.value === examples[word]) intent.value = examples[index]
  word = index
  words.forEach((button,i) => button.setAttribute('aria-pressed',String(i===word)))
  preview()
 }
 words.forEach((button,i) => button.onclick = () => choose(i))
 intent.oninput = degree.onchange = preview
 find('#etPrint').onclick = () => find('dialog').showModal()
 const saved = new Set()
 find('#etSave').onclick = () => {
  const effect = intent.value.trim(), level = degree.value, index = word
  const title = [phrase(), grades[level][0], effect].join(' · ')
  if (!saved.size) book.replaceChildren()
  if (saved.has(title)) return
  saved.add(title)
  const button = document.createElement('button')
  button.textContent = title
  button.onclick = () => { degree.value = level; choose(index); intent.value = effect; preview() }
  book.append(button)
 }
 function meter(id,name,value,limit) {
  const row = document.createElement('div')
  row.className = 'et-meter'
  row.id = id
  row.innerHTML = '<strong></strong><div aria-hidden="true"></div><button>−</button><button>+</button>'
  const [minus,plus] = row.querySelectorAll('button')
  function draw() {
   const excess = value - limit
   const status = id==='spray' && excess>0 ?
    (excess>=9?'Esgotado':excess>=6?'Exausto':excess===5?'Cansado':'Acima do limite') : ''
   row.firstChild.textContent = [name, value + (limit?'/'+limit:''), status].filter(Boolean).join(' · ')
   minus.disabled = value===0
   const marks = row.querySelector('div')
   marks.replaceChildren()
   // O número permanece exato mesmo quando a ilustração satura.
   for(let i=0;i<(limit || Math.min(value,12));i++){
    const mark = document.createElement('i')
    mark.classList.toggle('filled',i<value)
    mark.style.setProperty('--drip',Math.min(24,value*2+(i*7)%9)+'px')
    marks.append(mark)
   }
   if(id==='spray'){ stress=value; preview() }
  }
  minus.ariaLabel = 'Diminuir '+name
  plus.ariaLabel = 'Aumentar '+name
  minus.onclick = () => { value=Math.max(0,value-1); draw() }
  plus.onclick = () => { value++; draw() }
  find('#etMeters').append(row)
  draw()
 }
 meter('spray','Estresse',stress,6)
 meter('stamps','Dados de Empenho',2,0)
 meter('gouges','Ferimentos',1,5)
})()
