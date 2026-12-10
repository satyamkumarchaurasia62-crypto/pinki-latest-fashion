(function () {
  const STORAGE_KEY = "pinki_site_lang";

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
    { code: "awa", name: "अवधी (Awadhi)", aliases: "awadhi avadhi lucknow ayodhya" },
    { code: "kok", name: "कोंकणी (Konkani)", aliases: "konkani goa" },
    { code: "mni", name: "ꯃꯩꯇꯩꯂꯣꯟ (Manipuri / Meitei)", aliases: "manipuri meitei manipur" },
    { code: "sat", name: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)", aliases: "santali santhali jharkhand odisha" },
    { code: "ks", name: "कॉशुर / کٲشُر (Kashmiri)", aliases: "kashmiri kashmir" },
    { code: "doi", name: "डोगरी (Dogri)", aliases: "dogri jammu" },
    { code: "bo", name: "བོད་ཡིག (Bodo / Ladakhi)", aliases: "bodo ladakhi ladakh" },
    { code: "ne", name: "नेपाली (Nepali)", aliases: "nepali sikkim darjeeling" },
    { code: "lus", name: "Mizo (Lushai)", aliases: "mizo lushai mizoram" },
    { code: "kha", name: "Khasi (खासी)", aliases: "khasi meghalaya" },
    { code: "grt", name: "Garo (गारो)", aliases: "garo meghalaya" }
  ];

  // Har text, popup aur order status ke liye central dictionary
  const SITE_DICTIONARY = {
    hi: {
      gateTitle: "अपनी भाषा चुनें",
      gateSubtitle: "भाषा खोजें या चुनें, फिर आगे बढ़ें।",
      searchPlaceholder: "भाषा का नाम लिखें (जैसे Hindi, Tamil, Marathi, Punjabi)...",
      continueBtn: "आगे बढ़ें",
      popupTitle: "Pinki Latest Fashions",
      texts: {
        brand_name: "Pinki Latest Fashions",
        btn_sign_in: "साइन इन करें",
        btn_sign_up: "अकाउंट बनाएं",
        btn_send_otp: "OTP भेजें",
        btn_verify: "वेरीफाई करें",
        btn_my_orders: "मेरे ऑर्डर",
        btn_logout: "लॉग आउट",
        status_placed: "ऑर्डर प्लेस हो गया",
        status_packed: "ऑर्डर पैक हो रहा है",
        status_shipped: "ऑर्डर शिप हो गया है",
        status_out_for_delivery: "डिलीवरी के लिए निकल गया है",
        status_delivered: "डिलीवर हो गया",
        status_cancelled: "ऑर्डर रद्द कर दिया गया"
      },
      messages: {
        invalidEmail: "कृपया वैध ईमेल पता दर्ज करें।",
        wrongPassword: "गलत पासवर्ड दर्ज किया गया है।",
        otpSent: "OTP सफलतापूर्वक भेज दिया गया है!",
        otpVerified: "OTP सफलतापूर्वक वेरीफाई हो गया!",
        serverError: "सर्वर से कनेक्ट करने में त्रुटि आई।"
      }
    },
    en: {
      gateTitle: "Choose Your Language",
      gateSubtitle: "Search or select a language to continue.",
      searchPlaceholder: "Search language (e.g. Hindi, Tamil, Marathi, Punjabi)...",
      continueBtn: "Continue",
      popupTitle: "Pinki Latest Fashions",
      texts: {
        brand_name: "Pinki Latest Fashions",
        btn_sign_in: "Sign In",
        btn_sign_up: "Sign Up",
        btn_send_otp: "Send OTP",
        btn_verify: "Verify",
        btn_my_orders: "My Orders",
        btn_logout: "Log Out",
        status_placed: "Order Placed",
        status_packed: "Order Packed",
        status_shipped: "Order Shipped",
        status_out_for_delivery: "Out for Delivery",
        status_delivered: "Delivered",
        status_cancelled: "Order Cancelled"
      },
      messages: {
        invalidEmail: "Please enter a valid email address.",
        wrongPassword: "Incorrect password entered.",
        otpSent: "OTP has been sent successfully!",
        otpVerified: "OTP verified successfully!",
        serverError: "Failed to connect to the server."
      }
    }
  };

  function getSavedLang() {
    return localStorage.getItem(STORAGE_KEY) || null;
  }

  function getPack(code) {
    return SITE_DICTIONARY[code] || SITE_DICTIONARY.en;
  }

  // Kisi bhi text key ko active bhasha mein laane ka helper
  window.getSiteText = function (key, fallback = "") {
    const langCode = getSavedLang() || "hi";
    const pack = getPack(langCode);
    if (pack.texts && pack.texts[key]) return pack.texts[key];
    if (SITE_DICTIONARY.en.texts && SITE_DICTIONARY.en.texts[key]) return SITE_DICTIONARY.en.texts[key];
    return fallback || key;
  };

  // Order status key (jaise "shipped" ya "status_shipped") ko user ki bhasha mein badalne ka helper
  window.getLocalizedOrderStatus = function (statusKey, fallback = "") {
    if (!statusKey) return fallback;
    const normalized = String(statusKey).trim().toLowerCase().replace(/\s+/g, "_");
    const prefixed = normalized.startsWith("status_") ? normalized : `status_${normalized}`;
    return window.getSiteText(prefixed, fallback || statusKey);
  };

  // HTML elements par data-i18n="key" lagane par unka text apne aap update ho jayega
  window.applySiteTranslations = function () {
    const langCode = getSavedLang() || "hi";
    document.documentElement.lang = langCode;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      const translated = window.getSiteText(key, el.textContent.trim());
      el.textContent = translated;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (!key) return;
      el.placeholder = window.getSiteText(key, el.placeholder || "");
    });
  };

  function setSavedLang(code) {
    localStorage.setItem(STORAGE_KEY, code);
    window.applySiteTranslations();
    window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: code } }));
  }

  window.getSiteLanguage = function () {
    return getSavedLang() || "hi";
  };

  window.getAvailableIndianLanguages = function () {
    return INDIAN_LANGUAGES;
  };

  // Custom popup aur messages ko active bhasha mein dikhane ka function
  window.showSitePopup = function (keyOrText, type = "info") {
    const langCode = getSavedLang() || "hi";
    const pack = getPack(langCode);
    const text =
      (pack.messages && pack.messages[keyOrText]) ||
      (SITE_DICTIONARY.en.messages && SITE_DICTIONARY.en.messages[keyOrText]) ||
      keyOrText;
    const title = pack.popupTitle || "Pinki Latest Fashions";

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

  window.openLanguageGate = function () {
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
      const pack = getPack(selectedCode);
      title.innerText = pack.gateTitle;
      subtitle.innerText = pack.gateSubtitle;
      searchInput.placeholder = pack.searchPlaceholder;
      continueBtn.innerText = pack.continueBtn;
    }

    function renderFilteredList() {
      const q = searchInput.value.trim().toLowerCase();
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
        emptyMsg.innerText = "कोई भाषा नहीं मिली।";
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

    continueBtn.onclick = () => {
      setSavedLang(selectedCode);
      backdrop.remove();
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

  window.addEventListener("DOMContentLoaded", () => {
    const existingLang = getSavedLang();
    window.applySiteTranslations();
    if (!existingLang) {
      window.openLanguageGate();
    }
  });
})();
