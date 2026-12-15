(function () {
  const STORAGE_KEY = "pinki_site_lang";
  const MODAL_ID = "pinki-lang-chooser-modal";
  const LEFT_BTN_ID = "pinki-left-lang-btn";

  const LANGUAGES = [
    { code: "hi", label: "हिंदी (Hindi)", badge: "HI" },
    { code: "bn", label: "বাংলা (Bengali)", badge: "BN" },
    { code: "te", label: "తెలుగు (Telugu)", badge: "TE" },
    { code: "mr", label: "मराठी (Marathi)", badge: "MR" },
    { code: "ta", label: "தமிழ் (Tamil)", badge: "TA" },
    { code: "ur", label: "اردو (Urdu)", badge: "UR" },
    { code: "gu", label: "ગુજરાતી (Gujarati)", badge: "GU" },
    { code: "kn", label: "ಕನ್ನಡ (Kannada)", badge: "KN" },
    { code: "ml", label: "മലയാളം (Malayalam)", badge: "ML" },
    { code: "or", label: "ଓଡ଼ିଆ (Odia)", badge: "OR" },
    { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)", badge: "PA" },
    { code: "as", label: "অসমীয়া (Assamese)", badge: "AS" },
    { code: "mai", label: "मैथिली (Maithili)", badge: "MAI" },
    { code: "sat", label: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)", badge: "SAT" },
    { code: "ks", label: "कॉशुर / كٲشُر (Kashmiri)", badge: "KS" },
    { code: "ne", label: "नेपाली (Nepali)", badge: "NE" },
    { code: "kok", label: "कोंकणी (Konkani)", badge: "KOK" },
    { code: "sd", label: "सिन्धी / سنڌي (Sindhi)", badge: "SD" },
    { code: "doi", label: "डोगरी (Dogri)", badge: "DOI" },
    { code: "mni", label: "ꯃꯤꯇꯩꯂꯣꯟ (Manipuri)", badge: "MNI" },
    { code: "brx", label: "बड़ो (Bodo)", badge: "BRX" },
    { code: "sa", label: "संस्कृतम् (Sanskrit)", badge: "SA" },
    { code: "bho", label: "भोजपुरी (Bhojpuri)", badge: "BHO" },
    { code: "mwr", label: "मारवाड़ी (Rajasthani)", badge: "MWR" },
    { code: "bgc", label: "हरियाणवी (Haryanvi)", badge: "BGC" },
    { code: "hne", label: "छत्तीसगढ़ी (Chhattisgarhi)", badge: "HNE" },
    { code: "en", label: "English", badge: "EN" },
    { code: "ar", label: "العربية (Arabic)", badge: "AR" },
    { code: "es", label: "Español (Spanish)", badge: "ES" }
  ];

  function getCurrentLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return (saved || document.documentElement.lang || "hi").toLowerCase();
    } catch (e) {
      return (document.documentElement.lang || "hi").toLowerCase();
    }
  }

  function updateLeftButtonBadge() {
    const btn = document.getElementById(LEFT_BTN_ID);
    if (!btn) return;
    const current = getCurrentLang();
    const found = LANGUAGES.find((l) => l.code === current);
    btn.textContent = `🌐 ${found ? found.badge : current.toUpperCase()}`;
  }

  async function notifyLangRouter(langCode) {
    const normalized = (langCode || "hi").toLowerCase();
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch (e) {}

    if (typeof window.setSiteLanguage === "function") {
      await window.setSiteLanguage(normalized);
    } else {
      document.documentElement.lang = normalized;
      window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: normalized } }));
    }

    updateLeftButtonBadge();
  }

  function createChooserModal() {
    let modal = document.getElementById(MODAL_ID);
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.style.cssText = [
      "display:none",
      "position:fixed",
      "inset:0",
      "background:rgba(0,0,0,0.55)",
      "backdrop-filter:blur(3px)",
      "z-index:2147483647",
      "align-items:center",
      "justify-content:center",
      "padding:16px"
    ].join(";");

    const card = document.createElement("div");
    card.style.cssText = [
      "background:#ffffff",
      "border-radius:20px",
      "width:100%",
      "max-width:360px",
      "max-height:85vh",
      "display:flex",
      "flex-direction:column",
      "padding:22px",
      "box-shadow:0 20px 40px rgba(0,0,0,0.2)",
      "text-align:center",
      "font-family:inherit"
    ].join(";");

    const title = document.createElement("h3");
    title.textContent = "Choose Language / भाषा चुनें";
    title.style.cssText = "margin:0 0 14px;font-size:17px;font-weight:700;color:#1c1917;flex-shrink:0;";

    const btnList = document.createElement("div");
    btnList.style.cssText = [
      "display:flex",
      "flex-direction:column",
      "gap:8px",
      "overflow-y:auto",
      "padding-right:4px"
    ].join(";");

    LANGUAGES.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-lang-option", item.code);
      btn.style.cssText = [
        "width:100%",
        "padding:10px 14px",
        "border-radius:12px",
        "border:1px solid #e7e5e4",
        "background:#fafaf9",
        "color:#1c1917",
        "font-size:14px",
        "font-weight:600",
        "cursor:pointer",
        "display:flex",
        "align-items:center",
        "justify-content:space-between",
        "gap:8px",
        "flex-shrink:0"
      ].join(";");

      const labelSpan = document.createElement("span");
      labelSpan.textContent = item.label;

      const badgeSpan = document.createElement("span");
      badgeSpan.textContent = item.badge;
      badgeSpan.style.cssText = [
        "font-size:11px",
        "padding:2px 8px",
        "border-radius:999px",
        "background:#fce7f3",
        "color:#be185d",
        "font-weight:700",
        "flex-shrink:0"
      ].join(";");

      btn.appendChild(labelSpan);
      btn.appendChild(badgeSpan);

      btn.addEventListener("click", async () => {
        await chooseLanguage(item.code);
        closeLanguageChooser();
      });

      btnList.appendChild(btn);
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "Close";
    closeBtn.style.cssText = [
      "margin-top:14px",
      "width:100%",
      "padding:8px 12px",
      "border-radius:10px",
      "border:none",
      "background:#f5f5f4",
      "color:#57534e",
      "font-size:12px",
      "font-weight:600",
      "cursor:pointer",
      "flex-shrink:0"
    ].join(";");
    closeBtn.addEventListener("click", closeLanguageChooser);

    card.appendChild(title);
    card.appendChild(btnList);
    card.appendChild(closeBtn);
    modal.appendChild(card);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLanguageChooser();
    });

    (document.body || document.documentElement).appendChild(modal);
    return modal;
  }

  function createLeftFloatingButton() {
    if (document.getElementById(LEFT_BTN_ID)) return;

    const btn = document.createElement("button");
    btn.id = LEFT_BTN_ID;
    btn.type = "button";
    btn.setAttribute("aria-label", "Choose Language");
    btn.style.cssText = [
      "position:fixed",
      "left:12px",
      "bottom:20px",
      "z-index:2147483646",
      "padding:9px 14px",
      "border-radius:999px",
      "border:1px solid #fbcfe8",
      "background:#ffffff",
      "color:#be185d",
      "font-size:13px",
      "font-weight:700",
      "box-shadow:0 8px 20px rgba(0,0,0,0.14)",
      "cursor:pointer"
    ].join(";");

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openLanguageChooser();
    });

    (document.body || document.documentElement).appendChild(btn);
    updateLeftButtonBadge();
  }

  function highlightActiveOption() {
    const current = getCurrentLang();
    const modal = document.getElementById(MODAL_ID);
    if (!modal) return;

    modal.querySelectorAll("[data-lang-option]").forEach((btn) => {
      const code = btn.getAttribute("data-lang-option");
      if (code === current) {
        btn.style.borderColor = "#db2777";
        btn.style.background = "#fdf2f8";
      } else {
        btn.style.borderColor = "#e7e5e4";
        btn.style.background = "#fafaf9";
      }
    });
  }

  async function chooseLanguage(langCode) {
    await notifyLangRouter(langCode);
    highlightActiveOption();
  }

  function openLanguageChooser() {
    const modal = createChooserModal();
    highlightActiveOption();
    modal.style.display = "flex";
  }

  function closeLanguageChooser() {
    const modal = document.getElementById(MODAL_ID);
    if (modal) modal.style.display = "none";
  }

  // किसी भी मौजूदा बटन पर data-open-lang-chooser लगाने पर भी यह काम करेगा
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-lang-chooser]");
    if (trigger) {
      e.preventDefault();
      openLanguageChooser();
    }
  });

  window.chooseSiteLanguage = chooseLanguage;
  window.openLanguageChooser = openLanguageChooser;
  window.closeLanguageChooser = closeLanguageChooser;
  window.openLanguageGate = openLanguageChooser;

  function init() {
    createLeftFloatingButton();
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        openLanguageChooser();
      }
    } catch (e) {
      openLanguageChooser();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
