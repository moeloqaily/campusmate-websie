"use strict";

(function () {
  const STORAGE_LANG = "campusmate_lang";
  const STORAGE_THEME = "campusmate_theme";

  let currentLang = safeGetStorage(STORAGE_LANG) || "ar";
  let currentTheme =
    safeGetStorage(STORAGE_THEME) ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  let activeDemo = "exam";
  let activePhoneScreen = "home";
  let activeNudgePreset = "wake_up";

  const INITIAL_PLAYERS = [
    { id: "p1", nameKey: "lgMockP1", initialAr: "أ", initialEn: "A", color: "#5F45B8", xp: 420, streak: 8, power: true, isMe: false, nudgeEmoji: "💪" },
    { id: "p2", nameKey: "lgMockP2", initialAr: "س", initialEn: "S", color: "#1E7A5A", xp: 390, streak: 5, power: false, isMe: false, nudgeEmoji: "🔥" },
    { id: "p3", nameKey: "lgMockP3", initialAr: "م", initialEn: "Y", color: "#2563EB", xp: 355, streak: 4, power: false, isMe: true, nudgeEmoji: "" },
    { id: "p4", nameKey: "lgMockP4", initialAr: "ي", initialEn: "Y", color: "#DC2626", xp: 110, streak: 0, power: false, isMe: false, nudgeEmoji: "👋" },
  ];

  let simPlayers = INITIAL_PLAYERS.map((p) => ({ ...p }));
  let simPowerActive = false;
  let simNudged = new Set();

  function safeGetStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage restrictions in private browsing modes.
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function getDict() {
    const i18n = window.CAMPUSMATE_I18N || {};
    return i18n[currentLang] || i18n.ar || {};
  }

  function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    safeSetStorage(STORAGE_THEME, currentTheme);

    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = currentTheme === "dark" ? "☀️" : "🌙";

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", currentTheme === "dark" ? "#0E0E12" : "#5F45B8");
    }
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
    userEl.textContent = u || "";
    botEl.textContent = b || "";

    document.querySelectorAll("[data-demo]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-demo") === activeDemo;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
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
    msgEl.textContent = map[activeNudgePreset] || dict.lgNudgeMsgWake || "";

    document.querySelectorAll("[data-nudge-preset]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-nudge-preset") === activeNudgePreset;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
  }

  function setLeagueFeed(message, highlight) {
    const toast = document.getElementById("mockNudgeToast");
    if (!toast) return;
    toast.textContent = message || "";
    toast.classList.toggle("highlight", Boolean(highlight));
  }

  function renderPlanList(listId, items) {
    const listEl = document.getElementById(listId);
    if (!listEl || !Array.isArray(items)) return;

    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const li = createEl("li");
      const check = createEl("span", "plan-check", "✓");
      check.setAttribute("aria-hidden", "true");
      const label = createEl("span", "", String(item));
      li.append(check, label);
      frag.appendChild(li);
    });
    listEl.replaceChildren(frag);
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

    const podiumFrag = document.createDocumentFragment();
    podiumOrder.forEach(({ player, rank, medal }) => {
      if (!player) return;
      const slot = createEl("div", `podium-slot rank-${rank}`);
      const crown = createEl("span", "podium-crown", medal);
      crown.setAttribute("aria-hidden", "true");

      const avatarChar = currentLang === "ar" ? player.initialAr : player.initialEn;
      const avatar = createEl("span", "podium-avatar", avatarChar);
      avatar.style.background = player.color;
      avatar.setAttribute("aria-hidden", "true");

      const name = createEl("div", "podium-name", dict[player.nameKey] || "");
      const xp = createEl("div", "podium-xp", `${player.xp} XP`);

      slot.append(crown, avatar, name, xp);
      podiumFrag.appendChild(slot);
    });
    podiumEl.replaceChildren(podiumFrag);

    // Ranked Standings Rows
    const rowsFrag = document.createDocumentFragment();
    sorted.forEach((player, idx) => {
      const rank = idx + 1;
      const isLast = idx === sorted.length - 1;
      const isTop = rank === 1;
      const pct = Math.max(12, Math.round((player.xp / maxXp) * 100));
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

      const row = createEl("div", rowClasses);
      const rankNum = createEl("div", "lg-rank-num", `#${rank}`);

      const avatar = createEl("div", "lg-row-avatar", avatarChar);
      avatar.style.background = player.color;
      avatar.setAttribute("aria-hidden", "true");

      const main = createEl("div", "lg-row-main");
      const top = createEl("div", "lg-row-top");
      top.appendChild(createEl("span", "lg-row-name", dict[player.nameKey] || ""));

      if (player.isMe) top.appendChild(createEl("span", "lg-chip primary", dict.lgYouChip || ""));
      if (isPowerOn) top.appendChild(createEl("span", "lg-chip gold", "⚡ 2x"));
      if (isLast) top.appendChild(createEl("span", "lg-chip danger", dict.lgDangerTag || ""));

      const barTrack = createEl("div", "lg-bar-track");
      const barFill = createEl("div", "lg-bar-fill");
      barFill.style.width = `${pct}%`;
      barTrack.appendChild(barFill);

      const metaText =
        player.streak > 0
          ? `${player.streak} ${dict.lgStreakSuffix || ""}`
          : dict.lgNoActivity || "";
      const meta = createEl("div", "lg-row-meta", metaText);

      main.append(top, barTrack, meta);

      const right = createEl("div", "lg-row-right");
      right.appendChild(createEl("span", "lg-row-xp", `${player.xp} XP`));

      if (!player.isMe) {
        const nudgeBtn = createEl("button", `lg-nudge-btn${alreadyNudged ? " sent" : ""}`);
        nudgeBtn.type = "button";
        const iconSpan = createEl("span", "", alreadyNudged ? "✓" : player.nudgeEmoji);
        iconSpan.setAttribute("aria-hidden", "true");
        const labelSpan = createEl("span", "nudge-label", alreadyNudged ? dict.lgNudgeSent : dict.lgNudgeBtn);
        nudgeBtn.append(iconSpan, labelSpan);
        nudgeBtn.addEventListener("click", () => {
          simNudged.add(player.id);
          const msgMap = {
            p1: dict.lgMockNudgeP1,
            p2: dict.lgMockNudgeP2,
            p4: dict.lgMockNudgeP4,
          };
          if (msgMap[player.id]) setLeagueFeed(msgMap[player.id], true);
          renderLeagueBoard();
        });
        right.appendChild(nudgeBtn);
      }

      row.append(rankNum, avatar, main, right);
      rowsFrag.appendChild(row);
    });
    rowsEl.replaceChildren(rowsFrag);

    // Sync simulator button labels
    const powerBtn = document.getElementById("simPowerBtn");
    const powerState = document.getElementById("simPowerState");
    const focusXp = document.getElementById("simFocusXp");
    const quizXp = document.getElementById("simQuizXp");
    if (powerBtn) {
      powerBtn.classList.toggle("active", simPowerActive);
      powerBtn.setAttribute("aria-pressed", simPowerActive ? "true" : "false");
    }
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
    document.documentElement.lang = dict.lang || currentLang;
    document.documentElement.dir = dict.dir || (currentLang === "en" ? "ltr" : "rtl");
    safeSetStorage(STORAGE_LANG, currentLang);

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

    renderPlanList("freePlanList", dict.freeItems);
    renderPlanList("proPlanList", dict.proItems);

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
