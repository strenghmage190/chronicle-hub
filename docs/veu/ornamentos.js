// Gravuras construídas no painel. A fotografia fica somente no card.
function gravura(id,tema) {
 const linha=(d,t=0)=>`<path class="traco" style="--inicio:${t}s" pathLength="1" d="${d}"/>`
 const estrela=(x,y,r,t)=>`<g transform="translate(${x} ${y}) scale(${r})"><path class="lume" style="--inicio:${t}s" d="M0 -1L.14 -.16L.8 0L.14 .16L0 1L-.14 .16L-.8 0L-.14 -.16Z"/></g>`
 const aro=(r,n)=>`<g transform="translate(160 124)"><circle r="${r}"/>${repeat(n,i=>`<path transform="rotate(${i*360/n})" d="M0 -${r}v${i%3?4:10}"/>`)}</g>`
 const arte={
  assimilacao(){
   const ramo=(x,y,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
    ${linha('M0 0Q-12 -44 0 -90T0 -190')}
    ${repeat(10,i=>{
     const s=1-i*.057, a=i%2?-1:1
     return `<g transform="translate(${i<5?-5:5} ${-14-i*17}) scale(${s*a} ${s})">
      <g class="folha" style="--inicio:${.11+i*.052}s"><path fill="#739955" d="M0 0Q20 -44 74 -37Q48 7 0 0"/>
      <path d="M0 0L68 -35M16 -9L23 -24M28 -14L50 -13M40 -21L46 -32"/></g></g>`
    })}</g>`
   return ramo(163,250,-33)+ramo(164,251,49)+ramo(158,232,7)
  },
  beyonders(){
   return aro(111,72)+aro(93,24)+`<g class="orbita">${repeat(8,i=>`<ellipse cx="160" cy="124" rx="76" ry="30" transform="rotate(${i*22.5} 160 124)"/>`)}</g>`+
    linha('M23 170L88 139L122 77L164 119L195 64L270 96L304 28')+
    [[23,170],[88,139],[122,77],[164,119],[195,64],[270,96],[304,28]].map(([x,y],i)=>estrela(x,y,i===3?30:10,i*.065)).join('')
  },
  ordem_paranormal(){
   return `<path d="M12 45V17H42M278 17H308V45M308 202V230H278M42 230H12V202"/>
   <rect x="42" y="51" width="236" height="143" rx="8"/><rect x="58" y="67" width="204" height="87" rx="5"/>
   <path d="M75 194L83 168H237L245 194M136 95H184V127H136Z"/>`+
   [99,221].map(x=>`<g transform="translate(${x} 111)"><g class="bobina"><circle r="31"/><circle r="19"/>${repeat(6,i=>`<path d="M0 -19V-10" stroke-width="5" transform="rotate(${60*i})"/>`)}</g></g>`).join('')+
   linha('M33 214H65L72 204L82 224L88 214H138L145 201L153 221L166 207L173 214H287')
  },
  vtm_v5(){
   return `<circle class="halo" cx="160" cy="117" r="79" fill="#130711" stroke="#ff532d" stroke-width="2"/>
    <g class="orbita">${repeat(64,i=>`<path transform="rotate(${i*5.625} 160 117)" d="M160 32v-${i%8?4:18}"/>`)}</g>`+
    linha('M42 38L160 219L278 38Z')+linha('M42 190L160 9L278 190Z',.24)+estrela(160,117,27,.9)+
    `<path class="gota" fill="currentColor" d="M160 154Q145 176 160 178Q175 176 160 154"/>`
  },
  vtm_v20(){
   return aro(108,48)+repeat(10,i=>`<g transform="rotate(${36*i} 160 124)">${linha('M160 124C60 28 247 7 160 124Q173 84 160 40Q148 79 160 124',i*.035)}</g>`)+
    `<circle cx="160" cy="124" r="32" fill="#083222"/>`+linha("M160 122C121 82 199 82 160 122V149M142 122H178",.7)
  },
  generic(){
   if(tema==='dark-fantasy')return aro(104,64)+aro(74,32)+
    repeat(8,i=>`<g transform="rotate(${45*i} 160 124)">${linha('M160 124L145 110L160 '+(i%2?59:29)+'L175 110Z',i*.04)}
     <path d="M160 124L145 110L160 ${i%2?59:29}Z" fill="currentColor" opacity=".35"/></g>`)+
    '<circle cx="160" cy="124" r="10" fill="#38241a"/>'
   if(tema==='obsidian')return aro(99,24)+
    '<g class="orbita"><ellipse cx="160" cy="124" rx="42" ry="99" transform="rotate(40 160 124)"/><circle cx="160" cy="124" r="60"/></g>'+
    linha('M82 192L238 56M62 124H258')+estrela(160,124,18,.2)

   return repeat(8,i=>`<path opacity=".38" d="M${20+i*40} 16V232M8 ${18+i*30}H312"/>`)+aro(104,36)+aro(69,12)+aro(35,12)+
    linha('M24 198L79 131L127 164L195 75L240 100L284 28')+
    `<g class="radar"><path d="M160 124L160 20A104 104 0 0 1 225 43Z" fill="#6df3ff38"/></g>`+estrela(195,75,12,.8)
  }
 }
 return `<svg viewBox="0 0 320 248" fill="none" stroke="currentColor" stroke-width="1.2">${arte[id]()}</svg>`
}
