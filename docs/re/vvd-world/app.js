(() => {
  const scroller = document.getElementById("vvd-scroller");

  // 1. Mobile drawer toggle
  const mobileBtn = document.getElementById("vvd-mobile-btn");
  const mobileDrawer = document.getElementById("vvd-mobile-drawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const open = mobileBtn.getAttribute("aria-expanded") === "true";
      mobileBtn.setAttribute("aria-expanded", open ? "false" : "true");
      mobileDrawer.hidden = open;
    });
  }

  // 2. Interactive Module Pills (Timelines / Family trees / Quill)
  const TOOL_DATA = {
    timelines: {
      tag: "MODULE // TIMELINES",
      title: "Chronological Eras & Branching Events",
      desc: "Track centuries of history across parallel calendars, filterable by faction or region.",
    },
    family: {
      tag: "MODULE // FAMILY TREES",
      title: "Dynastic Lineages & Bloodline Graphs",
      desc: "Map noble houses, secret heirs, marriages, and rivalries with auto-routed branches.",
    },
    quill: {
      tag: "MODULE // QUILL",
      title: "Distraction-Free Manuscript & Lore Editor",
      desc: "Write chapters with inline @mentions to your world wiki, maps, and character sheets.",
    },
  };

  const toolBtns = document.querySelectorAll(".vvd-pill-btn");
  const toolTag = document.getElementById("tool-tag");
  const toolTitle = document.getElementById("tool-title");
  const toolDesc = document.getElementById("tool-desc");

  toolBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = TOOL_DATA[btn.dataset.tool];
      if (!data) return;
      toolBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      if (toolTag) toolTag.textContent = data.tag;
      if (toolTitle) toolTitle.textContent = data.title;
      if (toolDesc) toolDesc.textContent = data.desc;
    });
  });

  // 3. Genre Rotator + Interactive Reels
  const GENRES = ["Fantasy", "Sci-Fi", "Tabletop", "Mystery"];
  const genreEl = document.getElementById("genre-rotator");
  let genreIdx = 0;
  if (genreEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      genreIdx = (genreIdx + 1) % GENRES.length;
      genreEl.textContent = GENRES[genreIdx];
    }, 2600);
  }

  const reels = document.querySelectorAll(".vvd-reel");
  reels.forEach((reel) => {
    reel.addEventListener("click", () => {
      reels.forEach((r) => {
        r.dataset.active = r === reel ? "true" : "false";
      });
    });
  });

  // 4. Scroll-driven World Explorer inside .vvd-scroller
  const LOCATIONS = [
    {
      title: "Redwake Harbor",
      desc: "A mist-shrouded trading port built atop sunken basalt pillars where smuggler guilds barter star-charts.",
      coords: "42.18° N · 19.04° W · Sea Level",
    },
    {
      title: "The Larkspire",
      desc: "An obsidian observatory suspended above the cloud line, home to astronomers charting dead moons.",
      coords: "58.40° N · 04.12° E · 3,420m",
    },
    {
      title: "Harrowdeep",
      desc: "Flooded catacombs beneath the salt flats lit by bioluminescent fungal lanterns and ancient locks.",
      coords: "11.09° S · 31.77° W · -480m",
    },
    {
      title: "Kethvari Outlook",
      desc: "Wind-carved citadel watching the eastern rift, where signal fires warn of approaching ash storms.",
      coords: "64.91° N · 52.30° E · 1,890m",
    },
  ];

  const explorerEl = document.getElementById("explorer");
  const locTitle = document.getElementById("explorer-loc-title");
  const locDesc = document.getElementById("explorer-loc-desc");
  const locCoords = document.getElementById("explorer-coords");
  const locBtns = document.querySelectorAll(".vvd-loc-btn");
  const mapPins = document.querySelectorAll(".vvd-map-pin");
  let activeLocIdx = 0;

  function setLocation(idx) {
    if (idx === activeLocIdx && locTitle?.textContent === LOCATIONS[idx].title) return;
    activeLocIdx = idx;
    const loc = LOCATIONS[idx];
    if (locTitle) locTitle.textContent = loc.title;
    if (locDesc) locDesc.textContent = loc.desc;
    if (locCoords) locCoords.textContent = loc.coords;
    locBtns.forEach((b, i) => b.setAttribute("aria-selected", i === idx ? "true" : "false"));
    mapPins.forEach((p, i) => {
      p.dataset.active = i === idx ? "true" : "false";
    });
  }

  locBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.loc || 0);
      setLocation(idx);
    });
  });

  if (scroller && explorerEl) {
    scroller.addEventListener(
      "scroll",
      () => {
        const scrollerRect = scroller.getBoundingClientRect();
        const expTop = explorerEl.offsetTop - scroller.scrollTop;
        const scrollable = Math.max(explorerEl.offsetHeight - scrollerRect.height, 1);
        const progress = Math.min(Math.max(-expTop / scrollable, 0), 0.999);
        const idx = Math.min(Math.floor(progress * LOCATIONS.length), LOCATIONS.length - 1);
        if (-expTop >= 0) {
          setLocation(idx);
        }
      },
      { passive: true }
    );
  }
})();
