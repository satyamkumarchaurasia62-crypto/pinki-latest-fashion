(function () {
  const STORAGE_KEY = "pinki_site_lang";
  const DEFAULT_LANG = "hi";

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
 function getSelectedLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved || document.documentElement.lang || DEFAULT_LANG).toLowerCase();
  }

  function getActiveLocaleDictionary(langCode) {
    if (langCode === "en" && window.PINKI_LOCALE_EN) {
      return window.PINKI_LOCALE_EN;
    }
    if (langCode === "hi" && window.PINKI_LOCALE_HI) {
      return window.PINKI_LOCALE_HI;
    }
    return window.PINKI_LOCALE_HI || window.PINKI_LOCALE_EN || {};
  }

  // चुनी गई भाषा की फ़ाइल (<script src="locales/hi.js"> या locales/en.js) लोड करना
  function loadLocaleScript(langCode) {
    return new Promise((resolve) => {
      const code = (langCode || DEFAULT_LANG).toLowerCase();
      const src = LOCALE_FILES[code] || LOCALE_FILES[DEFAULT_LANG];

      // अगर डिक्शनरी पहले से window पर मौजूद है तो दोबारा लोड न करें
      if ((code === "hi" && window.PINKI_LOCALE_HI) || (code === "en" && window.PINKI_LOCALE_EN)) {
        resolve(getActiveLocaleDictionary(code));
        return;
      }

      const existing = document.querySelector(`script[data-locale-lang="${code}"]`);
      if (existing) {
        existing.addEventListener("load", () => resolve(getActiveLocaleDictionary(code)), { once: true });
        existing.addEventListener("error", () => resolve(getActiveLocaleDictionary(code)), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.setAttribute("data-locale-lang", code);
      script.onload = () => resolve(getActiveLocaleDictionary(code));
      script.onerror = () => resolve(getActiveLocaleDictionary(code));
      document.head.appendChild(script);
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

    // यदि एलिमेंट के अंदर आइकन है, तो सिर्फ़ टेक्स्ट हिस्सा बदलें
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
    const langCode = (explicitLang || getSelectedLanguage()).toLowerCase();
    const dict = getActiveLocaleDictionary(langCode);
    document.documentElement.lang = langCode;

    const scope = root && root.querySelectorAll ? root : document;
    const nodes = scope.querySelectorAll("[data-i18n], [data-i18n-placeholder]");

    const list = [];
    if (scope.nodeType === Node.ELEMENT_NODE && (scope.hasAttribute("data-i18n") || scope.hasAttribute("data-i18n-placeholder"))) {
      list.push(scope);
    }
    nodes.forEach((n) => list.push(n));

    list.forEach((el) => {
      const key = el.getAttribute("data-i18n") || el.getAttribute("data-i18n-placeholder");
      if (!key) return;

      // "section.key" लिखा हो तो आखिरी हिस्सा key के रूप में लें
      const cleanKey = key.includes(".") ? key.split(".").pop() : key;
      if (Object.prototype.hasOwnProperty.call(dict, cleanKey)) {
        setNodeValue(el, dict[cleanKey]);
      }
    });
  }

  async function setSiteLanguage(langCode) {
    const code = (langCode || DEFAULT_LANG).toLowerCase();
    localStorage.setItem(STORAGE_KEY, code);
    await loadLocaleScript(code);
    applyTranslations(document, code);
    window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: code } }));
  }

  async function openLanguageGate() {
    const current = getSelectedLanguage();
    const next = current === "hi" ? "en" : "hi";
    await setSiteLanguage(next);
  }

  function getSiteText(key, fallback = "") {
    const dict = getActiveLocaleDictionary(getSelectedLanguage());
    const cleanKey = String(key || "").includes(".") ? String(key).split(".").pop() : String(key || "");
    return Object.prototype.hasOwnProperty.call(dict, cleanKey) ? dict[cleanKey] : fallback;
  }

  window.getSiteLanguage = getSelectedLanguage;
  window.setSiteLanguage = setSiteLanguage;
  window.applySiteTranslations = applyTranslations;
  window.openLanguageGate = openLanguageGate;
  window.getSiteText = getSiteText;

  // पेज खुलते ही भाषा पहचानना और उसी फ़ाइल से टेक्स्ट प्रिंट करना
  async function initLanguageSystem() {
    const activeLang = getSelectedLanguage();
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, activeLang);
    }
    await loadLocaleScript(activeLang);
    applyTranslations(document, activeLang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLanguageSystem);
  } else {
    initLanguageSystem();
  }

  // डायनामिक रूप से जुड़ने वाले एलिमेंट्स पर भी key के अनुसार टेक्स्ट प्रिंट करना
  const observer = new MutationObserver((mutations) => {
    const activeLang = getSelectedLanguage();
    for (const m of mutations) {
      if (m.type === "childList") {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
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
