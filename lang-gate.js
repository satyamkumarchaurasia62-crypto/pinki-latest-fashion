(function () {
  const STORAGE_KEY = "pinki_site_lang";

  // मुख्य पॉपअप मैसेज (अन्य भाषाओं के लिए English fallback अपने आप काम करेगा)
  const COMMON_MESSAGES = {
    hi: {
      gateTitle: "अपनी भाषा चुनें",
      gateSubtitle: "आगे बढ़ने के लिए कृपया अपनी पसंदीदा भाषा चुनें।",
      continueBtn: "आगे बढ़ें",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "कृपया वैध ईमेल पता दर्ज करें।",
        wrongPassword: "गलत पासवर्ड दर्ज किया गया है।",
        otpSent: "OTP सफलतापूर्वक भेज दिया गया है!",
        serverError: "सर्वर से कनेक्ट करने में त्रुटि आई।"
      }
    },
    en: {
      gateTitle: "Choose Your Language",
      gateSubtitle: "Please select your preferred language to continue.",
      continueBtn: "Continue",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "Please enter a valid email address.",
        wrongPassword: "Incorrect password entered.",
        otpSent: "OTP has been sent successfully!",
        serverError: "Failed to connect to the server."
      }
    },
    bn: {
      gateTitle: "আপনার ভাষা নির্বাচন করুন",
      gateSubtitle: "এগিয়ে যেতে অনুগ্রহ করে আপনার পছন্দের ভাষা বেছে নিন।",
      continueBtn: "এগিয়ে যান",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "অনুগ্রহ করে একটি সঠিক ইমেল ঠিকানা দিন।",
        wrongPassword: "ভুল পাসওয়ার্ড দেওয়া হয়েছে।",
        otpSent: "OTP সফলভাবে পাঠানো হয়েছে!",
        serverError: "সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।"
      }
    },
    mr: {
      gateTitle: "तुमची भाषा निवडा",
      gateSubtitle: "पुढे जाण्यासाठी कृपया तुमची पसंतीची भाषा निवडा.",
      continueBtn: "पुढे चला",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "कृपया योग्य ईमेल पत्ता टाका.",
        wrongPassword: "चुकीचा पासवर्ड टाकला आहे.",
        otpSent: "OTP यशस्वीरित्या पाठवला आहे!",
        serverError: "सर्व्हरशी कनेक्ट करताना त्रुटी आली."
      }
    },
    ta: {
      gateTitle: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
      gateSubtitle: "தொடர உங்கள் விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்.",
      continueBtn: "தொடரவும்",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
        wrongPassword: "தவறான கடவுச்சொல் உள்ளிடப்பட்டுள்ளது.",
        otpSent: "OTP வெற்றிகரமாக அனுப்பப்பட்டது!",
        serverError: "சர்வருடன் இணைப்பதில் பிழை ஏற்பட்டது."
      }
    },
    te: {
      gateTitle: "మీ భాషను ఎంచుకోండి",
      gateSubtitle: "కొనసాగించడానికి దయచేసి మీకు ఇష్టమైన భాషను ఎంచుకోండి.",
      continueBtn: "కొనసాగించండి",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "దయచేసి సరైన ఇమెయిల్ చిరునామాను నమోదు చేయండి.",
        wrongPassword: "తప్పు పాస్‌వర్డ్ నమోదు చేయబడింది.",
        otpSent: "OTP విజయవంతంగా పంపబడింది!",
        serverError: "సర్వర్‌కు కనెక్ట్ చేయడంలో లోపం ఏర్పడింది."
      }
    },
    gu: {
      gateTitle: "તમારી ભાષા પસંદ કરો",
      gateSubtitle: "આગળ વધવા માટે કૃપા કરીને તમારી પસંદગીની ભાષા પસંદ કરો.",
      continueBtn: "આગળ વધો",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "કૃપા કરીને માન્ય ઇમેઇલ સરનામું દાખલ કરો.",
        wrongPassword: "ખોટો પાસવર્ડ દાખલ કર્યો છે.",
        otpSent: "OTP સફળતાપૂર્વક મોકલવામાં આવ્યો છે!",
        serverError: "સર્વર સાથે કનેક્ટ કરવામાં ભૂલ આવી."
      }
    },
    kn: {
      gateTitle: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      gateSubtitle: "ಮುಂದುವರಿಯಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆರಿಸಿ.",
      continueBtn: "ಮುಂದುವರಿಸಿ",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.",
        wrongPassword: "ತಪ್ಪಾದ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಲಾಗಿದೆ.",
        otpSent: "OTP ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ!",
        serverError: "ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸುವಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ."
      }
    },
    ml: {
      gateTitle: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
      gateSubtitle: "തുടരുന്നതിന് ദയവായി നിങ്ങളുടെ ഇഷ്ടഭാഷ തിരഞ്ഞെടുക്കുക.",
      continueBtn: "തുടരുക",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "ദയവായി സാധുവായ ഇമെയിൽ വിലാസം നൽകുക.",
        wrongPassword: "തെറ്റായ പാസ്‌വേഡ് നൽകിയിരിക്കുന്നു.",
        otpSent: "OTP വിജയകരമായി അയച്ചു!",
        serverError: "സെർവറിലേക്ക് കണക്റ്റുചെയ്യുന്നതിൽ പിശക് സംഭവിച്ചു."
      }
    },
    pa: {
      gateTitle: "ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ",
      gateSubtitle: "ਅੱਗੇ ਵਧਣ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ।",
      continueBtn: "ਜਾਰੀ ਰੱਖੋ",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਈਮੇਲ ਪਤਾ ਦਰਜ ਕਰੋ।",
        wrongPassword: "ਗ਼ਲਤ ਪਾਸਵਰਡ ਦਰਜ ਕੀਤਾ ਗਿਆ ਹੈ।",
        otpSent: "OTP ਸਫ਼ਲਤਾਪੂਰਵਕ ਭੇਜ ਦਿੱਤਾ ਗਿਆ ਹੈ!",
        serverError: "ਸਰਵਰ ਨਾਲ ਕਨੈਕਟ ਕਰਨ ਵਿੱਚ ਤਰੁੱਟੀ ਆਈ।"
      }
    },
    or: {
      gateTitle: "ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ",
      gateSubtitle: "ଆଗକୁ ବଢ଼ିବା ପାଇଁ ଦୟାକରି ଆପଣଙ୍କ ପସନ୍ଦର ଭାଷା ବାଛନ୍ତୁ।",
      continueBtn: "ଆଗକୁ ବଢ଼ନ୍ତୁ",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "ଦୟାକରି ଏକ ବ valid ଳିକ ଇମେଲ୍ ଠିକଣା ପ୍ରବେଶ କରନ୍ତୁ।",
        wrongPassword: "ଭୁଲ୍ ପାସୱାର୍ଡ ପ୍ରବେଶ କରାଯାଇଛି।",
        otpSent: "OTP ସଫଳତାର ସହିତ ପଠାଯାଇଛି!",
        serverError: "ସର୍ଭର ସହିତ ସଂଯୋଗ କରିବାରେ ତ୍ରୁଟି ଘଟିଛି।"
      }
    },
    as: {
      gateTitle: "আপোনাৰ ভাষা বাছনি কৰক",
      gateSubtitle: "আগবাঢ়িবলৈ অনুগ্ৰহ কৰি আপোনাৰ পছন্দৰ ভাষা বাছনি কৰক।",
      continueBtn: "আগবাঢ়ক",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "অনুগ্ৰহ কৰি এক শুদ্ধ ইমেইল ঠিকনা দিয়ক।",
        wrongPassword: "ভুল পাছৱৰ্ড দিয়া হৈছে।",
        otpSent: "OTP সফলতাৰে পঠিওৱা হ'ল!",
        serverError: "ছাৰ্ভাৰৰ সৈতে সংযোগ কৰোঁতে ত্ৰুটি ঘটিল।"
      }
    },
    ur: {
      gateTitle: "اپنی زبان منتخب کریں",
      gateSubtitle: "آگے بڑھنے کے لیے براہ کرم اپنی پسندیدہ زبان منتخب کریں۔",
      continueBtn: "جاری رکھیں",
      popupTitle: "Pinki Latest Fashions",
      messages: {
        invalidEmail: "براہ کرم درست ای میل پتہ درج کریں۔",
        wrongPassword: "غلط پاس ورڈ درج کیا گیا ہے۔",
        otpSent: "OTP کامیابی کے ساتھ بھیج دیا گیا ہے!",
        serverError: "سرور سے منسلک ہونے میں خرابی پیش آئی۔"
      }
    }
  };

  // राज्य / केंद्र शासित प्रदेश के अनुसार भाषा tags की सूची
  const STATE_LANGUAGES = [
    { state: "Andhra Pradesh", langs: [{ code: "te", label: "తెలుగు (Telugu)" }, { code: "ur", label: "اردو (Urdu)" }] },
    { state: "Arunachal Pradesh", langs: [{ code: "en", label: "English" }, { code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Assam", langs: [{ code: "as", label: "অসমীয়া (Assamese)" }, { code: "bn", label: "বাংলা (Bengali)" }, { code: "bo", label: "བོད་ཡིག (Bodo)" }] },
    { state: "Bihar", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }, { code: "mai", label: "मैथिली (Maithili)" }, { code: "ur", label: "اردو (Urdu)" }] },
    { state: "Chhattisgarh", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Goa", langs: [{ code: "kok", label: "कोंकणी (Konkani)" }, { code: "mr", label: "मराठी (Marathi)" }] },
    { state: "Gujarat", langs: [{ code: "gu", label: "ગુજરાતી (Gujarati)" }] },
    { state: "Haryana", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Himachal Pradesh", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Jharkhand", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }, { code: "sat", label: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)" }] },
    { state: "Karnataka", langs: [{ code: "kn", label: "ಕನ್ನಡ (Kannada)" }] },
    { state: "Kerala", langs: [{ code: "ml", label: "മലയാളം (Malayalam)" }] },
    { state: "Madhya Pradesh", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Maharashtra", langs: [{ code: "mr", label: "मराठी (Marathi)" }] },
    { state: "Manipur", langs: [{ code: "mni", label: "ꯃꯩꯇꯩꯂꯣꯟ (Manipuri)" }] },
    { state: "Meghalaya", langs: [{ code: "en", label: "English" }, { code: "kha", label: "Khasi" }, { code: "grt", label: "Garo" }] },
    { state: "Mizoram", langs: [{ code: "lus", label: "Mizo" }, { code: "en", label: "English" }] },
    { state: "Nagaland", langs: [{ code: "en", label: "English" }] },
    { state: "Odisha", langs: [{ code: "or", label: "ଓଡ଼ିଆ (Odia)" }] },
    { state: "Punjab", langs: [{ code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" }] },
    { state: "Rajasthan", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Sikkim", langs: [{ code: "ne", label: "नेपाली (Nepali)" }, { code: "en", label: "English" }] },
    { state: "Tamil Nadu", langs: [{ code: "ta", label: "தமிழ் (Tamil)" }] },
    { state: "Telangana", langs: [{ code: "te", label: "తెలుగు (Telugu)" }, { code: "ur", label: "اردو (Urdu)" }] },
    { state: "Tripura", langs: [{ code: "bn", label: "বাংলা (Bengali)" }, { code: "en", label: "English" }] },
    { state: "Uttar Pradesh", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }, { code: "ur", label: "اردو (Urdu)" }] },
    { state: "Uttarakhand", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "West Bengal", langs: [{ code: "bn", label: "বাংলা (Bengali)" }, { code: "ne", label: "नेपाली (Nepali)" }] },
    { state: "Andaman and Nicobar Islands", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }, { code: "en", label: "English" }, { code: "bn", label: "বাংলা (Bengali)" }, { code: "ta", label: "தமிழ் (Tamil)" }] },
    { state: "Chandigarh", langs: [{ code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" }, { code: "hi", label: "हिन्दी (Hindi)" }, { code: "en", label: "English" }] },
    { state: "Dadra and Nagar Haveli and Daman and Diu", langs: [{ code: "gu", label: "ગુજરાતી (Gujarati)" }, { code: "mr", label: "मराठी (Marathi)" }] },
    { state: "Delhi", langs: [{ code: "hi", label: "हिन्दी (Hindi)" }, { code: "en", label: "English" }, { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" }, { code: "ur", label: "اردو (Urdu)" }] },
    { state: "Jammu and Kashmir", langs: [{ code: "ks", label: "कॉशुर / کٲشُر (Kashmiri)" }, { code: "ur", label: "اردو (Urdu)" }, { code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Ladakh", langs: [{ code: "bo", label: "ལ་དྭགས་སྐད་ (Ladakhi)" }, { code: "hi", label: "हिन्दी (Hindi)" }] },
    { state: "Lakshadweep", langs: [{ code: "ml", label: "മലയാളം (Malayalam)" }] },
    { state: "Puducherry", langs: [{ code: "ta", label: "தமிழ் (Tamil)" }, { code: "en", label: "English" }] }
  ];

  // सभी unique language tags की सूची
  const ALL_LANGUAGE_TAGS = [
    { code: "hi", label: "हिन्दी (Hindi)" },
    { code: "en", label: "English" },
    { code: "bn", label: "বাংলা (Bengali)" },
    { code: "mr", label: "मराठी (Marathi)" },
    { code: "te", label: "తెలుగు (Telugu)" },
    { code: "ta", label: "தமிழ் (Tamil)" },
    { code: "gu", label: "ગુજરાતી (Gujarati)" },
    { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
    { code: "ml", label: "മലയാളം (Malayalam)" },
    { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" },
    { code: "or", label: "ଓଡ଼ିଆ (Odia)" },
    { code: "as", label: "অসমীয়া (Assamese)" },
    { code: "ur", label: "اردو (Urdu)" },
    { code: "ne", label: "नेपाली (Nepali)" },
    { code: "mai", label: "मैथिली (Maithili)" },
    { code: "kok", label: "कोंकणी (Konkani)" },
    { code: "mni", label: "ꯃꯩꯇꯩꯂꯣꯟ (Manipuri)" },
    { code: "sat", label: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)" },
    { code: "ks", label: "कॉशुर / کٲشُر (Kashmiri)" },
    { code: "bo", label: "བོད་ཡིག / ལ་དྭགས་སྐད་ (Bodo / Ladakhi)" },
    { code: "lus", label: "Mizo" },
    { code: "kha", label: "Khasi" },
    { code: "grt", label: "Garo" }
  ];

  function getLangPack(code) {
    return COMMON_MESSAGES[code] || COMMON_MESSAGES.en;
  }

  function getSavedLang() {
    return localStorage.getItem(STORAGE_KEY) || null;
  }

  function setSavedLang(code) {
    localStorage.setItem(STORAGE_KEY, code);
    document.documentElement.lang = code;
    window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: code } }));
  }

  window.getSiteLanguage = function () {
    return getSavedLang() || "hi";
  };

  window.getStateLanguagesList = function () {
    return STATE_LANGUAGES;
  };

  window.getAllLanguageTags = function () {
    return ALL_LANGUAGE_TAGS;
  };

  // चुनी हुई भाषा (या English fallback) के अनुसार पॉपअप दिखाने वाला फ़ंक्शन
  window.showSitePopup = function (keyOrText, type = "info") {
    const langCode = getSavedLang() || "hi";
    const pack = getLangPack(langCode);
    const text = (pack.messages && pack.messages[keyOrText]) || COMMON_MESSAGES.en.messages[keyOrText] || keyOrText;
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

    let selectedLang = getSavedLang() || "hi";
    let selectedState = "";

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
      max-width: 400px;
      max-height: 88vh;
      overflow-y: auto;
      background: #ffffff;
      border-radius: 18px;
      padding: 24px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
      text-align: center;
    `;

    const title = document.createElement("h3");
    title.style.cssText = "margin: 0 0 6px; font-size: 20px; font-weight: 700; color: #1c1917;";

    const subtitle = document.createElement("p");
    subtitle.style.cssText = "margin: 0 0 14px; font-size: 14px; color: #57534e;";

    // राज्य चुनने का विकल्प
    const stateSelect = document.createElement("select");
    stateSelect.style.cssText = `
      width: 100%;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #d6d3d1;
      background: #fafaf9;
      font-size: 14px;
      color: #1c1917;
      margin-bottom: 12px;
    `;
    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.innerText = "All States / सभी भाषाएं";
    stateSelect.appendChild(defaultOpt);

    STATE_LANGUAGES.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.state;
      opt.innerText = item.state;
      stateSelect.appendChild(opt);
    });

    const langSelect = document.createElement("select");
    langSelect.style.cssText = `
      width: 100%;
      padding: 11px 12px;
      border-radius: 10px;
      border: 2px solid #db2777;
      background: #fdf2f8;
      font-size: 14px;
      font-weight: 600;
      color: #831843;
      margin-bottom: 18px;
    `;

    function populateLanguageDropdown() {
      langSelect.innerHTML = "";
      let listToShow = ALL_LANGUAGE_TAGS;

      if (selectedState) {
        const found = STATE_LANGUAGES.find((s) => s.state === selectedState);
        if (found && found.langs.length) {
          listToShow = found.langs;
        }
      }

      listToShow.forEach((langItem) => {
        const opt = document.createElement("option");
        opt.value = langItem.code;
        opt.innerText = `${langItem.label} [${langItem.code}]`;
        if (langItem.code === selectedLang) {
          opt.selected = true;
        }
        langSelect.appendChild(opt);
      });

      if (!listToShow.some((item) => item.code === selectedLang)) {
        selectedLang = listToShow[0].code;
        langSelect.value = selectedLang;
      }

      const pack = getLangPack(selectedLang);
      title.innerText = pack.gateTitle;
      subtitle.innerText = pack.gateSubtitle;
      continueBtn.innerText = pack.continueBtn;
    }

    stateSelect.onchange = () => {
      selectedState = stateSelect.value;
      populateLanguageDropdown();
    };

    langSelect.onchange = () => {
      selectedLang = langSelect.value;
      const pack = getLangPack(selectedLang);
      title.innerText = pack.gateTitle;
      subtitle.innerText = pack.gateSubtitle;
      continueBtn.innerText = pack.continueBtn;
    };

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

    continueBtn.onclick = () => {
      setSavedLang(selectedLang);
      backdrop.remove();
    };

    populateLanguageDropdown();
    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(stateSelect);
    card.appendChild(langSelect);
    card.appendChild(continueBtn);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  };

  window.addEventListener("DOMContentLoaded", () => {
    const existingLang = getSavedLang();
    if (existingLang) {
      document.documentElement.lang = existingLang;
    } else {
      window.openLanguageGate();
    }
  });
})();
