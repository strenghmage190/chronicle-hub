(() => {
  // 1. Tab switching (Quill / Timeline)
  const modeTabs = document.querySelectorAll(".mode-tab");
  const viewPanes = {
    quill: document.getElementById("view-quill"),
    timeline: document.getElementById("view-timeline"),
  };

  function switchView(name) {
    modeTabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.view === name ? "true" : "false"));
    Object.entries(viewPanes).forEach(([k, el]) => {
      if (!el) return;
      const active = k === name;
      el.hidden = !active;
      el.dataset.active = active ? "true" : "false";
    });
  }

  modeTabs.forEach((tab) => tab.addEventListener("click", () => switchView(tab.dataset.view)));
  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jump));
  });

  // 2. Left Document Explorer Drawer + Search
  const rail = document.getElementById("workspace-rail");
  const railToggle = document.getElementById("rail-toggle-btn");
  const docsDrawerBtn = document.getElementById("docs-drawer-btn");
  const docSearch = document.getElementById("doc-search");
  const docItems = document.querySelectorAll("#doc-tree .doc-item");

  function toggleDocsRail() {
    if (!rail) return;
    const next = rail.dataset.collapsed !== "true";
    rail.dataset.collapsed = next ? "true" : "false";
    railToggle?.setAttribute("aria-expanded", next ? "false" : "true");
    docsDrawerBtn?.setAttribute("aria-expanded", next ? "false" : "true");
  }

  railToggle?.addEventListener("click", toggleDocsRail);
  docsDrawerBtn?.addEventListener("click", toggleDocsRail);

  docSearch?.addEventListener("input", () => {
    const q = docSearch.value.trim().toLowerCase();
    docItems.forEach((item) => {
      item.parentElement.hidden = q ? !item.textContent.toLowerCase().includes(q) : false;
    });
  });

  // 3. Quill 3-Pane Collapse, Focus, Chapters & Live Mentions
  const quillView = document.getElementById("view-quill");
  const chaptersBtn = document.getElementById("chapters-collapse-btn");
  const inspectorBtn = document.getElementById("inspector-collapse-btn");
  const focusBtn = document.getElementById("focus-mode-btn");
  const chapterList = document.getElementById("chapter-list");
  const chapterCount = document.getElementById("chapter-count");
  const newChapterBtn = document.getElementById("new-chapter-btn");
  const chapterKicker = document.getElementById("chapter-kicker");
  const activeChapterTitle = document.getElementById("active-chapter-title");
  const headerImgBtn = document.getElementById("header-img-btn");
  const editorEl = document.getElementById("manuscript-editor");
  const mentionsList = document.getElementById("mentions-list");

  chaptersBtn?.addEventListener("click", () => {
    if (!quillView) return;
    const next = quillView.dataset.leftCollapsed !== "true";
    quillView.dataset.leftCollapsed = next ? "true" : "false";
    chaptersBtn.setAttribute("aria-expanded", next ? "false" : "true");
  });

  inspectorBtn?.addEventListener("click", () => {
    if (!quillView) return;
    const next = quillView.dataset.rightCollapsed !== "true";
    quillView.dataset.rightCollapsed = next ? "true" : "false";
    inspectorBtn.setAttribute("aria-expanded", next ? "false" : "true");
  });

  focusBtn?.addEventListener("click", () => {
    const active = document.body.dataset.focus !== "true";
    document.body.dataset.focus = active ? "true" : "false";
    focusBtn.setAttribute("aria-pressed", active ? "true" : "false");
  });

  headerImgBtn?.addEventListener("click", () => {
    const has = headerImgBtn.dataset.hasCover === "true";
    headerImgBtn.dataset.hasCover = has ? "false" : "true";
    headerImgBtn.textContent = has ? "Add a header image" : "Atmospheric harbor banner attached";
  });

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  const WORDS = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT"];
  let chCounter = 1;

  function bindChapters() {
    document.querySelectorAll(".chapter-btn").forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll(".chapter-btn").forEach((b) => b.setAttribute("aria-current", b === btn ? "true" : "false"));
        const num = Number(btn.dataset.chapter || 1);
        const name = btn.querySelector(".ch-name")?.textContent || `Chapter ${num}`;
        if (chapterKicker) chapterKicker.textContent = `CHAPTER ${WORDS[num - 1] || num}`;
        if (activeChapterTitle) activeChapterTitle.textContent = name;
      };
    });
  }
  bindChapters();

  newChapterBtn?.addEventListener("click", () => {
    chCounter += 1;
    const roman = ROMAN[chCounter - 1] || String(chCounter);
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" class="chapter-btn" aria-current="false" data-chapter="${chCounter}"><span class="roman">${roman}</span> <span class="ch-name">Chapter ${chCounter}</span></button>`;
    chapterList?.appendChild(li);
    if (chapterCount) chapterCount.textContent = `${chCounter} chapters`;
    bindChapters();
  });

  const ENTITIES = {
    Valeria: { role: "NPC · Arquivista", note: "Guardiã dos mapas estelares em Redwake." },
    "Redwake Harbor": { role: "Local · Porto", note: "Entreposto enevoado sobre pilares de basalto." },
    "Torre Espiral": { role: "Local · Observatório", note: "Farol antigo onde ocorrem reuniões da Guilda." },
  };

  function updateMentions() {
    if (!editorEl || !mentionsList) return;
    const text = editorEl.value;
    const matched = Object.entries(ENTITIES).filter(([name]) => text.includes(`@${name}`));
    mentionsList.innerHTML = matched.length
      ? matched
          .map(
            ([name, info]) =>
              `<div class="mention-chip"><strong>${name}</strong><span>${info.role} — ${info.note}</span></div>`
          )
          .join("")
      : `<p class="inspector-hint">Cards you name in this chapter appear here.</p>`;
  }

  editorEl?.addEventListener("input", updateMentions);
  updateMentions();

  document.querySelectorAll(".dock-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".dock-mode-btn").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
    });
  });

  // 4. Timeline: Pan/Zoom Transform + Events + Calendar toggle
  const tlCanvas = document.getElementById("timeline-canvas");
  const tlWorld = document.getElementById("timeline-world");
  const zoomLabel = document.getElementById("timeline-zoom-label");
  const eventsEl = document.getElementById("timeline-events");
  const cursorSelect = document.getElementById("tl-cursor-select");
  const cursorPan = document.getElementById("tl-cursor-pan");

  const tlEvents = [
    { year: "1542", title: "Fundação de Redwake Harbor" },
    { year: "1718", title: "Pacto da Maré Negra" },
  ];
  let tlZoom = 1;
  let panX = 0;
  let panY = 0;
  let cursorMode = "pan";
  let dragStart = null;

  function renderTimelineEvents() {
    if (!eventsEl) return;
    eventsEl.innerHTML = tlEvents
      .map((ev) => `<article class="tl-event-card"><time>${ev.year}</time><strong>${ev.title}</strong></article>`)
      .join("");
  }
  renderTimelineEvents();

  function applyTransform() {
    if (tlWorld) {
      tlWorld.style.setProperty("--tl-zoom", String(tlZoom));
      tlWorld.style.setProperty("--pan-x", `${panX}px`);
      tlWorld.style.setProperty("--pan-y", `${panY}px`);
    }
    if (zoomLabel) zoomLabel.textContent = `${Math.round(tlZoom * 100)}%`;
  }

  document.getElementById("tl-zoom-in")?.addEventListener("click", () => {
    tlZoom = Math.min(2, tlZoom + 0.25);
    applyTransform();
  });
  document.getElementById("tl-zoom-out")?.addEventListener("click", () => {
    tlZoom = Math.max(0.6, tlZoom - 0.25);
    applyTransform();
  });
  document.getElementById("tl-zoom-fit")?.addEventListener("click", () => {
    tlZoom = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  });

  cursorSelect?.addEventListener("click", () => {
    cursorMode = "select";
    cursorSelect.setAttribute("aria-pressed", "true");
    cursorPan?.setAttribute("aria-pressed", "false");
    if (tlCanvas) tlCanvas.dataset.cursor = "select";
  });
  cursorPan?.addEventListener("click", () => {
    cursorMode = "pan";
    cursorPan.setAttribute("aria-pressed", "true");
    cursorSelect?.setAttribute("aria-pressed", "false");
    if (tlCanvas) tlCanvas.dataset.cursor = "pan";
  });

  tlCanvas?.addEventListener("pointerdown", (e) => {
    if (cursorMode !== "pan") return;
    dragStart = { x: e.clientX - panX, y: e.clientY - panY };
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragStart) return;
    panX = e.clientX - dragStart.x;
    panY = e.clientY - dragStart.y;
    applyTransform();
  });
  window.addEventListener("pointerup", () => {
    dragStart = null;
  });

  document.getElementById("tl-add-btn")?.addEventListener("click", () => {
    const yr = 1750 + tlEvents.length * 25;
    tlEvents.push({ year: String(yr), title: `Milestone #${tlEvents.length + 1}` });
    renderTimelineEvents();
  });

  document.querySelectorAll("[data-tlmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tlmode]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      if (tlCanvas) tlCanvas.dataset.mode = btn.dataset.tlmode;
    });
  });

  const radioBtn = document.getElementById("radio-btn");
  radioBtn?.addEventListener("click", () => {
    const on = radioBtn.getAttribute("aria-pressed") === "true";
    radioBtn.setAttribute("aria-pressed", on ? "false" : "true");
  });
})();
