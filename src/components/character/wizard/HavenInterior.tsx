// Top-down furnishings in a common local coordinate system; the room sets the scale.
export function HavenInterior({kind}:{kind:string}) {
  switch(kind) {
    case "dance": return <><rect x="-33" y="-24" width="66" height="48" rx="2" fill="#34243c"/>{[-22,-11,0,11,22].map(x=><path key={x} d={`M${x} -24v48`} opacity=".48"/>)}{[-12,0,12].map(y=><path key={y} d={`M-33 ${y}h66`} opacity=".48"/>)}<path d="M-40 -27l19 10-17 7z M40 27l-19-10 17-7z" fill="#d079b6" opacity=".45"/></>;
    case "decks": return <><rect x="-40" y="-12" width="80" height="24" rx="3"/>{[-24,24].map(x=><g key={x}><circle cx={x} r="9"/><circle cx={x} r="3"/></g>)}<path d="M-5 -7V7m5-14V7m5-14V7"/></>;
    case "bar": return <><path d="M-27 -20h51v8h-40v29h-11z" fill="#57404d"/>{[-9,4,17].map(x=><circle key={x} cx={x} cy="-4" r="4"/>)}<circle cx="-5" cy="13" r="4"/></>;
    case "mirror": return <><rect x="-28" y="-13" width="56" height="13"/>{[-22,-11,0,11,22].map(x=><circle key={x} cx={x} cy="-17" r="2" fill="currentColor"/>)}<ellipse cy="9" rx="10" ry="6"/></>;
    case "racks": return <>{[-13,13].map(y=><g transform={`translate(0 ${y})`} key={y}><path d="M-28 0h56"/>{[-22,-11,0,11,22].map(x=><path key={x} d={`M${x} -6l5 9h-10z`}/>)}</g>)}</>;
    case "tombs": return <>{[-24,0,24].map(x=><g transform={`translate(${x} 0)`} key={x}><path d="M-8 -13l4-5h8l4 5v25l-3 5H-5l-3-5z"/><path d="M0 -10v12m-4-8h8"/></g>)}</>;
    case "niches": case "shelves": return <>{[-21,0,21].map(x=><g key={x}><rect x={x-7} y="-17" width="14" height="34"/>{[-10,-4,3,10].map(y=><path key={y} d={`M${x-7} ${y}h14`}/>)}</g>)}</>;
    case "altar": return <><path d="M-32 14h64v-5h-64z M-27 9V3h54v6 M-21 3v-11h42V3"/><circle cy="-14" r="5"/><path d="M-29 -14v9m58-9v9"/></>;
    case "nave": return <>{[-17,0,17].map(y=><path key={y} d={`M-31 ${y}h22v5h-22z M9 ${y}h22v5H9z`}/>)}</>;
    case "tools": return <><rect x="-36" y="-14" width="72" height="14"/><path d="M-31 -11h17v8h-17z M-2 -9h28m-28 5h24"/><rect x="8" y="6" width="22" height="12"/></>;
    case "lift": return <><path d="M-39 -18h78m-78 36h78M-32 -21v42m64-42v42"/><rect x="-25" y="-12" width="50" height="24" rx="8"/><path d="M-14 -10l5 6H9l5-6m-28 20 5-6H9l5 6"/></>;
    case "cot": case "canopy": return <><rect x="-25" y="-16" width="50" height="32" rx="2"/><rect x="-22" y="-12" width="10" height="24" rx="2"/><path d="M-8 -16v32"/>{kind==="canopy"&&<rect x="-29" y="-20" width="58" height="40"/>}</>;
    case "pipes": case "boiler": return <><path d="M-36 17v-9H4V-8h32M-31 17v-4H9V-3h27"/>{[-22,24].map(x=><g key={x}><circle cx={x} cy="-5" r="10"/><circle cx={x} cy="-5" r="6"/></g>)}</>;
    case "stairs": case "shutter": return <><rect x="-32" y="-14" width="64" height="28"/>{[-25,-18,-11,-4,3,10,17,24].map(x=><path key={x} d={`M${x} -14v28`}/>)}{kind==="stairs"&&<path d="M-22 0h44l-6-4m6 4-6 4"/>}</>;
    case "garden": case "terrace": return <><path d="M-33 -16h66v32h-66z M-27 0h54"/>{[-21,0,21].map(x=><g key={x}><circle cx={x} cy="-2" r="8"/><path d={`M${x-6} 4l11-11`}/></g>)}</>;
    case "vault": return <><rect x="-31" y="-19" width="62" height="38" rx="3"/><circle r="15"/><circle r="10"/><path d="M0 -10v20M-10 0h20M-7 -7L7 7m0-14L-7 7"/></>;
    case "elevator": case "gates": return <>{[-16,16].map(x=><g key={x}><rect x={x-12} y="-16" width="24" height="32"/><path d={`M${x} -16v32`}/></g>)}</>;
    case "screens": case "desk": return <><path d="M-34 -13h68v21h-68z"/>{[-19,0,19].map(x=><rect key={x} x={x-6} y="-9" width="12" height="9"/>)}<ellipse cy="14" rx="8" ry="4"/></>;
    case "lounge": case "foyer": return <><path d="M-34 -13h18v26h-18z M16 -13h18v26H16z"/><ellipse rx="9" ry="13"/></>;
    default: return <><ellipse rx="26" ry="11"/>{[-14,0,14].map(x=><path key={x} d={`M${x-3} -13v-4h6v4m-6 26v4h6v-4`}/>)}</>;
  }
}
