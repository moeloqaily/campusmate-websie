(function () {
  const STORAGE_LANG = "campusmate_lang";
  const STORAGE_THEME = "campusmate_theme";

  let currentLang = localStorage.getItem(STORAGE_LANG) || "ar";
  let currentTheme =
    localStorage.getItem(STORAGE_THEME) ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  let activeDemo = "exam";
  let activePhoneScreen = "home";
  let activeNudgePreset = "wake_up";

  // Interactive League Preview State
  const INITIAL_PLAYERS = [
    { id: "p1", nameKey: "lgMockP1", initialAr: "أ", initialEn: "A", color: "#5F45B8", xp: 420, streak: 8, power: true, isMe: false, nudgeEmoji: "💪" },
    { id: "p2", nameKey: "lgMockP2", initialAr: "س", initialEn: "S", color: "#1E7A5A", xp: 390, streak: 5, power: false, isMe: false, nudgeEmoji: "🔥" },
    { id: "p3", nameKey: "lgMockP3", initialAr: "م", initialEn: "Y", color: "#2563EB", xp: 355, streak: 4, power: false, isMe: true, nudgeEmoji: "" },
    { id: "p4", nameKey: "lgMockP4", initialAr: "ي", initialEn: "Y", color: "#DC2626", xp: 110, streak: 0, power: false, isMe: false, nudgeEmoji: "👋" },
  ];

  let simPlayers = INITIAL_PLAYERS.map((p) => ({ ...p }));
  let simPowerActive = false;
  let simNudged = new Set();

  function getDict() {
    return window.CAMPUSMATE_I18N[currentLang] || window.CAMPUSMATE_I18N.ar;
  }

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME, theme);
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function renderDemo() {
    const dict = getDict();
    const userEl = document.getElementById("demoUserMsg");
    const botEl = document.getElementById("demoBotMsg");
    if (!userEl || !botEl) return;

    const map = {
      exam: [dict.demoExamUser, dict.demoExamBot],
      concept: [dict.demoConceptUser, dict.demoConceptBot],
      photo: [dict.demoPhotoUser, dict.demoPhotoBot],
    };
    const [u, b] = map[activeDemo] || map.exam;
    userEl.textContent = u;
    botEl.textContent = b;

    document.querySelectorAll("[data-demo]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-demo") === activeDemo);
    });
  }

  function renderNudgePreset() {
    const dict = getDict();
    const msgEl = document.getElementById("nudgePreviewMsg");
    if (!msgEl) return;

    const map = {
      wake_up: dict.lgNudgeMsgWake,
      overtake: dict.lgNudgeMsgOvertake,
      study_together: dict.lgNudgeMsgTogether,
      cheer: dict.lgNudgeMsgCheer,
    };
    msgEl.textContent = map[activeNudgePreset] || dict.lgNudgeMsgWake;

    document.querySelectorAll("[data-nudge-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nudge-preset") === activeNudgePreset);
    });
  }

  function setLeagueFeed(message, highlight) {
    const toast = document.getElementById("mockNudgeToast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle("highlight", Boolean(highlight));
  }

  function renderLeagueBoard() {
    const podiumEl = document.getElementById("lgPodium");
    const rowsEl = document.getElementById("lgStandingsRows");
    if (!podiumEl || !rowsEl) return;

    const dict = getDict();
    const sorted = [...simPlayers].sort((a, b) => b.xp - a.xp);
    const maxXp = Math.max(sorted[0]?.xp || 1, 1);

    // Visual Podium: [2nd, 1st, 3rd]
    const podiumOrder = [
      { player: sorted[1], rank: 2, medal: "🥈" },
      { player: sorted[0], rank: 1, medal: "👑" },
      { player: sorted[2], rank: 3, medal: "🥉" },
    ];

    podiumEl.innerHTML = podiumOrder
      .map(({ player, rank, medal }) => {
        const name = dict[player.nameKey] || "";
        const avatarChar = currentLang === "ar" ? player.initialAr : player.initialEn;
        return `
          <div class="podium-slot rank-${rank}">
            <span class="podium-crown">${medal}</span>
            <span class="podium-avatar" style="background:${player.color};">${avatarChar}</span>
            <div class="podium-name">${name}</div>
            <div class="podium-xp">${player.xp} XP</div>
          </div>
        `;
      })
      .join("");

    // Ranked Rows
    rowsEl.innerHTML = sorted
      .map((player, idx) => {
        const rank = idx + 1;
        const isLast = idx === sorted.length - 1;
        const isTop = rank === 1;
        const pct = Math.max(12, Math.round((player.xp / maxXp) * 100));
        const name = dict[player.nameKey] || "";
        const avatarChar = currentLang === "ar" ? player.initialAr : player.initialEn;
        const isPowerOn = player.isMe ? simPowerActive : player.power;
        const alreadyNudged = simNudged.has(player.id);

        const rowClasses = [
          "lg-row",
          isTop ? "is-top" : "",
          player.isMe ? "is-me" : "",
          isLast ? "is-danger" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const chips = [];
        if (player.isMe) chips.push(`<span class="lg-chip primary">${dict.lgYouChip}</span>`);
        if (isPowerOn) chips.push(`<span class="lg-chip gold">⚡ 2x</span>`);
        if (isLast) chips.push(`<span class="lg-chip danger">${dict.lgDangerTag}</span>`);

        const metaText =
          player.streak > 0
            ? `${player.streak} ${dict.lgStreakSuffix}`
            : dict.lgNoActivity;

        const nudgeBtnHtml = player.isMe
          ? ""
          : `<button type="button" class="lg-nudge-btn ${alreadyNudged ? "sent" : ""}" data-sim-nudge="${player.id}">
               <span>${alreadyNudged ? "✓" : player.nudgeEmoji}</span>
               <span class="nudge-label">${alreadyNudged ? dict.lgNudgeSent : dict.lgNudgeBtn}</span>
             </button>`;

        return `
          <div class="${rowClasses}">
            <div class="lg-rank-num">#${rank}</div>
            <div class="lg-row-avatar" style="background:${player.color};">${avatarChar}</div>
            <div class="lg-row-main">
              <div class="lg-row-top">
                <span class="lg-row-name">${name}</span>
                ${chips.join("")}
              </div>
              <div class="lg-bar-track">
                <div class="lg-bar-fill" style="width:${pct}%;"></div>
              </div>
              <div class="lg-row-meta">${metaText}</div>
            </div>
            <div class="lg-row-right">
              <span class="lg-row-xp">${player.xp} XP</span>
              ${nudgeBtnHtml}
            </div>
          </div>
        `;
      })
      .join("");

    // Bind Nudge buttons inside freshly rendered rows
    rowsEl.querySelectorAll("[data-sim-nudge]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-sim-nudge");
        if (!pid) return;
        simNudged.add(pid);
        const msgMap = {
          p1: dict.lgMockNudgeP1,
          p2: dict.lgMockNudgeP2,
          p4: dict.lgMockNudgeP4,
        };
        if (msgMap[pid]) setLeagueFeed(msgMap[pid], true);
        renderLeagueBoard();
      });
    });

    // Update simulator buttons
    const powerBtn = document.getElementById("simPowerBtn");
    const powerState = document.getElementById("simPowerState");
    const focusXp = document.getElementById("simFocusXp");
    const quizXp = document.getElementById("simQuizXp");
    if (powerBtn) powerBtn.classList.toggle("active", simPowerActive);
    if (powerState) powerState.textContent = simPowerActive ? "ON ⚡" : "OFF";
    if (focusXp) focusXp.textContent = simPowerActive ? "+50 XP" : "+25 XP";
    if (quizXp) quizXp.textContent = simPowerActive ? "+30 XP" : "+15 XP";
  }

  function addSimXp(baseAmount) {
    const dict = getDict();
    const gained = simPowerActive ? baseAmount * 2 : baseAmount;
    const me = simPlayers.find((p) => p.isMe);
    if (!me) return;

    const prevRank = [...simPlayers].sort((a, b) => b.xp - a.xp).findIndex((p) => p.isMe) + 1;
    me.xp += gained;
    const nextRank = [...simPlayers].sort((a, b) => b.xp - a.xp).findIndex((p) => p.isMe) + 1;

    renderLeagueBoard();
    if (nextRank === 1 && prevRank > 1) {
      setLeagueFeed(dict.lgSimMsgRank1, true);
    } else {
      setLeagueFeed((dict.lgSimMsgGain || "+{xp} XP").replace("{xp}", String(gained)), true);
    }
  }

  function renderPhoneScreen(screenName) {
    activePhoneScreen = screenName || "home";
    document.querySelectorAll("[data-phone-screen]").forEach((panel) => {
      const match = panel.getAttribute("data-phone-screen") === activePhoneScreen;
      panel.classList.toggle("active", match);
    });
    document.querySelectorAll("[data-phone-tab]").forEach((btn) => {
      const match = btn.getAttribute("data-phone-tab") === activePhoneScreen;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-selected", match ? "true" : "false");
    });
  }

  function applyLang(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    const dict = getDict();
    document.documentElement.lang = dict.lang;
    document.documentElement.dir = dict.dir;
    localStorage.setItem(STORAGE_LANG, currentLang);

    const page = document.body ? document.body.getAttribute("data-page") : "home";
    if (page === "leagues" && dict.lgPageTitle) {
      document.title = dict.lgPageTitle;
    } else if (dict.homePageTitle) {
      document.title = dict.homePageTitle;
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && typeof dict[key] === "string") {
        el.textContent = dict[key];
      }
    });

    const freeList = document.getElementById("freePlanList");
    if (freeList && Array.isArray(dict.freeItems)) {
      freeList.innerHTML = dict.freeItems
        .map((item) => `<li><span class="plan-check">✓</span><span>${item}</span></li>`)
        .join("");
    }

    const proList = document.getElementById("proPlanList");
    if (proList && Array.isArray(dict.proItems)) {
      proList.innerHTML = dict.proItems
        .map((item) => `<li><span class="plan-check">✓</span><span>${item}</span></li>`)
        .join("");
    }

    const langBtn = document.getElementById("langToggle");
    if (langBtn) langBtn.textContent = currentLang === "ar" ? "EN" : "عربي";

    renderDemo();
    renderNudgePreset();
    renderLeagueBoard();
  }

  function wireDownloadLinks() {
    const cfg = window.CAMPUSMATE_CONFIG || {};
    const url = (cfg.apkUrl || "").trim();
    if (!url) return;
    document.querySelectorAll("[data-apk-download]").forEach((link) => {
      link.setAttribute("href", url);
      link.setAttribute("download", `CampusMate-v${cfg.version || "1.0.0"}.apk`);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(currentTheme);
    applyLang(currentLang);
    renderPhoneScreen(activePhoneScreen);
    wireDownloadLinks();

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => applyTheme(currentTheme === "dark" ? "light" : "dark"));
    }

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => applyLang(currentLang === "ar" ? "en" : "ar"));
    }

    document.querySelectorAll("[data-demo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDemo = btn.getAttribute("data-demo") || "exam";
        renderDemo();
      });
    });

    document.querySelectorAll("[data-nudge-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeNudgePreset = btn.getAttribute("data-nudge-preset") || "wake_up";
        renderNudgePreset();
      });
    });

    const simPowerBtn = document.getElementById("simPowerBtn");
    if (simPowerBtn) {
      simPowerBtn.addEventListener("click", () => {
        simPowerActive = !simPowerActive;
        const dict = getDict();
        renderLeagueBoard();
        setLeagueFeed(simPowerActive ? dict.lgSimMsgPowerOn : dict.lgSimMsgPowerOff, simPowerActive);
      });
    }

    const simFocusBtn = document.getElementById("simFocusBtn");
    if (simFocusBtn) {
      simFocusBtn.addEventListener("click", () => addSimXp(25));
    }

    const simQuizBtn = document.getElementById("simQuizBtn");
    if (simQuizBtn) {
      simQuizBtn.addEventListener("click", () => addSimXp(15));
    }

    const simResetBtn = document.getElementById("simResetBtn");
    if (simResetBtn) {
      simResetBtn.addEventListener("click", () => {
        simPlayers = INITIAL_PLAYERS.map((p) => ({ ...p }));
        simPowerActive = false;
        simNudged = new Set();
        renderLeagueBoard();
        setLeagueFeed(getDict().lgSimMsgReset, false);
      });
    }

    document.querySelectorAll("[data-phone-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        renderPhoneScreen(btn.getAttribute("data-phone-tab") || "home");
      });
    });

    document.querySelectorAll("[data-faq-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (!item) return;
        const wasOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item.open").forEach((el) => {
          el.classList.remove("open");
          const b = el.querySelector("[data-faq-btn]");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    // Mobile Menu Drawer
    const menuBtn = document.getElementById("menuToggle");
    const mobileMenu = document.getElementById("mobileMenu");
    if (menuBtn && mobileMenu) {
      const closeMenu = () => {
        mobileMenu.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "☰";
      };
      menuBtn.addEventListener("click", () => {
        const willOpen = mobileMenu.hidden;
        mobileMenu.hidden = !willOpen;
        menuBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        menuBtn.textContent = willOpen ? "✕" : "☰";
      });
      mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !mobileMenu.hidden) closeMenu();
      });
    }
  });
})();
