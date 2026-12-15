(function () {
  const TRANSLATE_API_URL = "https://pinki-latest-fashion.onrender.com/translate";
  const CACHE_PREFIX = "pinki_tr_cache_v2_";
  const LANG_KEYS = ["pinki_site_lang", "pinki_selected_lang"];

  const LANG_NAMES = {
    hi: "हिन्दी (Hindi)",
    en: "English (अंग्रेज़ी)",
    bn: "বাংলা (Bengali / Bangla)",
    mr: "मराठी (Marathi)",
    te: "తెలుగు (Telugu)",
    ta: "தமிழ் (Tamil)",
    gu: "ગુજરાતી (Gujarati)",
    kn: "ಕನ್ನಡ (Kannada)",
    ml: "മലയാളം (Malayalam)",
    pa: "ਪੰਜਾਬੀ (Punjabi)",
    or: "ଓଡ଼ିଆ (Odia)",
    as: "অসমীয়া (Assamese)",
    ur: "اردو (Urdu)",
    mai: "मैथिली (Maithili)",
    bho: "भोजपुरी (Bhojpuri)",
    raj: "राजस्थानी (Rajasthani)",
    awa: "अवधी (Awadhi)",
    kok: "कोंकणी (Konkani)",
    mni: "ꯃꯩꯇꯩꯂꯣꯟ (Manipuri / Meitei)",
    sat: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)",
    ks: "कॉशुर / کٲشُر (Kashmiri)",
    doi: "डोगरी (Dogri)",
    bo: "བོད་ཡིག (Bodo / Ladakhi)",
    ne: "नेपाली (Nepali)",
    lus: "Mizo (Lushai)",
    kha: "Khasi (खासी)",
    grt: "Garo (गारो)",
    sa: "संस्कृतम् (Sanskrit)"
  };

  function getActiveLang() {
    for (const k of LANG_KEYS) {
      const v = localStorage.getItem(k);
      if (v && v.trim()) return v.trim().toLowerCase();
    }
    const htmlLang = document.documentElement.getAttribute("lang");
    return htmlLang && htmlLang.trim() ? htmlLang.trim().toLowerCase() : "en";
  }

  function getCache(lang) {
    try {
      return JSON.parse(localStorage.getItem(CACHE_PREFIX + lang) || "{}");
    } catch (e) {
      return {};
    }
  }

  function saveCache(lang, obj) {
    try {
      localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(obj));
    } catch (e) {}
  }

  function shouldSkip(text) {
    const t = String(text || "").trim();
    if (!t || t.length < 2) return true;
    if (/^[\d\s₹$.,:\%+\-/()#*@!^&=]+$/.test(t)) return true;
    if (/^\+?\d[\d\s-]{7,}$/.test(t)) return true;
    return false;
  }

  async function callTranslateApiBatch(targetLang, texts) {
    if (!texts.length) return {};
    const outMap = {};
    const chunkSize = 12;

    for (let i = 0; i < texts.length; i += chunkSize) {
      const chunk = texts.slice(i, i + chunkSize);
      const res = await fetch(TRANSLATE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetLang,
          languageName: LANG_NAMES[targetLang] || targetLang,
          texts: chunk
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.translations)) {
        chunk.forEach((src, idx) => {
          if (typeof data.translations[idx] === "string" && data.translations[idx].trim()) {
            outMap[src] = data.translations[idx].trim();
          }
        });
      }
    }
    return outMap;
  }

  async function translateElements(elements, lang) {
    const items = [];
    const missing = new Set();

    elements.forEach((el) => {
      if (!el) return;
      if (el.dataset.langs2Busy === "1") return;
      if (!el.dataset.rawSrc) {
        el.dataset.rawSrc = (el.textContent || "").trim();
      }
      const src = el.dataset.rawSrc;
      if (shouldSkip(src)) return;

      if (lang === "en") {
        if ((el.textContent || "").trim() !== src) {
          el.dataset.langs2Busy = "1";
          el.textContent = src;
          setTimeout(() => { delete el.dataset.langs2Busy; }, 0);
        }
        return;
      }

      items.push({ el, src });
    });

    if (lang === "en" || !items.length) return;

    const cache = getCache(lang);
    items.forEach(({ src }) => {
      if (!cache[src]) missing.add(src);
    });

    if (missing.size > 0) {
      const fetched = await callTranslateApiBatch(lang, Array.from(missing));
      Object.assign(cache, fetched);
      saveCache(lang, cache);
    }

    items.forEach(({ el, src }) => {
      if (cache[src] && (el.textContent || "").trim() !== cache[src]) {
        el.dataset.langs2Busy = "1";
        el.textContent = cache[src];
        setTimeout(() => { delete el.dataset.langs2Busy; }, 0);
      }
    });
  }

  // 1. Sirf Products (#product-grid)
  window.translateOnlyProducts = async function (langOverride = null) {
    const lang = (langOverride || getActiveLang()).toLowerCase();
    const grid = document.getElementById("product-grid");
    if (!grid) return;
    const targets = grid.querySelectorAll("h3, p, span, label, button");
    await translateElements(targets, lang);
  };

  // 2. Sirf Review Box (.public-rating-box aur #publicReviewsList ke andar ka text)
  window.translateOnlyReviews = async function (langOverride = null) {
    const lang = (langOverride || getActiveLang()).toLowerCase();
    const reviewBoxTargets = [
      ...document.querySelectorAll(".public-rating-box span, .public-rating-box div"),
      ...document.querySelectorAll("#publicReviewsList p, #publicReviewsList span")
    ];
    await translateElements(reviewBoxTargets, lang);
  };

  // Dono (Products + Reviews) ko ek saath silent trigger karein
  window.translateProductsAndReviewsOnly = async function (langOverride = null) {
    const lang = (langOverride || getActiveLang()).toLowerCase();
    await Promise.all([
      window.translateOnlyProducts(lang),
      window.translateOnlyReviews(lang)
    ]);
  };

  window.addEventListener("siteLanguageChanged", function (e) {
    const nextLang = (e && e.detail && e.detail.lang) || getActiveLang();
    window.translateProductsAndReviewsOnly(nextLang);
  });

  document.addEventListener("DOMContentLoaded", function () {
    const grid = document.getElementById("product-grid");
    const reviewsList = document.getElementById("publicReviewsList");

    if (grid && typeof MutationObserver !== "undefined") {
      let pTimer = null;
      new MutationObserver(() => {
        clearTimeout(pTimer);
        pTimer = setTimeout(() => window.translateOnlyProducts(), 60);
      }).observe(grid, { childList: true, subtree: true });
    }

    if (reviewsList && typeof MutationObserver !== "undefined") {
      let rTimer = null;
      new MutationObserver(() => {
        clearTimeout(rTimer);
        rTimer = setTimeout(() => window.translateOnlyReviews(), 60);
      }).observe(reviewsList, { childList: true, subtree: true });
    }

    setTimeout(() => window.translateProductsAndReviewsOnly(), 150);
  });
})();
