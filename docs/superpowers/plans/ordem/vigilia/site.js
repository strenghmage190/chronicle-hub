// O documento isolado não tem credenciais nem acesso ao armazenamento da campanha.
const originSite = new URL(document.baseURI).origin;
function sendActs(type) {
  parent.postMessage(
    {
      channel: "vigilia",
      type,
      state: {
        page,
        name: agent,
        profile: profiles[role],
        occupation: jobs[job].name,
        vocation: voc[v][0],
        choice: choices[v] || "",
        bond: v === 0 ? bond : "",
        bag,
        manualPause,
      },
    },
    originSite,
  );
}
$(".top").insertAdjacentHTML(
  "afterbegin",
  '<button id="manual" onclick="sendActs(\'manual\')">Ficha manual</button>',
);
$(".tools").insertAdjacentHTML(
  "beforeend",
  '<button aria-label="Sair da criação" title="Sair da criação" onclick="sendActs(\'exit\')"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="m5 5 14 14M5 19 19 5"/></svg></button>',
);
for (const event of ["click", "input", "keydown", "pointerup"]) {
  document.addEventListener(event, () => queueMicrotask(() => sendActs("draft")));
}

window.addEventListener("message", (e) => {
  if (e.source !== parent || e.origin !== originSite) return;
  if (e.data?.type === "start") return sendActs("ready");
  if (e.data?.type !== "resume") return;
  const s = e.data.state;
  if (!s || !Number.isInteger(s.page) || s.page < 0 || s.page > 7) return;
  const profile = profiles.indexOf(s.profile),
    occupation = jobs.findIndex((x) => x.name === s.occupation),
    index = voc.findIndex((x) => x[0] === s.vocation);
  if (
    [profile, occupation, index].includes(-1) ||
    !s.bag ||
    typeof s.bag !== "object" ||
    Array.isArray(s.bag) ||
    !R.loadout(10, s.bag).valid
  )
    return;
  if (
    ![s.name, s.choice, s.bond].every((x) => typeof x === "string") ||
    s.name.length > 26 ||
    s.choice.length > 48 ||
    s.bond.length > 28
  )
    return;
  if (s.page >= 3 || s.choice) {
    try {
      R.createBeginner(s.occupation, s.vocation, s.choice);
    } catch {
      return;
    }
  }
  stopCut();
  role = profile;
  v = index;
  turn = v * 36;
  job = occupation;
  agent = s.name;
  bag = s.bag;
  if (s.choice) choices[v] = s.choice;
  if (v === 9) power = s.choice;
  if (v === 0) bond = s.bond;
  page = s.page;
  if (page >= 3) bind();
  if (page >= 6 && !cargo().valid) page = 5;
  if (page === 7 && !agent.trim()) page = 6;
  manualPause = !!s.manualPause;
  draw();
  motionState();
  sceneArt();
});
