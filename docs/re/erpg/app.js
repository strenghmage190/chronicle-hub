(() => {
  const stickyBar = document.getElementById("sticky-bar");
  const stageTable = document.getElementById("stage-table");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Sticky bar + Hero 3D stage tilt on scroll
  function onScroll() {
    const y = window.scrollY;
    if (stickyBar) {
      const visible = y > 420;
      stickyBar.dataset.visible = visible ? "true" : "false";
      stickyBar.setAttribute("aria-hidden", visible ? "false" : "true");
    }

    if (stageTable && !reducedMotion) {
      const progress = Math.min(Math.max(y / 520, 0), 1);
      const tilt = (8 * (1 - progress)).toFixed(2);
      const scale = (0.96 + 0.04 * progress).toFixed(3);
      stageTable.style.setProperty("--stage-tilt", `${tilt}deg`);
      stageTable.style.setProperty("--stage-scale", scale);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Navbar mega-menus & mobile drawer
  const menuTriggers = document.querySelectorAll("[data-menu-target]");
  menuTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-menu-target");
      const menu = document.getElementById(targetId);
      const isOpen = btn.getAttribute("aria-expanded") === "true";

      menuTriggers.forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const otherMenu = document.getElementById(other.getAttribute("data-menu-target"));
        if (otherMenu) otherMenu.hidden = true;
      });

      if (!isOpen && menu) {
        btn.setAttribute("aria-expanded", "true");
        menu.hidden = false;
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dropdown")) {
      menuTriggers.forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
        const menu = document.getElementById(btn.getAttribute("data-menu-target"));
        if (menu) menu.hidden = true;
      });
    }
  });

  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const open = mobileBtn.getAttribute("aria-expanded") === "true";
      mobileBtn.setAttribute("aria-expanded", open ? "false" : "true");
      mobileDrawer.hidden = open;
    });
  }

  // 3. Campaign Journey Tabs + sliding indicator
  const JOURNEY_DATA = {
    characters: {
      headline: "Na Mini Kraken, você cria personagens.",
      badge: "PERSONAGENS",
      subhead: "Fichas vivas que evoluem com a mesa.",
      desc: "Configure atributos, perícias, inventário e recursos em segundos. Cada alteração sincroniza instantaneamente entre jogador, mestre e overlay.",
      previewTitle: "Ficha de Investigador — Nível 4",
      stats: [
        ["FOR", "3"],
        ["AGI", "4"],
        ["INT", "5"],
        ["PV", "42 / 48", true],
      ],
    },
    adventures: {
      headline: "Na Mini Kraken, você planeja aventuras.",
      badge: "AVENTURAS",
      subhead: "Sessões estruturadas sem perder o improviso.",
      desc: "Organize cenas, encontros, NPCs e ganchos narrativos em uma linha do tempo limpa para consultar durante o jogo.",
      previewTitle: "Arco 02 — O Caso do Farol",
      stats: [
        ["CENAS", "07"],
        ["NPCS", "12"],
        ["PISTAS", "19"],
        ["STATUS", "ATIVO", true],
      ],
    },
    worlds: {
      headline: "Na Mini Kraken, você constrói mundos.",
      badge: "MUNDOS",
      subhead: "Atlas, facções e lore conectados à mesa.",
      desc: "Centralize regiões, organizações e diários secretos com controle granular de visibilidade para mestres e jogadores.",
      previewTitle: "Atlas — Arquipélago de Bruma",
      stats: [
        ["REGIÕES", "14"],
        ["FACÇÕES", "06"],
        ["ARTIGOS", "84"],
        ["PÚBLICO", "62%", true],
      ],
    },
    vtt: {
      headline: "Na Mini Kraken, você joga na mesa virtual.",
      badge: "MESA VIRTUAL",
      subhead: "Mapas táteis 2D/3D com dados integrados.",
      desc: "Movimente tokens, revele áreas com névoa de guerra e resolva testes diretamente sobre o grid da cena.",
      previewTitle: "Cena Ativa — Subsolo da Catedral",
      stats: [
        ["TOKENS", "09"],
        ["GRID", "1.5m"],
        ["LUZ", "DINÂMICA"],
        ["ROLAGEM", "3d20", true],
      ],
    },
    board: {
      headline: "Na Mini Kraken, você conecta o quadro.",
      badge: "QUADRO INVESTIGATIVO",
      subhead: "Fios vermelhos, fotos e hipóteses ao vivo.",
      desc: "Monte murais de investigação onde o grupo arrasta notas, liga suspeitos e descobre padrões juntos.",
      previewTitle: "Mural — Operação Eclipse",
      stats: [
        ["NÓS", "24"],
        ["VÍNCULOS", "31"],
        ["NOTAS", "15"],
        ["AO VIVO", "4 JOG.", true],
      ],
    },
    handouts: {
      headline: "Na Mini Kraken, você faz as pistas.",
      badge: "HANDOUTS",
      subhead: "Documentos, cartas e áudios sob medida.",
      desc: "Entregue recortes de jornal, diários rasgados ou gravações diretamente na tela de cada participante.",
      previewTitle: "Handout #08 — Carta Selada",
      stats: [
        ["FORMATO", "PDF/IMG"],
        ["DESTINO", "GRUPO"],
        ["LEITURA", "100%"],
        ["ENTREGUE", "AGORA", true],
      ],
    },
  };

  const tabs = Array.from(document.querySelectorAll(".tabs__tab"));
  const indicator = document.getElementById("tabs-indicator");
  const headline = document.getElementById("journey-headline");
  const badge = document.getElementById("journey-badge");
  const subhead = document.getElementById("journey-subhead");
  const desc = document.getElementById("journey-desc");
  const previewTitle = document.getElementById("preview-title");
  const previewBody = document.getElementById("preview-body");

  function positionIndicator(tabEl) {
    if (!indicator || !tabEl) return;
    indicator.style.width = `${tabEl.offsetWidth}px`;
    indicator.style.transform = `translateX(${tabEl.offsetLeft}px)`;
  }

  function selectTab(tabEl) {
    const key = tabEl.dataset.tab;
    const data = JOURNEY_DATA[key];
    if (!data) return;

    tabs.forEach((t) => t.setAttribute("aria-selected", t === tabEl ? "true" : "false"));
    positionIndicator(tabEl);

    if (headline) headline.textContent = data.headline;
    if (badge) badge.textContent = data.badge;
    if (subhead) subhead.textContent = data.subhead;
    if (desc) desc.textContent = data.desc;
    if (previewTitle) previewTitle.textContent = data.previewTitle;
    if (previewBody) {
      previewBody.innerHTML = data.stats
        .map(
          ([label, val, isAccent]) =>
            `<div class="stat-chip${isAccent ? " accent" : ""}"><span>${label}</span><strong>${val}</strong></div>`
        )
        .join("");
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectTab(tab));
  });

  const activeTab = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
  if (activeTab) {
    requestAnimationFrame(() => positionIndicator(activeTab));
    window.addEventListener("resize", () => {
      const current = tabs.find((t) => t.getAttribute("aria-selected") === "true");
      if (current) positionIndicator(current);
    });
  }

  // 4. FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-card__trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".faq-card");
      const content = card?.querySelector(".faq-card__content");
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      const nextState = isOpen ? "closed" : "open";

      trigger.setAttribute("aria-expanded", isOpen ? "false" : "true");
      if (card) card.dataset.state = nextState;
      if (content) content.dataset.state = nextState;
    });
  });
})();
