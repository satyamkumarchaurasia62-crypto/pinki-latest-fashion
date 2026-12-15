(function () {
  const STORAGE_KEY = "pinki_site_lang";
  const MODAL_ID = "pinki-lang-chooser-modal";
  const DEFAULT_LANG = "en";

  // भाषा के अनुसार उसकी फ़ाइल का रास्ता
  const LOCALE_FILES = {
    hi: "locales(hi).js",     // Hindi
    bn: "locales(bn).js",     // Bengali
    te: "locales(te).js",     // Telugu
    mr: "locales(mr).js",     // Marathi
    ta: "locales(ta).js",     // Tamil
    ur: "locales(ur).js",     // Urdu
    gu: "locales(gu).js",     // Gujarati
    kn: "locales(kn).js",     // Kannada
    ml: "locales(ml).js",     // Malayalam
    or: "locales(or).js",     // Odia
    pa: "locales(pa).js",     // Punjabi
    as: "locales(as).js",     // Assamese
    mai: "locales(mai).js",   // Maithili
    sat: "locales(sat).js",   // Santali
    ks: "locales(ks).js",     // Kashmiri
    ne: "locales(ne).js",     // Nepali
    kok: "locales(kok).js",   // Konkani
    sd: "locales(sd).js",     // Sindhi
    doi: "locales(doi).js",   // Dogri
    mni: "locales(mni).js",   // Manipuri (Meitei)
    brx: "locales(brx).js",   // Bodo
    sa: "locales(sa).js",     // Sanskrit
    bho: "locales(bho).js",   // Bhojpuri
    mwr: "locales(mwr).js",   // Rajasthani (Marwari)
    bgc: "locales(bgc).js",   // Haryanvi
    hne: "locales(hne).js",   // Chhattisgarhi
    en: "locales(en).js",     // English
    ar: "locales(ar).js",     // Arabic
    es: "locales(es).js"      // Spanish
  };

  const RTL_LANGS = new Set(["ur", "ar", "ks", "sd"]);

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

  let pendingSelection = DEFAULT_LANG;

  function normalizeLangCode(langCode) {
    const code = String(langCode || DEFAULT_LANG).trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(LOCALE_FILES, code) ? code : DEFAULT_LANG;
  }

  function getSelectedLanguage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return normalizeLangCode(saved || document.documentElement.lang || DEFAULT_LANG);
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function applyDocumentDirection(langCode) {
    document.documentElement.dir = RTL_LANGS.has(langCode) ? "rtl" : "ltr";
  }

  function findDictionaryForCode(langCode) {
    const upper = langCode.toUpperCase();
    const globalVar = window[`PINKI_LOCALE_${upper}`];
    if (globalVar && typeof globalVar === "object") {
      return globalVar;
    }
    if (window.PINKI_LOCALES && typeof window.PINKI_LOCALES[langCode] === "object") {
      return window.PINKI_LOCALES[langCode];
    }
    return null;
  }

  function getActiveLocaleDictionary(langCode) {
    const code = normalizeLangCode(langCode);
    const direct = findDictionaryForCode(code);
    if (direct) return direct;

    const fallbackEn = findDictionaryForCode(DEFAULT_LANG);
    if (fallbackEn) return fallbackEn;

    const fallbackHi = findDictionaryForCode("hi");
    return fallbackHi || {};
  }

  function loadLocaleScript(langCode) {
    return new Promise((resolve) => {
      const code = normalizeLangCode(langCode);
      const src = LOCALE_FILES[code] || LOCALE_FILES[DEFAULT_LANG];

      if (findDictionaryForCode(code)) {
        resolve({ dict: getActiveLocaleDictionary(code), loaded: true });
        return;
      }

      const existing = document.querySelector(`script[data-locale-lang="${code}"]`);
      if (existing) {
        existing.addEventListener(
          "load",
          () => resolve({ dict: getActiveLocaleDictionary(code), loaded: Boolean(findDictionaryForCode(code)) }),
          { once: true }
        );
        existing.addEventListener(
          "error",
          () => resolve({ dict: getActiveLocaleDictionary(DEFAULT_LANG), loaded: false }),
          { once: true }
        );
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.setAttribute("data-locale-lang", code);
      script.onload = () => {
        const ok = Boolean(findDictionaryForCode(code));
        resolve({ dict: getActiveLocaleDictionary(ok ? code : DEFAULT_LANG), loaded: ok });
      };
      script.onerror = () => {
        resolve({ dict: getActiveLocaleDictionary(DEFAULT_LANG), loaded: false });
      };
      (document.head || document.documentElement).appendChild(script);
    });
  }

  function setNodeValue(el, text) {
    if (!el || text === undefined || text === null) return;
    const value = String(text);

    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      if (el.hasAttribute("data-i18n-placeholder")) {
        el.placeholder = value;
      } else if (el.type === "button" || el.type === "submit") {
        el.value = value;
      } else if (el.placeholder) {
        el.placeholder = value;
      }
      return;
    }

    const hasIcon = el.querySelector(":scope > i, :scope > svg, :scope > img");
    if (!hasIcon) {
      el.textContent = value;
      return;
    }

    let replacedTextNode = false;
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
        node.textContent = " " + value;
        replacedTextNode = true;
      }
    });

    if (!replacedTextNode) {
      let slot = el.querySelector(":scope > [data-lang-label]");
      if (!slot) {
        slot = document.createElement("span");
        slot.setAttribute("data-lang-label", "1");
        el.appendChild(slot);
      }
      slot.textContent = " " + value;
    }
  }

  function applyTranslations(root = document, explicitLang = null) {
    const langCode = normalizeLangCode(explicitLang || getSelectedLanguage());
    const dict = getActiveLocaleDictionary(langCode);
    document.documentElement.lang = langCode;
    applyDocumentDirection(langCode);

    const scope = root && root.querySelectorAll ? root : document;
    const nodes = scope.querySelectorAll("[data-i18n], [data-i18n-placeholder]");

    const list = [];
    if (
      scope.nodeType === Node.ELEMENT_NODE &&
      (scope.hasAttribute("data-i18n") || scope.hasAttribute("data-i18n-placeholder"))
    ) {
      list.push(scope);
    }
    nodes.forEach((n) => list.push(n));

    list.forEach((el) => {
      const key = el.getAttribute("data-i18n") || el.getAttribute("data-i18n-placeholder");
      if (!key) return;

      const cleanKey = key.includes(".") ? key.split(".").pop() : key;
      if (Object.prototype.hasOwnProperty.call(dict, cleanKey)) {
        setNodeValue(el, dict[cleanKey]);
      }
    });
  }

  async function setSiteLanguage(langCode) {
    const requested = normalizeLangCode(langCode);
    const result = await loadLocaleScript(requested);
    const finalLang = result.loaded ? requested : DEFAULT_LANG;

    if (!result.loaded && requested !== DEFAULT_LANG) {
      await loadLocaleScript(DEFAULT_LANG);
    }

    try {
      localStorage.setItem(STORAGE_KEY, finalLang);
    } catch (e) {}

    pendingSelection = finalLang;
    document.documentElement.lang = finalLang;
    applyDocumentDirection(finalLang);
    applyTranslations(document, finalLang);
    highlightActiveOption(pendingSelection);

    window.dispatchEvent(
      new CustomEvent("siteLanguageChanged", {
        detail: { lang: finalLang, localeFile: LOCALE_FILES[finalLang] }
      })
    );
  }

  function highlightActiveOption(selectedCode) {
    const current = normalizeLangCode(selectedCode || pendingSelection || getSelectedLanguage());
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

  function createChooserModal() {
    let modal = document.getElementById(MODAL_ID);
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.style.cssText = [
      "display:none",
      "position:fixed",
      "inset:0",
      "background:rgba(0,0,0,0.6)",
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
      "box-shadow:0 20px 40px rgba(0,0,0,0.25)",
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

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        pendingSelection = item.code;
        highlightActiveOption(pendingSelection);
      });

      btnList.appendChild(btn);
    });

    const footerActions = document.createElement("div");
    footerActions.style.cssText = "margin-top:14px;display:flex;gap:8px;flex-shrink:0;";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.textContent = "Save";
    saveBtn.style.cssText = [
      "flex:1",
      "padding:9px 12px",
      "border-radius:10px",
      "border:none",
      "background:#db2777",
      "color:#ffffff",
      "font-size:12px",
      "font-weight:700",
      "cursor:pointer"
    ].join(";");
    saveBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      await setSiteLanguage(pendingSelection || DEFAULT_LANG);
      closeLanguageChooser();
    });

    const skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.textContent = "Skip (English)";
    skipBtn.style.cssText = [
      "flex:1",
      "padding:9px 12px",
      "border-radius:10px",
      "border:1px solid #fbcfe8",
      "background:#fdf2f8",
      "color:#be185d",
      "font-size:12px",
      "font-weight:700",
      "cursor:pointer"
    ].join(";");
    skipBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      pendingSelection = DEFAULT_LANG;
      await setSiteLanguage(DEFAULT_LANG);
      closeLanguageChooser();
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "Close";
    closeBtn.style.cssText = [
      "padding:9px 12px",
      "border-radius:10px",
      "border:none",
      "background:#f5f5f4",
      "color:#57534e",
      "font-size:12px",
      "font-weight:600",
      "cursor:pointer"
    ].join(";");
    closeBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      let saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch (err) {}
      if (!saved) {
        await setSiteLanguage(DEFAULT_LANG);
      }
      closeLanguageChooser();
    });

    footerActions.appendChild(saveBtn);
    footerActions.appendChild(skipBtn);
    footerActions.appendChild(closeBtn);

    card.appendChild(title);
    card.appendChild(btnList);
    card.appendChild(footerActions);
    modal.appendChild(card);

    modal.addEventListener("click", async (e) => {
      if (e.target === modal) {
        let saved = null;
        try {
          saved = localStorage.getItem(STORAGE_KEY);
        } catch (err) {}
        if (!saved) {
          await setSiteLanguage(DEFAULT_LANG);
        }
        closeLanguageChooser();
      }
    });

    (document.body || document.documentElement).appendChild(modal);
    return modal;
  }

  function openLanguageChooser() {
    pendingSelection = getSelectedLanguage();
    const modal = createChooserModal();
    highlightActiveOption(pendingSelection);
    modal.style.display = "flex";
  }

  function closeLanguageChooser() {
    const modal = document.getElementById(MODAL_ID);
    if (modal) modal.style.display = "none";
  }

  function getSiteText(key, fallback = "") {
    const dict = getActiveLocaleDictionary(getSelectedLanguage());
    const cleanKey = String(key || "").includes(".") ? String(key).split(".").pop() : String(key || "");
    return Object.prototype.hasOwnProperty.call(dict, cleanKey) ? dict[cleanKey] : fallback;
  }

  window.LOCALE_FILES = LOCALE_FILES;
  window.DEFAULT_SITE_LANG = DEFAULT_LANG;
  window.getSiteLanguage = getSelectedLanguage;
  window.setSiteLanguage = setSiteLanguage;
  window.applySiteTranslations = applyTranslations;
  window.openLanguageChooser = openLanguageChooser;
  window.closeLanguageChooser = closeLanguageChooser;
  window.openLanguageGate = openLanguageChooser;
  window.getSiteText = getSiteText;

  async function initLanguageSystem() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}

    const activeLang = saved ? normalizeLangCode(saved) : DEFAULT_LANG;
    pendingSelection = activeLang;
    await setSiteLanguage(activeLang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLanguageSystem);
  } else {
    initLanguageSystem();
  }

  const observer = new MutationObserver((mutations) => {
    const activeLang = getSelectedLanguage();
    for (const m of mutations) {
      if (m.type === "childList") {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE && node.id !== MODAL_ID) {
            applyTranslations(node, activeLang);
          }
        });
      }
    }
  });

  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
