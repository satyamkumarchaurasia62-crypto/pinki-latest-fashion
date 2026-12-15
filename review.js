// नई Firebase Config (Pinki Latest Fashions के लिए)
var firebaseConfig = window.firebaseConfig || {
  apiKey: "AIzaSyCZusA-DD8Tgz1Ak3GYT7zxFcqIvomDgj0",
  authDomain: "auth.pinkilatestfashions.in",
  projectId: "pinki-latest-fashions",
  storageBucket: "pinki-latest-fashions.firebasestorage.app",
  messagingSenderId: "668264461811",
  appId: "1:668264461811:web:d51468e474750e69634e86",
  measurementId: "G-21HR2KLRJY"
};

// एरर से बचने के लिए चेक: अगर पहले से कनेक्ट नहीं है, तभी कनेक्ट करो
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
window.db = firebase.firestore();

// review.js - Public Ratings, Multi-Angle Camera Photos & Image Zoom System

const REVIEW_SERVER_URL = "https://pinki-latest-fashion.onrender.com";

let selectedRating = 5;
let currentReviewOrderId = "";
let currentReviewProductId = "";

// 1. Sirf Fixed Keywords / Form (#ratingModal) ke liye main lang.js
function triggerFormTranslations(scopeNode = document) {
  if (typeof window.applySiteTranslations === "function") {
    setTimeout(() => {
      window.applySiteTranslations(scopeNode);
    }, 80);
  }
}

// 2. Sirf Public Reviews (.public-rating-box aur #publicReviewsList) ke liye langs2.js
function triggerPublicReviewsLangs2(langOverride = null) {
  if (typeof window.translateOnlyReviews === "function") {
    setTimeout(() => {
      window.translateOnlyReviews(langOverride);
    }, 80);
  }
}

function tRev(key, fallback = "") {
  if (typeof window.getSiteText === "function") {
    return window.getSiteText(key, fallback);
  }
  return fallback || key;
}

async function revAlert(keyOrText, title = "Pinki Latest Fashion", type = "info", fallbackText = "") {
  if (typeof window.showSitePopup === "function") {
    const isKey = !fallbackText && /^[a-zA-Z0-9_]+$/.test(keyOrText);
    return window.showSitePopup(isKey ? keyOrText : (fallbackText || keyOrText), type);
  }
  if (typeof window.showAlert === "function") {
    return window.showAlert(fallbackText || keyOrText, title, type);
  }
  alert(fallbackText || keyOrText);
  return true;
}

function fallbackAsciiText(input, fallback = "Good product") {
  if (!input || typeof input !== "string") return fallback;
  const cleaned = input.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned || fallback;
}

// Kisi bhi bhasha ke text ko English mein translate karne ka function (for clean DB storage)
async function translateToEnglish(text, fallbackLabel = "Good product") {
  const trimmed = (text || "").trim();
  if (!trimmed) return fallbackLabel;

  if (/^[\x20-\x7E]+$/.test(trimmed)) {
    return trimmed;
  }

  const sourceLang = typeof window.getSiteLanguage === "function" ? window.getSiteLanguage() : "autodetect";
  const langPair = `${sourceLang || "autodetect"}|en`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=${encodeURIComponent(langPair)}`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const translated = data?.responseData?.translatedText;
      if (translated && typeof translated === "string") {
        const cleanTranslated = translated.trim();
        if (cleanTranslated && !/^QUERY LENGTH LIMIT EXCEEDED/i.test(cleanTranslated)) {
          return cleanTranslated;
        }
      }
    }
  } catch (err) {
    console.warn("Direct translation fallback:", err);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const serverRes = await fetch(`${REVIEW_SERVER_URL}/translate-review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: trimmed,
        sourceLang: sourceLang,
        fallback: fallbackAsciiText(trimmed, fallbackLabel)
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (serverRes.ok) {
      const serverData = await serverRes.json();
      if (serverData && serverData.success && typeof serverData.translatedText === "string" && serverData.translatedText.trim()) {
        return serverData.translatedText.trim();
      }
    }
  } catch (err) {
    console.warn("Server translation fallback:", err);
  }

  return fallbackAsciiText(trimmed, fallbackLabel);
}

// 1. Rating Form Pop-up kholne ka function (Sirf lang.js ke fixed keywords se chalega)
function openRatingModal(orderId, productId) {
  currentReviewOrderId = orderId;
  currentReviewProductId = productId;
  selectedRating = 5;
  updateStarsUI(5);
  const commentBox = document.getElementById("reviewComment");
  if (commentBox) commentBox.value = "";

  window.reviewAnglePhotos = { front: "", back: "", right: "", left: "" };
  ['front', 'back', 'right', 'left'].forEach(angle => {
    const img = document.getElementById(`review-preview-${angle}`);
    if (img) {
      img.src = "";
      img.classList.add("hidden");
    }
  });
  if (typeof updateAnglePhotoCount === "function") {
    updateAnglePhotoCount("review", 2);
  }

  const ratingModal = document.getElementById("ratingModal");
  if (ratingModal) {
    ratingModal.style.display = "flex";
    triggerFormTranslations(ratingModal);
  }
}

function closeRatingModal() {
  const ratingModal = document.getElementById("ratingModal");
  if (ratingModal) ratingModal.style.display = "none";
}

// 2. Stars select karne ka UI
function selectStar(star) {
  selectedRating = star;
  updateStarsUI(star);
}

function updateStarsUI(star) {
  const stars = document.querySelectorAll(".star-btn");
  stars.forEach((s, index) => {
    s.style.color = index < star ? "#f59e0b" : "#d1d5db";
  });
}

// 3. Review ko Firebase mein save karna
async function submitReview() {
  const commentEl = document.getElementById("reviewComment");
  const rawComment = commentEl ? commentEl.value.trim() : "";
  const submitBtn = document.getElementById("submitReviewBtn");

  const anglePhotosObj = window.reviewAnglePhotos || {};
  const photoBase64List = Object.values(anglePhotosObj).filter(val => val !== "");

  if (!rawComment) {
    await revAlert("reviewCommentRequired", "Review Required", "error", "Please write a short review about the outfit!");
    return;
  }

  if (photoBase64List.length < 2) {
    await revAlert(
      "minTwoPhotosRequired",
      "Minimum 2 Photos Required",
      "error",
      `Please capture or upload at least 2 photos (Front, Back, Right/Left). Currently uploaded: ${photoBase64List.length}`
    );
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = tRev("btn_submitting", "Submitting...");
  }

  try {
    let firstName = "Verified Buyer";
    const loggedInRaw = sessionStorage.getItem("currentLoggedInUser");
    if (loggedInRaw) {
      const userObj = JSON.parse(loggedInRaw);
      if (userObj.name && userObj.name.trim()) {
        const rawFirstName = userObj.name.trim().split(" ")[0];
        firstName = await translateToEnglish(rawFirstName, "Verified Buyer");
      }
    }

    const englishComment = await translateToEnglish(rawComment, "Good product");
    const database = window.db || firebase.firestore();

    await database.collection("reviews").add({
      productId: String(currentReviewProductId),
      orderId: currentReviewOrderId,
      buyerName: firstName,
      isVerified: true,
      language: "en",
      rating: selectedRating,
      comment: englishComment,
      originalComment: rawComment,
      photos: photoBase64List,
      createdAt: new Date().toISOString()
    });

    await database.collection("orders").doc(currentReviewOrderId).update({
      isRated: true
    });

    closeRatingModal();
    await revAlert("reviewSubmittedSuccess", "Review Submitted", "success", "Thank you! Your review and photos have been published.");
    if (typeof loadUserOrders === "function") {
      loadUserOrders();
    }
  } catch (err) {
    await revAlert("serverError", "Error", "error", "Error submitting review: " + err.message);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = tRev("btn_submit_review", "Submit Review");
    }
  }
}

// 4. Home Page (index.html) par har product ki Public Star Rating dikhana
window.allPublicReviewsCache = {};

async function loadPublicReviews() {
  const ratingBoxes = document.querySelectorAll(".public-rating-box");
  if (!ratingBoxes.length) return;

  try {
    const database = window.db || firebase.firestore();
    const snapshot = await database.collection("reviews").get();

    const groupedReviews = {};
    snapshot.forEach(doc => {
      const data = doc.data();
      const pid = String(data.productId);
      if (!groupedReviews[pid]) groupedReviews[pid] = [];
      groupedReviews[pid].push(data);
    });

    window.allPublicReviewsCache = groupedReviews;

    ratingBoxes.forEach(box => {
      const pid = String(box.getAttribute("data-product-id"));
      const productReviews = groupedReviews[pid] || [];

      if (productReviews.length === 0) {
        box.innerHTML = `<span style="font-size:11px; color:#a8a29e;" data-i18n="no_reviews_yet">${tRev("no_reviews_yet", "No reviews yet")}</span>`;
      } else {
        const totalStars = productReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
        const avgRating = (totalStars / productReviews.length).toFixed(1);

        box.innerHTML = `
          <div onclick="openPublicReviewsModal('${pid}')" style="display:inline-flex; align-items:center; gap:5px; cursor:pointer; background:#fffbeb; border:1px solid #fde68a; padding:2px 8px; border-radius:99px;">
            <span style="color:#f59e0b; font-size:12px;">★</span>
            <span style="font-size:12px; font-weight:700; color:#78350f;">${avgRating}</span>
            <span style="font-size:11px; color:#92400e; text-decoration:underline;">(${productReviews.length} <span data-i18n="label_reviews">${tRev("label_reviews", "reviews")}</span>)</span>
          </div>
        `;
      }
    });

    triggerFormTranslations(document);
  } catch (err) {
    console.error("Error loading public reviews:", err);
  }
}

// 5. Public Reviews Pop-up kholna (Jahan submitted reviews user ki chuni bhasha ke mutabik langs2.js se dikhenge)
function openPublicReviewsModal(productId) {
  const modal = document.getElementById("viewReviewsModal");
  const listDiv = document.getElementById("publicReviewsList");
  if (!modal || !listDiv) return;

  const reviews = window.allPublicReviewsCache[String(productId)] || [];
  listDiv.innerHTML = "";

  if (reviews.length === 0) {
    listDiv.innerHTML = `<p style="padding:16px 0; text-align:center; color:#78716c; font-size:13px;" data-i18n="no_reviews_available">${tRev("no_reviews_available", "No reviews available for this outfit yet.")}</p>`;
    modal.style.display = "flex";
    triggerFormTranslations(modal);
    return;
  }

  reviews.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  reviews.forEach(rev => {
    const starsStr = "★".repeat(rev.rating || 5) + "☆".repeat(5 - (rev.rating || 5));
    let photosHTML = "";
    if (rev.photos && rev.photos.length > 0) {
      photosHTML = `<div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">` +
        rev.photos.map(src => `<img src="${src}" onclick="window.openReviewPhotoZoom('${src}')" style="width:64px; height:64px; object-fit:cover; border-radius:8px; border:1px solid #e7e5e4; cursor:zoom-in;" title="Click to zoom">`).join("") +
        `</div>`;
    }

    const verifiedBadgeHTML = `
      <span style="display:inline-flex; align-items:center; justify-content:center; width:15px; height:15px; background-color:#16a34a; color:#ffffff; border-radius:50%; font-size:9px; font-weight:bold; margin-left:4px; vertical-align:middle;" title="Verified Buyer">✓</span>
    `;

    const displayBuyer = rev.buyerName || "Verified Buyer";
    const displayComment = rev.comment || "";

    listDiv.innerHTML += `
      <div style="padding:12px 0; border-bottom:1px solid #f5f5f4;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-weight:700; font-size:13px; color:#1c1917;">
            ${displayBuyer} ${verifiedBadgeHTML}
          </span>
          <span style="color:#f59e0b; font-size:13px;">${starsStr}</span>
        </div>
        <p style="margin:6px 0 0; font-size:13px; color:#44403c; line-height:1.4;">${displayComment}</p>
        ${photosHTML}
      </div>
    `;
  });

  modal.style.display = "flex";
  triggerFormTranslations(modal);
  triggerPublicReviewsLangs2();
}

// 6. Review Photo Zoom / Fullscreen Modal Handler
window.openReviewPhotoZoom = function(imgSrc) {
  let zoomModal = document.getElementById("reviewPhotoZoomModal");
  if (!zoomModal) {
    zoomModal = document.createElement("div");
    zoomModal.id = "reviewPhotoZoomModal";
    zoomModal.style.cssText = "display:none; position:fixed; inset:0; background:rgba(0,0,0,0.85); z-index:999999; justify-content:center; align-items:center; padding:16px; cursor:zoom-out;";
    zoomModal.onclick = window.closeReviewPhotoZoom;
    zoomModal.innerHTML = `
      <div style="position:relative; max-width:90%; max-height:90%; display:flex; flex-direction:column; align-items:center;" onclick="event.stopPropagation()">
        <button onclick="window.closeReviewPhotoZoom()" style="position:absolute; top:-40px; right:0; background:#fff; color:#000; border:none; border-radius:50%; width:32px; height:32px; font-weight:bold; cursor:pointer; font-size:16px; box-shadow:0 2px 6px rgba(0,0,0,0.3);">✕</button>
        <img id="reviewZoomedImg" src="" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:12px; background:#fff; box-shadow:0 20px 25px -5px rgba(0,0,0,0.5);">
      </div>
    `;
    document.body.appendChild(zoomModal);
  }
  document.getElementById("reviewZoomedImg").src = imgSrc;
  zoomModal.style.display = "flex";
};

window.closeReviewPhotoZoom = function() {
  const zoomModal = document.getElementById("reviewPhotoZoomModal");
  if (zoomModal) {
    zoomModal.style.display = "none";
  }
};

window.addEventListener("DOMContentLoaded", loadPublicReviews);
window.addEventListener("siteLanguageChanged", (event) => {
  loadPublicReviews();
  const reviewsModal = document.getElementById("viewReviewsModal");
  if (reviewsModal && reviewsModal.style.display === "flex") {
    triggerPublicReviewsLangs2(event?.detail?.lang);
  }
});
