export const curseGroups = {
  Arma: {
    Conhecimento: ["Antielemento", "Ritualística", "Senciente"],
    Energia: ["Empuxo", "Energética", "Vibrante"],
    Morte: ["Consumidora", "Erosiva", "Repulsora"],
    Sangue: ["Lancinante", "Predadora", "Sanguinária"],
  },
  Proteção: {
    Conhecimento: ["Abascanta", "Profética", "Sombria"],
    Energia: ["Cinética", "Lépida", "Voltaica"],
    Morte: ["Letárgica", "Repulsiva"],
    Sangue: ["Regenerativa", "Sádica"],
  },
  Item: {
    Conhecimento: ["Carisma", "Conjuração", "Reflexão", "Sagacidade"],
    Energia: ["Defesa", "Destreza", "Potência"],
    Morte: ["Esforço Adicional"],
    Sangue: ["Disposição", "Pujança", "Vitalidade"],
  },
};
export function curseElement(name: string) {
  for (const group of Object.values(curseGroups)) {
    for (const [element, curses] of Object.entries(group))
      if (curses.includes(name) || name === element) return element;
  }
  return "";
}

export const meleeMods = [
  "Certeira",
  "Cruel",
  "Discreta",
  "Perigosa",
  "Tática",
];
export const firearmMods = [
  "Alongada",
  "Calibre Grosso",
  "Compensador",
  "Discreta",
  "Automática",
  "Mira Laser",
  "Mira Telescópica",
  "Silenciador",
  "Tática",
  "Visão de Calor",
];
export const ammunitionMods = ["Dum dum", "Explosiva"];
export const armorMods = ["Antibombas", "Blindada", "Discreta", "Reforçada"];
