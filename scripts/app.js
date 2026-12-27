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

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME, theme);
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function renderDemo() {
    const dict = window.CAMPUSMATE_I18N[currentLang] || window.CAMPUSMATE_I18N.ar;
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
    const dict = window.CAMPUSMATE_I18N[currentLang] || window.CAMPUSMATE_I18N.ar;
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

  function renderPhoneScreen(screenName) {
    activePhoneScreen = screenName || "home";
    document.querySelectorAll("[data-phone-screen]").forEach((panel) => {
      const match = panel.getAttribute("data-phone-screen") === activePhoneScreen;
      panel.classList.toggle("active", match);
    });
    document.querySelectorAll("[data-phone-tab]").forEach((btn) => {
      const match = btn.getAttribute("data-phone-tab") === activePhoneScreen;
      btn.classList.toggle("active", match);
    });
  }

  function applyLang(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    const dict = window.CAMPUSMATE_I18N[currentLang];
    document.documentElement.lang = dict.lang;
    document.documentElement.dir = dict.dir;
    localStorage.setItem(STORAGE_LANG, currentLang);

    if (document.body && document.body.getAttribute("data-page") === "leagues" && dict.lgPageTitle) {
      document.title = dict.lgPageTitle;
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

    document.querySelectorAll("[data-mock-nudge]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dict = window.CAMPUSMATE_I18N[currentLang] || window.CAMPUSMATE_I18N.ar;
        const target = btn.getAttribute("data-mock-target");
        const toast = document.getElementById("mockNudgeToast");
        const map = {
          p1: dict.lgMockNudgeP1,
          p2: dict.lgMockNudgeP2,
          p4: dict.lgMockNudgeP4,
        };
        if (toast && target && map[target]) {
          toast.textContent = map[target];
        }
        btn.classList.add("sent");
        btn.textContent = "✓";
      });
    });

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
        document.querySelectorAll(".faq-item.open").forEach((el) => el.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });
  });
})();
