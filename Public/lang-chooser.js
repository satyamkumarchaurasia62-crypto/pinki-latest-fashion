(function () {
  const STORAGE_KEY = "pinki_site_lang";
  const MODAL_ID = "pinki-lang-chooser-modal";

  const LANGUAGES = [
    { code: "hi", label: "हिंदी (Hindi)", badge: "HI" },
    { code: "en", label: "English", badge: "EN" }
  ];

  function getCurrentLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved || document.documentElement.lang || "hi").toLowerCase();
  }

  async function notifyLangRouter(langCode) {
    const normalized = (langCode || "hi").toLowerCase();
    localStorage.setItem(STORAGE_KEY, normalized);

    if (typeof window.setSiteLanguage === "function") {
      await window.setSiteLanguage(normalized);
    } else {
      document.documentElement.lang = normalized;
      window.dispatchEvent(new CustomEvent("siteLanguageChanged", { detail: { lang: normalized } }));
    }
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
      "z-index:999999",
      "align-items:center",
      "justify-content:center",
      "padding:16px"
    ].join(";");

    const card = document.createElement("div");
    card.style.cssText = [
      "background:#ffffff",
      "border-radius:20px",
      "width:100%",
      "max-width:340px",
      "padding:22px",
      "box-shadow:0 20px 40px rgba(0,0,0,0.2)",
      "text-align:center",
      "font-family:inherit"
    ].join(";");

    const title = document.createElement("h3");
    title.textContent = "Choose Language / भाषा चुनें";
    title.style.cssText = "margin:0 0 14px;font-size:17px;font-weight:700;color:#1c1917;";

    const btnList = document.createElement("div");
    btnList.style.cssText = "display:flex;flex-direction:column;gap:10px;";

    LANGUAGES.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-lang-option", item.code);
      btn.style.cssText = [
        "width:100%",
        "padding:11px 14px",
        "border-radius:12px",
        "border:1px solid #e7e5e4",
        "background:#fafaf9",
        "color:#1c1917",
        "font-size:14px",
        "font-weight:600",
        "cursor:pointer",
        "display:flex",
        "align-items:center",
        "justify-content:space-between"
      ].join(";");

      btn.innerHTML = `<span>${item.label}</span><span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#fce7f3;color:#be185d;font-weight:700;">${item.badge}</span>`;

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
      "cursor:pointer"
    ].join(";");
    closeBtn.addEventListener("click", closeLanguageChooser);

    card.appendChild(title);
    card.appendChild(btnList);
    card.appendChild(closeBtn);
    modal.appendChild(card);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLanguageChooser();
    });

    document.body.appendChild(modal);
    return modal;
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

  window.chooseSiteLanguage = chooseLanguage;
  window.openLanguageChooser = openLanguageChooser;
  window.closeLanguageChooser = closeLanguageChooser;
  window.openLanguageGate = openLanguageChooser;

  // पहली बार विज़िट करने पर अपने आप सामने लाएं
  window.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      openLanguageChooser();
    }
  });
})();
