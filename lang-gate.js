(function () {
  const STORAGE_KEY = "pinki_site_lang";
  const CACHE_PREFIX = "pinki_tr_cache_v1_";
  const TRANSLATE_API_URL = "https://pinki-latest-fashion.onrender.com";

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
    { code: "grt", name: "Garo (गारो)", aliases: "garo meghalaya" }
  ];

  const SITE_DICTIONARY = {
    hi: {
      gateTitle: "अपनी भाषा चुनें",
      gateSubtitle: "भाषा खोजें या चुनें, फिर आगे बढ़ें।",
      searchPlaceholder: "भाषा का नाम लिखें (जैसे Hindi, Tamil, Marathi, Punjabi)...",
      noLangFound: "कोई भाषा नहीं मिली।",
      continueBtn: "आगे बढ़ें",
      popupTitle: "Pinki Latest Fashions",
      texts: {
        brand_name: "Pinki Latest Fashions",
        btn_change_lang: "भाषा बदलें",
        btn_sign_in: "साइन इन करें",
        btn_sign_up: "अकाउंट बनाएं",
        btn_send_otp: "OTP भेजें",
        btn_verify: "वेरीफाई करें",
        btn_create_account: "मेरा अकाउंट बनाएं",
        btn_google: "Google से जारी रखें",
        btn_send_email_otp: "ईमेल पर OTP भेजें",
        btn_update_password: "पासवर्ड अपडेट करें",
        btn_edit_details: "विवरण बदलें",
        btn_save_changes: "बदलाव सेव करें",
        btn_cancel: "रद्द करें",
        btn_go_home: "होमपेज / शॉप पर जाएं",
        btn_my_orders: "मेरे ऑर्डर",
        btn_logout: "लॉग आउट",
        btn_ok: "ठीक है",
        title_login: "वापस स्वागत है",
        subtitle_login: "साइन इन करने के लिए अपनी जानकारी दर्ज करें",
        title_signup: "अकाउंट बनाएं",
        subtitle_signup: "आज ही Pinki Latest Fashion से जुड़ें!",
        title_reset_password: "पासवर्ड रीसेट करें",
        subtitle_reset_password: "पासवर्ड रीसेट करने का तरीका चुनें।",
        title_dashboard: "मेरा डैशबोर्ड",
        subtitle_dashboard: "वापसी पर स्वागत है! अपना अकाउंट और ऑर्डर मैनेज करें",
        label_email: "ईमेल पता",
        label_password: "पासवर्ड",
        label_fullname: "पूरा नाम *",
        label_phone: "मोबाइल नंबर (10 अंक) *",
        label_create_password: "पासवर्ड बनाएं *",
        label_security_question: "सुरक्षा प्रश्न *",
        label_security_answer: "आपका उत्तर *",
        label_address: "मकान नं. / फ़्लैट / गली / लैंडमार्क *",
        label_pincode: "पिनकोड *",
        label_state: "राज्य *",
        label_registered_email: "रजिस्टर्ड ईमेल पता",
        label_reset_method: "रीसेट करने का तरीका *",
        label_select_question: "अपना सुरक्षा प्रश्न चुनें",
        label_enter_email_otp: "6-अंकों का ईमेल OTP दर्ज करें",
        label_new_password: "नया पासवर्ड",
        label_name_short: "नाम",
        label_email_short: "ईमेल",
        label_phone_short: "फ़ोन",
        label_address_short: "पता",
        label_district_state: "ज़िला / राज्य",
        label_full_address: "पूरा पता *",
        link_forgot_password: "पासवर्ड भूल गए?",
        link_back_signin: "← साइन इन पर वापस जाएं",
        link_privacy: "प्राइवेसी पॉलिसी",
        text_no_account: "अकाउंट नहीं है?",
        text_have_account: "पहले से अकाउंट है?",
        ph_email: "example@mail.com",
        ph_phone: "9876543210",
        opt_q_pet: "आपके पहले पालतू जानवर का नाम क्या था?",
        opt_q_school: "आपके पहले स्कूल का नाम क्या था?",
        opt_q_city: "आपका जन्म किस शहर में हुआ था?",
        opt_method_question: "सुरक्षा प्रश्न",
        opt_method_otp: "ईमेल OTP",
        opt_select_state: "राज्य चुनें",
        status_placed: "ऑर्डर प्लेस हो गया",
        status_packed: "ऑर्डर पैक हो रहा है",
        status_shipped: "ऑर्डर शिप हो गया है",
        status_out_for_delivery: "डिलीवरी के लिए निकल गया है",
        status_delivered: "डिलीवर हो गया",
        status_cancelled: "ऑर्डर रद्द कर दिया गया"
      },
      messages: {
        invalidEmail: "कृपया वैध ईमेल पता दर्ज करें।",
        invalidPhone: "कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।",
        wrongPassword: "गलत पासवर्ड दर्ज किया गया है।",
        otpSent: "OTP सफलतापूर्वक भेज दिया गया है!",
        otpVerified: "OTP सफलतापूर्वक वेरीफाई हो गया!",
        invalidOtp: "गलत OTP दर्ज किया गया है।",
        serverError: "सर्वर से कनेक्ट करने में त्रुटि आई।",
        emailExists: "यह ईमेल पहले से रजिस्टर्ड है! कृपया सीधे लॉगिन करें।",
        phoneExists: "यह मोबाइल नंबर पहले से किसी अन्य अकाउंट से रजिस्टर्ड है!",
        googleAuthFailed: "Google साइन-इन पूरा नहीं हो सका।",
        verifyEmailFirst: "कृपया पहले अपने ईमेल को OTP से वेरीफाई करें।",
        verifyPhoneFirst: "कृपया पहले SMS OTP से अपना मोबाइल नंबर वेरीफाई करें।",
        accountNotFound: "डेटाबेस में अकाउंट नहीं मिला।",
        wrongSecurityAnswer: "सुरक्षा प्रश्न का उत्तर गलत है।",
        passwordUpdated: "पासवर्ड सफलतापूर्वक अपडेट कर दिया गया है!",
        profileUpdated: "विवरण सफलतापूर्वक अपडेट हो गया!",
        sessionExpired: "निष्क्रियता के कारण आपको स्वचालित रूप से लॉग आउट कर दिया गया है।"
      }
    },
    en: {
      gateTitle: "Choose Your Language",
      gateSubtitle: "Search or select a language to continue.",
      searchPlaceholder: "Search language (e.g. Hindi, Tamil, Marathi, Punjabi)...",
      noLangFound: "No matching language found.",
      continueBtn: "Continue",
      popupTitle: "Pinki Latest Fashions",
      texts: {
        brand_name: "Pinki Latest Fashions",
        btn_change_lang: "Change Language",
        btn_sign_in: "Sign In",
        btn_sign_up: "Sign Up",
        btn_send_otp: "Send OTP",
        btn_verify: "Verify",
        btn_create_account: "Create My Account",
        btn_google: "Continue with Google",
        btn_send_email_otp: "Send OTP to Email",
        btn_update_password: "Update Password",
        btn_edit_details: "Edit Details",
        btn_save_changes: "Save Changes",
        btn_cancel: "Cancel",
        btn_go_home: "Go to Homepage / Shop",
        btn_my_orders: "My Orders",
        btn_logout: "Log Out",
        btn_ok: "OK",
        title_login: "Welcome Back",
        subtitle_login: "Please enter your details to sign in",
        title_signup: "Create Account",
        subtitle_signup: "Join Pinki Latest Fashion today!",
        title_reset_password: "Reset Password",
        subtitle_reset_password: "Choose your preferred method to reset password.",
        title_dashboard: "My Dashboard",
        subtitle_dashboard: "Welcome back! Manage your account & orders",
        label_email: "Email Address",
        label_password: "Password",
        label_fullname: "Full Name *",
        label_phone: "Mobile Number (10 Digits) *",
        label_create_password: "Create Password *",
        label_security_question: "Security Question *",
        label_security_answer: "Your Answer *",
        label_address: "House No. / Flat / Street / Landmark *",
        label_pincode: "Pincode *",
        label_state: "State *",
        label_registered_email: "Registered Email Address",
        label_reset_method: "Reset Method *",
        label_select_question: "Select Your Security Question",
        label_enter_email_otp: "Enter 6-Digit Email OTP",
        label_new_password: "New Password",
        label_name_short: "Name",
        label_email_short: "Email",
        label_phone_short: "Phone",
        label_address_short: "Address",
        label_district_state: "District / State",
        label_full_address: "Full Address *",
        link_forgot_password: "Forgot Password?",
        link_back_signin: "← Back to Sign In",
        link_privacy: "Privacy Policy",
        text_no_account: "Don't have an account?",
        text_have_account: "Already have an account?",
        ph_email: "example@mail.com",
        ph_phone: "9876543210",
        opt_q_pet: "What was the name of your first pet?",
        opt_q_school: "What was the name of your first school?",
        opt_q_city: "What city were you born in?",
        opt_method_question: "Security Question",
        opt_method_otp: "Email OTP",
        opt_select_state: "Select State",
        status_placed: "Order Placed",
        status_packed: "Order Packed",
        status_shipped: "Order Shipped",
        status_out_for_delivery: "Out for Delivery",
        status_delivered: "Delivered",
        status_cancelled: "Order Cancelled"
      },
      messages: {
        invalidEmail: "Please enter a valid email address.",
        invalidPhone: "Please enter a valid 10-digit mobile number.",
        wrongPassword: "Incorrect password entered.",
        otpSent: "OTP has been sent successfully!",
        otpVerified: "OTP verified successfully!",
        invalidOtp: "Invalid OTP entered.",
        serverError: "Failed to connect to the server.",
        emailExists: "This email is already registered! Please log in directly.",
        phoneExists: "This mobile number is already registered with another account!",
        googleAuthFailed: "Google Sign-In could not be completed.",
        verifyEmailFirst: "Please verify your email with OTP first.",
        verifyPhoneFirst: "Please verify your mobile number with SMS OTP first.",
        accountNotFound: "Account not found in database.",
        wrongSecurityAnswer: "Incorrect security answer.",
        passwordUpdated: "Password updated successfully!",
        profileUpdated: "Details successfully updated!",
        sessionExpired: "You have been automatically logged out due to inactivity."
      }
    }
  };

  let isApplyingTranslations = false;

  function getSavedLang() {
    return localStorage.getItem(STORAGE_KEY) || null;
  }

  function getPack(code) {
    return SITE_DICTIONARY[code] || SITE_DICTIONARY.en;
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
    if (t === "Pinki Latest Fashions") return true;
    return false;
  }

  async function requestBatchTranslations(targetLang, textsToTranslate) {
    if (!textsToTranslate.length) return {};
    if (!TRANSLATE_API_URL || TRANSLATE_API_URL.includes("YOUR-RENDER-SERVICE-URL")) {
      return {};
    }

    const res = await fetch(TRANSLATE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetLang,
        languageName: getLanguageNameByCode(targetLang),
        texts: textsToTranslate
      })
    });

    if (!res.ok) {
      throw new Error("Translation API failed with status " + res.status);
    }

    const data = await res.json();
    const resultMap = {};
    if (Array.isArray(data.translations)) {
      textsToTranslate.forEach((srcText, idx) => {
        if (typeof data.translations[idx] === "string" && data.translations[idx].trim()) {
          resultMap[srcText] = data.translations[idx].trim();
        }
      });
    }
    return resultMap;
  }

  function collectVisibleTextNodes(rootNode, resultArr) {
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest("#lang-gate-backdrop")) return NodeFilter.FILTER_REJECT;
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

  window.getSiteLanguage = function () {
    return getSavedLang() || "hi";
  };

  window.getAvailableIndianLanguages = function () {
    return INDIAN_LANGUAGES;
  };

  window.getSiteText = function (key, fallback = "") {
    const langCode = getSavedLang() || "hi";
    const pack = getPack(langCode);
    if (pack.texts && pack.texts[key]) return pack.texts[key];
    if (SITE_DICTIONARY.en.texts && SITE_DICTIONARY.en.texts[key]) return SITE_DICTIONARY.en.texts[key];
    return fallback || key;
  };

  window.getLocalizedOrderStatus = function (statusKey, fallback = "") {
    if (!statusKey) return fallback;
    const normalized = String(statusKey).trim().toLowerCase().replace(/\s+/g, "_");
    const prefixed = normalized.startsWith("status_") ? normalized : `status_${normalized}`;
    return window.getSiteText(prefixed, fallback || statusKey);
  };

  window.applySiteTranslations = async function (rootNode = document) {
    if (isApplyingTranslations) return;
    isApplyingTranslations = true;

    try {
      const langCode = getSavedLang() || "hi";
      document.documentElement.lang = langCode;

      const scope = rootNode && typeof rootNode.querySelectorAll === "function" ? rootNode : document;

      // 1. Apply dictionary keys first (fast & instant for hi/en)
      scope.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (!key) return;
        const translated = window.getSiteText(key, el.textContent.trim());
        if (el.textContent !== translated) {
          el.textContent = translated;
        }
      });

      scope.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (!key) return;
        const translated = window.getSiteText(key, el.placeholder || "");
        if (el.placeholder !== translated) {
          el.placeholder = translated;
        }
      });

      scope.querySelectorAll("[data-i18n-title]").forEach((el) => {
        const key = el.getAttribute("data-i18n-title");
        if (!key) return;
        const translated = window.getSiteText(key, el.title || "");
        if (el.title !== translated) {
          el.title = translated;
        }
      });

      // 2. For any language (including all 28 Indian languages), use cache + backend /translate
      const cache = getLangCache(langCode);
      const textNodes = [];
      collectVisibleTextNodes(scope === document ? document.body : scope, textNodes);

      const pendingSet = new Set();
      textNodes.forEach((node) => {
        const original = node.nodeValue.trim();
        if (cache[original]) {
          if (node.nodeValue !== cache[original]) {
            node.nodeValue = node.nodeValue.replace(original, cache[original]);
          }
        } else if (!shouldSkipText(original)) {
          pendingSet.add(original);
        }
      });

      const pendingTexts = Array.from(pendingSet);
      if (pendingTexts.length > 0) {
        try {
          const translatedMap = await requestBatchTranslations(langCode, pendingTexts);
          let updatedCache = false;
          Object.keys(translatedMap).forEach((src) => {
            cache[src] = translatedMap[src];
            updatedCache = true;
          });
          if (updatedCache) {
            saveLangCache(langCode, cache);
          }

          textNodes.forEach((node) => {
            const original = node.nodeValue.trim();
            if (cache[original] && node.nodeValue !== cache[original]) {
              node.nodeValue = node.nodeValue.replace(original, cache[original]);
            }
          });
        } catch (err) {
          console.warn("Translation sync skipped:", err.message);
        }
      }
    } finally {
      isApplyingTranslations = false;
    }
  };

  function setSavedLang(code) {
    localStorage.setItem(STORAGE_KEY, code);
    window.applySiteTranslations(document);
    window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: code } }));
  }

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
      const pack = getPack(selectedCode);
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
    window.applySiteTranslations(document);

    const observer = new MutationObserver((mutations) => {
      if (isApplyingTranslations) return;
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length > 0) {
          window.applySiteTranslations(document);
          break;
        }
      }
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    if (!existingLang) {
      window.openLanguageGate();
    }
  });
})();
