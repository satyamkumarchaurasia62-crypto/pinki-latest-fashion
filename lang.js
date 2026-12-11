(function () {
  const STORAGE_KEY = "pinki_site_lang";
  const CACHE_PREFIX = "pinki_tr_cache_v2_";
  const TRANSLATE_API_URL = "https://pinki-latest-fashion.onrender.com/translate";

  const SITE_PAGE_FILES = [
    "account.html",
    "orders.html",
    "about.html",
    "privacy.html",
    "privacy-policy.html",
    "return-policy.html",
    "exchange-policy.html"
  ];

  const INDIAN_LANGUAGES = [
    { code: "hi", name: "हिन्दी (Hindi)", aliases: "hindi hindhi bhasha" },
    { code: "en", name: "English (अंग्रेज़ी)", aliases: "english angrezi" },
    { code: "bn", name: "বাংলা (Bengali / Bangla)", aliases: "bengali bangla kolkata west bengal" },
    { code: "mr", name: "मराठी (Marathi)", aliases: "marathi maharashtra mumbai pune" },
    { code: "te", name: "తెలుగు (Telugu)", aliases: "telugu andhra telangana hyderabad" },
    { code: "ta", name: "தமிழ் (Tamil)", aliases: "tamil chennai tamil nadu" },
    { code: "gu", name: "ગુજરાતી (Gujarati)", aliases: "gujarati gujarat ahmedabad surat" },
    { code: "kn", name: "ಕನ್ನಡ (Kannada)", aliases: "kannada karnataka bengaluru bangalore" },
    { code: "ml", name: "മലയാളം (Malayalam)", aliases: "malayalam kerala" },
    { code: "pa", name: "ਪੰਜਾਬੀ (Punjabi)", aliases: "punjabi punjab chandigarh" },
    { code: "or", name: "ଓଡ଼ିଆ (Odia)", aliases: "odia oriya odisha" },
    { code: "as", name: "অসমীয়া (Assamese)", aliases: "assamese asomiya assam" },
    { code: "ur", name: "اردو (Urdu)", aliases: "urdu" },
    { code: "mai", name: "मैथिली (Maithili)", aliases: "maithili bihar mithila" },
    { code: "bho", name: "भोजपुरी (Bhojpuri)", aliases: "bhojpuri purvanchal bihar up" },
    { code: "raj", name: "राजस्थानी (Rajasthani)", aliases: "rajasthani rajasthan marwari mewari" },
    { code: "awa", name: "अवधी (Awadhi)", aliases: "awadhi lucknow ayodhya" },
    { code: "kok", name: "कोंकणी (Konkani)", aliases: "konkani goa" },
    { code: "mni", name: "ꯃꯩꯇꯩꯂꯣꯟ (Manipuri / Meitei)", aliases: "manipuri meitei manipur" },
    { code: "sat", name: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)", aliases: "santali santhali jharkhand odisha" },
    { code: "ks", name: "कॉशुर / کٲشُر (Kashmiri)", aliases: "kashmiri kashmir" },
    { code: "doi", name: "डोगरी (Dogri)", aliases: "dogri jammu" },
    { code: "bo", name: "བོད་ཡིག (Bodo / Ladakhi)", aliases: "bodo ladakhi ladakh" },
    { code: "ne", name: "नेपाली (Nepali)", aliases: "nepali sikkim darjeeling" },
    { code: "lus", name: "Mizo (Lushai)", aliases: "mizo lushai mizoram" },
    { code: "kha", name: "Khasi (खासी)", aliases: "khasi meghalaya" },
    { code: "grt", name: "Garo (गारो)", aliases: "garo meghalaya" },
    { code: "sa", name: "संस्कृतम् (Sanskrit)", aliases: "sanskrit bharatiya" }
  ];

  const UI_CHROME = {
    hi: {
      gateTitle: "अपनी भाषा चुनें",
      gateSubtitle: "भाषा खोजें या चुनें, फिर आगे बढ़ें।",
      searchPlaceholder: "भाषा खोजें (जैसे Hindi, Tamil, Marathi, Bhojpuri)...",
      noLangFound: "कोई भाषा नहीं मिली।",
      continueBtn: "आगे बढ़ें",
      popupTitle: "Pinki Latest Fashions",
      translatingTitle: "Translating text...",
      translatingDesc: "Updating text for your chosen language. Please wait...",
      doneTitle: "Text Updated",
      doneDesc: "All visible text has been updated.",
      okayProceed: "Okay, आगे बढ़ें"
    },
    en: {
      gateTitle: "Choose Your Language",
      gateSubtitle: "Search or select a language to continue.",
      searchPlaceholder: "Search language (e.g. Hindi, Tamil, Marathi, Punjabi)...",
      noLangFound: "No matching language found.",
      continueBtn: "Continue",
      popupTitle: "Pinki Latest Fashions",
      translatingTitle: "Translating text...",
      translatingDesc: "Updating text for your chosen language. Please wait...",
      doneTitle: "Text Updated",
      doneDesc: "All visible text has been updated.",
      okayProceed: "Okay, आगे बढ़ें"
    }
  };

  let isApplyingTranslations = false;
  let activeTranslationPromise = null;
  window.__translationInProgress = false;

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Jab tak text translate/update ho raha ho, tab tak link navigation aur window.open block
  document.addEventListener(
    "click",
    function (e) {
      if (!window.__translationInProgress) return;
      const target = e.target;
      if (target && target.closest && target.closest("#blocking-text-update-popup")) return;
      const link = target && target.closest ? target.closest("a") : null;
      if (link) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  (function lockWindowOpenDuringTranslation() {
    if (window.__pinkiWindowOpenLocked) return;
    window.__pinkiWindowOpenLocked = true;
    const origOpen = window.open.bind(window);
    window.open = function (...args) {
      if (window.__translationInProgress) return null;
      return origOpen(...args);
    };
  })();

  function getSavedLang() {
    return localStorage.getItem(STORAGE_KEY) || null;
  }

  function getChromePack(code) {
    return UI_CHROME[code] || UI_CHROME.en;
  }

  function getLangCache(langCode) {
    try {
      return JSON.parse(localStorage.getItem(CACHE_PREFIX + langCode) || "{}");
    } catch (e) {
      return {};
    }
  }

  function saveLangCache(langCode, cacheObj) {
    try {
      localStorage.setItem(CACHE_PREFIX + langCode, JSON.stringify(cacheObj));
    } catch (e) {}
  }

  function getLanguageNameByCode(code) {
    const found = INDIAN_LANGUAGES.find((l) => l.code === code);
    return found ? found.name : code;
  }

  function shouldSkipText(text) {
    const t = String(text || "").trim();
    if (!t || t.length < 2) return true;
    if (/^[\d\s₹$.,:\%+\-/()#*@!^&=]+$/.test(t)) return true;
    if (/^(ORD-|GRP-)\d+/i.test(t)) return true;
    if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(t)) return true;
    if (/^\+?\d[\d\s-]{7,}$/.test(t)) return true;
    if (t === "Pinki Latest Fashions" || t === "pinkilatestfashions.in") return true;
    return false;
  }

  function collectVisibleTextNodesFromRoot(rootNode, resultArr) {
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (
          parent.closest("#lang-gate-backdrop") ||
          parent.closest("#blocking-text-update-popup")
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        const tag = parent.tagName;
        if (["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "SELECT", "OPTION"].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (shouldSkipText(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let current;
    while ((current = walker.nextNode())) {
      resultArr.push(current);
    }
  }

  function extractTextsFromHtmlString(htmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, "text/html");
    const found = new Set();

    if (doc.body) {
      const textNodes = [];
      collectVisibleTextNodesFromRoot(doc.body, textNodes);
      textNodes.forEach((node) => {
        const val = node.nodeValue.trim();
        if (val && !shouldSkipText(val)) {
          found.add(val);
        }
      });

      doc.body.querySelectorAll("[placeholder], [title]").forEach((el) => {
        if (el.placeholder && !shouldSkipText(el.placeholder)) {
          found.add(el.placeholder.trim());
        }
        if (el.title && !shouldSkipText(el.title)) {
          found.add(el.title.trim());
        }
      });
    }

    return Array.from(found);
  }

  async function requestBatchTranslationsWithProgress(targetLang, textsToTranslate, onProgress) {
    if (!Array.isArray(textsToTranslate) || textsToTranslate.length === 0) return {};

    const chunkSize = 12;
    const mergedMap = {};
    const totalChunks = Math.ceil(textsToTranslate.length / chunkSize);

    for (let i = 0; i < textsToTranslate.length; i += chunkSize) {
      const batchIndex = Math.floor(i / chunkSize) + 1;
      if (typeof onProgress === "function") {
        onProgress(batchIndex, totalChunks);
      }

      const chunk = textsToTranslate.slice(i, i + chunkSize);
      let attempt = 0;
      const maxRetries = 3;

      while (attempt <= maxRetries) {
        const res = await fetch(TRANSLATE_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetLang,
            languageName: getLanguageNameByCode(targetLang),
            texts: chunk
          })
        });

        const data = await res.json().catch(() => ({}));
        console.log("[LANG.JS /translate RESPONSE]:", res.status, data);

        if (res.status === 429 && attempt < maxRetries) {
          attempt += 1;
          const waitMs = 2000 * attempt;
          const descEl = document.getElementById("blk-tr-desc");
          if (descEl && window.__translationInProgress) {
            descEl.innerText = `Rate limit pause (${attempt}/${maxRetries})... Waiting ${waitMs / 1000}s.`;
          }
          await sleep(waitMs);
          continue;
        }

        if (!res.ok || !data.success) {
          throw new Error(data.error || `Translate API status ${res.status}`);
        }

        if (Array.isArray(data.translations)) {
          chunk.forEach((srcText, idx) => {
            const out = data.translations[idx];
            if (typeof out === "string" && out.trim()) {
              mergedMap[srcText] = out.trim();
            }
          });
        }
        break;
      }

      if (i + chunkSize < textsToTranslate.length) {
        await sleep(1000);
      }
    }

    return mergedMap;
  }

  async function preTranslateAllSiteFiles(langCode, onFileProgress) {
    const cache = getLangCache(langCode);
    const allMissingTexts = new Set();

    for (let i = 0; i < SITE_PAGE_FILES.length; i++) {
      const fileUrl = SITE_PAGE_FILES[i];
      if (typeof onFileProgress === "function") {
        onFileProgress(i + 1, SITE_PAGE_FILES.length, fileUrl);
      }

      try {
        const res = await fetch(fileUrl, { cache: "no-cache" });
        if (!res.ok) continue;
        const htmlText = await res.text();
        const texts = extractTextsFromHtmlString(htmlText);
        texts.forEach((t) => {
          if (!cache[t] && !shouldSkipText(t)) {
            allMissingTexts.add(t);
          }
        });
      } catch (e) {
        // Agar koi file maujood na ho to skip karke aage badhein
      }
    }

    const missingArr = Array.from(allMissingTexts);
    if (missingArr.length > 0) {
      const translatedMap = await requestBatchTranslationsWithProgress(
        langCode,
        missingArr,
        (batchIdx, totalBatches) => {
          const descEl = document.getElementById("blk-tr-desc");
          if (descEl && window.__translationInProgress) {
            descEl.innerText = `Updating all site files (${batchIdx}/${totalBatches})... Please wait.`;
          }
        }
      );

      let updated = false;
      Object.keys(translatedMap).forEach((src) => {
        cache[src] = translatedMap[src];
        updated = true;
      });
      if (updated) {
        saveLangCache(langCode, cache);
      }
    }
  }

  function ensureBlockingUpdatePopup() {
    let modal = document.getElementById("blocking-text-update-popup");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "blocking-text-update-popup";
    modal.style.cssText = `
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(4px);
      z-index: 2147483647;
      justify-content: center;
      align-items: center;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;

    modal.innerHTML = `
      <div style="background:#ffffff; border-radius:20px; width:100%; max-width:360px; padding:24px; box-shadow:0 20px 45px rgba(0,0,0,0.3); text-align:center; box-sizing:border-box;">
        <div id="blk-tr-spinner" style="width:46px; height:46px; margin:0 auto 14px; border:4px solid #fce7f3; border-top-color:#db2777; border-radius:50%; animation:blkTrSpin 0.8s linear infinite;"></div>
        <h3 id="blk-tr-title" style="margin:0 0 8px; font-size:18px; font-weight:700; color:#1c1917;">Translating text...</h3>
        <p id="blk-tr-desc" style="margin:0 0 20px; font-size:13px; color:#57534e; line-height:1.5;">Updating text for your chosen language. Please wait...</p>
        <button id="blk-tr-ok-btn" type="button" style="display:none; width:100%; padding:11px 16px; border:none; background:#db2777; color:#ffffff; border-radius:12px; font-size:14px; font-weight:700; cursor:pointer;">Okay, आगे बढ़ें</button>
      </div>
      <style>
        @keyframes blkTrSpin { to { transform: rotate(360deg); } }
      </style>
    `;

    document.body.appendChild(modal);
    return modal;
  }

  window.getSiteLanguage = function () {
    return getSavedLang() || "en";
  };

  window.getAvailableIndianLanguages = function () {
    return INDIAN_LANGUAGES;
  };

  window.getSiteText = function (key, fallback = "") {
    const langCode = getSavedLang() || "en";
    const cache = getLangCache(langCode);
    const lookupKey = fallback || key;
    if (cache[lookupKey]) return cache[lookupKey];
    return fallback || key;
  };

  window.getLocalizedOrderStatus = function (statusKey, fallback = "") {
    const langCode = getSavedLang() || "en";
    const cache = getLangCache(langCode);
    const text = fallback || statusKey;
    return cache[text] || text;
  };

  window.applySiteTranslations = async function (rootNode = document) {
    if (activeTranslationPromise) {
      return activeTranslationPromise;
    }

    activeTranslationPromise = (async () => {
      isApplyingTranslations = true;
      try {
        const langCode = getSavedLang() || "en";
        document.documentElement.lang = langCode;

        const scope = rootNode && typeof rootNode.querySelectorAll === "function" ? rootNode : document;
        const rootEl = scope === document ? document.body : scope;
        if (!rootEl) return;

        const cache = getLangCache(langCode);
        const textNodes = [];
        collectVisibleTextNodesFromRoot(rootEl, textNodes);

        const attrTargets = [];
        rootEl.querySelectorAll("[placeholder], [title]").forEach((el) => {
          if (
            el.closest("#lang-gate-backdrop") ||
            el.closest("#blocking-text-update-popup")
          ) {
            return;
          }
          if (el.placeholder && !shouldSkipText(el.placeholder)) {
            attrTargets.push({ el, attr: "placeholder", val: el.placeholder.trim() });
          }
          if (el.title && !shouldSkipText(el.title)) {
            attrTargets.push({ el, attr: "title", val: el.title.trim() });
          }
        });

        const pendingSet = new Set();

        textNodes.forEach((node) => {
          const original = node.nodeValue.trim();
          if (cache[original]) {
            if (node.nodeValue.trim() !== cache[original]) {
              node.nodeValue = node.nodeValue.replace(original, cache[original]);
            }
          } else if (!shouldSkipText(original)) {
            pendingSet.add(original);
          }
        });

        attrTargets.forEach((item) => {
          if (cache[item.val]) {
            item.el[item.attr] = cache[item.val];
          } else {
            pendingSet.add(item.val);
          }
        });

        const pendingTexts = Array.from(pendingSet);
        if (pendingTexts.length > 0) {
          const translatedMap = await requestBatchTranslationsWithProgress(
            langCode,
            pendingTexts,
            (currentBatch, totalBatches) => {
              const descEl = document.getElementById("blk-tr-desc");
              if (descEl && window.__translationInProgress) {
                descEl.innerText = `Updating text (${currentBatch}/${totalBatches})... Please wait.`;
              }
            }
          );
          let updated = false;
          Object.keys(translatedMap).forEach((src) => {
            cache[src] = translatedMap[src];
            updated = true;
          });
          if (updated) {
            saveLangCache(langCode, cache);
          }

          textNodes.forEach((node) => {
            const original = node.nodeValue.trim();
            if (cache[original] && node.nodeValue.trim() !== cache[original]) {
              node.nodeValue = node.nodeValue.replace(original, cache[original]);
            }
          });

          attrTargets.forEach((item) => {
            if (cache[item.val]) {
              item.el[item.attr] = cache[item.val];
            }
          });
        }
      } catch (err) {
        console.error("applySiteTranslations error:", err);
      } finally {
        isApplyingTranslations = false;
        activeTranslationPromise = null;
      }
    })();

    return activeTranslationPromise;
  };

  async function waitForLayoutAndDomTextUpdate(langCode, descEl) {
    const cache = getLangCache(langCode);

    await window.applySiteTranslations(document);

    window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: langCode } }));
    await new Promise((r) => setTimeout(r, 400));

    const rootEl = document.body;
    if (rootEl) {
      const leftoverNodes = [];
      collectVisibleTextNodesFromRoot(rootEl, leftoverNodes);
      const needsSecondPass = leftoverNodes.some((node) => {
        const orig = node.nodeValue.trim();
        return cache[orig] && node.nodeValue.trim() !== cache[orig];
      });

      if (needsSecondPass) {
        await window.applySiteTranslations(document);
      }
    }

    await preTranslateAllSiteFiles(langCode, (idx, total, fileName) => {
      if (descEl && window.__translationInProgress) {
        descEl.innerText = `Scanning & translating site files (${idx}/${total}): ${fileName}...`;
      }
    });

    await new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });
  }

  async function setSavedLangWithBlockingPopup(code, onProceed) {
    const langCode = String(code || "en").trim().toLowerCase();
    localStorage.setItem(STORAGE_KEY, langCode);
    document.documentElement.lang = langCode;

    const modal = ensureBlockingUpdatePopup();
    const spinner = document.getElementById("blk-tr-spinner");
    const titleEl = document.getElementById("blk-tr-title");
    const descEl = document.getElementById("blk-tr-desc");
    const okBtn = document.getElementById("blk-tr-ok-btn");
    const pack = getChromePack(langCode);

    window.__translationInProgress = true;
    spinner.style.display = "block";
    okBtn.style.display = "none";
    titleEl.innerText = pack.translatingTitle;
    descEl.innerText = pack.translatingDesc;
    modal.style.display = "flex";

    try {
      await waitForLayoutAndDomTextUpdate(langCode, descEl);
    } catch (err) {
      console.error("Language apply error:", err);
    } finally {
      window.__translationInProgress = false;
      const cache = getLangCache(langCode);
      spinner.style.display = "none";
      titleEl.innerText = cache[pack.doneTitle] || pack.doneTitle;
      descEl.innerText = cache[pack.doneDesc] || pack.doneDesc;
      okBtn.innerText = cache[pack.okayProceed] || pack.okayProceed;
      okBtn.style.display = "block";

      okBtn.onclick = () => {
        modal.style.display = "none";
        if (typeof onProceed === "function") {
          onProceed();
        }
      };
    }
  }

  window.showSitePopup = function (keyOrText, type = "info") {
    const langCode = getSavedLang() || "en";
    const cache = getLangCache(langCode);
    const text = cache[keyOrText] || keyOrText;
    const title = getChromePack(langCode).popupTitle || "Pinki Latest Fashions";

    const existingOverlay = document.getElementById("customPopupOverlay");
    if (existingOverlay) {
      const titleEl = document.getElementById("customPopupTitle");
      const msgEl = document.getElementById("customPopupMessage");
      const iconEl = document.getElementById("customPopupIcon");
      const okBtn = document.getElementById("customPopupOkBtn");

      if (titleEl) titleEl.innerText = title;
      if (msgEl) msgEl.innerText = text;
      if (iconEl) {
        if (type === "error") {
          iconEl.style.background = "#fee2e2";
          iconEl.style.color = "#dc2626";
          iconEl.innerText = "✕";
        } else if (type === "success") {
          iconEl.style.background = "#dcfce7";
          iconEl.style.color = "#16a34a";
          iconEl.innerText = "✓";
        } else {
          iconEl.style.background = "#fce7f3";
          iconEl.style.color = "#db2777";
          iconEl.innerText = "!";
        }
      }

      return new Promise((resolve) => {
        existingOverlay.style.display = "flex";
        if (okBtn) {
          okBtn.onclick = () => {
            existingOverlay.style.display = "none";
            resolve(true);
          };
        } else {
          resolve(true);
        }
      });
    }

    alert(`${title}\n\n${text}`);
    return Promise.resolve(true);
  };

  window.openLanguageGate = function (onProceedCallback) {
    if (document.getElementById("lang-gate-backdrop")) return;

    let selectedCode = getSavedLang() || "hi";

    const backdrop = document.createElement("div");
    backdrop.id = "lang-gate-backdrop";
    backdrop.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(4px);
      z-index: 2147483647;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;

    const card = document.createElement("div");
    card.style.cssText = `
      width: 100%;
      max-width: 410px;
      max-height: 86vh;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border-radius: 18px;
      padding: 22px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
      box-sizing: border-box;
    `;

    const title = document.createElement("h3");
    title.style.cssText = "margin: 0 0 4px; font-size: 20px; font-weight: 700; color: #1c1917; text-align: center;";

    const subtitle = document.createElement("p");
    subtitle.style.cssText = "margin: 0 0 14px; font-size: 13px; color: #57534e; text-align: center;";

    const searchInput = document.createElement("input");
    searchInput.type = "text";
    searchInput.style.cssText = `
      width: 100%;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #d6d3d1;
      background: #fafaf9;
      font-size: 14px;
      color: #1c1917;
      margin-bottom: 12px;
      box-sizing: border-box;
      outline: none;
    `;

    const listContainer = document.createElement("div");
    listContainer.style.cssText = `
      flex: 1;
      overflow-y: auto;
      max-height: 260px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 16px;
      padding-right: 2px;
    `;

    const continueBtn = document.createElement("button");
    continueBtn.type = "button";
    continueBtn.style.cssText = `
      width: 100%;
      padding: 12px 16px;
      border: none;
      border-radius: 12px;
      background: #db2777;
      color: #ffffff;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
    `;

    function applyPackTexts() {
      const pack = getChromePack(selectedCode);
      title.innerText = pack.gateTitle;
      subtitle.innerText = pack.gateSubtitle;
      searchInput.placeholder = pack.searchPlaceholder;
      continueBtn.innerText = pack.continueBtn;
    }

    function renderFilteredList() {
      const q = searchInput.value.trim().toLowerCase();
      const pack = getChromePack(selectedCode);
      listContainer.innerHTML = "";

      const filtered = INDIAN_LANGUAGES.filter((item) => {
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          item.aliases.toLowerCase().includes(q)
        );
      });

      if (!filtered.length) {
        const emptyMsg = document.createElement("div");
        emptyMsg.style.cssText = "padding: 16px; text-align: center; font-size: 13px; color: #78716c;";
        emptyMsg.innerText = pack.noLangFound || "No matching language found.";
        listContainer.appendChild(emptyMsg);
        return;
      }

      filtered.forEach((item) => {
        const isSelected = item.code === selectedCode;
        const rowBtn = document.createElement("button");
        rowBtn.type = "button";
        rowBtn.style.cssText = `
          width: 100%;
          padding: 10px 12px;
          border-radius: 10px;
          border: ${isSelected ? "2px solid #db2777" : "1px solid #e7e5e4"};
          background: ${isSelected ? "#fdf2f8" : "#ffffff"};
          color: ${isSelected ? "#9d174d" : "#1c1917"};
          font-size: 14px;
          font-weight: ${isSelected ? "700" : "500"};
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          text-align: left;
          box-sizing: border-box;
        `;

        const labelSpan = document.createElement("span");
        labelSpan.innerText = item.name;

        const tagSpan = document.createElement("span");
        tagSpan.style.cssText = "font-size: 11px; opacity: 0.75; font-weight: 600;";
        tagSpan.innerText = item.code;

        rowBtn.appendChild(labelSpan);
        rowBtn.appendChild(tagSpan);

        rowBtn.onclick = () => {
          selectedCode = item.code;
          applyPackTexts();
          renderFilteredList();
        };

        listContainer.appendChild(rowBtn);
      });
    }

    searchInput.oninput = renderFilteredList;

    continueBtn.onclick = async () => {
      backdrop.remove();
      await setSavedLangWithBlockingPopup(selectedCode, onProceedCallback);
    };

    applyPackTexts();
    renderFilteredList();

    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(searchInput);
    card.appendChild(listContainer);
    card.appendChild(continueBtn);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  };

  // Refresh par automatic translation/popup nahi chalega; sirf first-time user par gate khulega
  window.addEventListener("DOMContentLoaded", () => {
    const existingLang = getSavedLang();
    if (existingLang) {
      document.documentElement.lang = existingLang;
      return;
    }

    window.openLanguageGate();
  });
})();
