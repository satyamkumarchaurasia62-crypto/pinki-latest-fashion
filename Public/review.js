// नई Firebase Config (Pinki Latest Fashions के लिए)
const firebaseConfig = {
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

let selectedRating = 5;
let currentReviewOrderId = "";
let currentReviewProductId = "";

// 1. Rating Pop-up kholne ka function
function openRatingModal(orderId, productId) {
  currentReviewOrderId = orderId;
  currentReviewProductId = productId;
  selectedRating = 5;
  updateStarsUI(5);
  const commentBox = document.getElementById("reviewComment");
  if (commentBox) commentBox.value = "";

  // Sabhi 4 angle photo slots reset karein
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
  if (ratingModal) ratingModal.style.display = "flex";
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

// 3. Review ko Firebase mein save karna (Minimum 2 Photos Compulsory)
async function submitReview() {
  const commentEl = document.getElementById("reviewComment");
  const comment = commentEl ? commentEl.value.trim() : "";
  const submitBtn = document.getElementById("submitReviewBtn");

  // Front, Back, Right, Left se upload ki gayi photos nikaalein
  const anglePhotosObj = window.reviewAnglePhotos || {};
  const photoBase64List = Object.values(anglePhotosObj).filter(val => val !== "");

  if (!comment) {
    if (typeof showAlert === "function") {
      await showAlert("Please write a short review about the outfit!", "Review Required", "error");
    }
    return;
  }

  if (photoBase64List.length < 2) {
    if (typeof showAlert === "function") {
      await showAlert(`Please capture or upload at least 2 photos (Front, Back, Right/Left). Currently uploaded: ${photoBase64List.length}`, "Minimum 2 Photos Required", "error");
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = "Submitting...";
  }

  try {
    let firstName = "Verified Buyer";
    const loggedInRaw = sessionStorage.getItem("currentLoggedInUser");
    if (loggedInRaw) {
      const userObj = JSON.parse(loggedInRaw);
      if (userObj.name && userObj.name.trim()) {
        firstName = userObj.name.trim().split(" ")[0];
      }
    }

    const database = window.db || firebase.firestore();

    await database.collection("reviews").add({
      productId: String(currentReviewProductId),
      orderId: currentReviewOrderId,
      buyerName: firstName,
      isVerified: true, // 👈 Verified Buyer Status पक्का
      rating: selectedRating,
      comment: comment,
      photos: photoBase64List,
      createdAt: new Date().toISOString()
    });

    await database.collection("orders").doc(currentReviewOrderId).update({
      isRated: true
    });

    closeRatingModal();
    if (typeof showAlert === "function") {
      await showAlert("Thank you! Your review and photos have been published.", "Review Submitted", "success");
    }
    if (typeof loadUserOrders === "function") {
      loadUserOrders();
    }
  } catch (err) {
    if (typeof showAlert === "function") {
      await showAlert("Error submitting review: " + err.message, "Error", "error");
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = "Submit Review";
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
        box.innerHTML = `<span style="font-size:11px; color:#a8a29e;">No reviews yet</span>`;
      } else {
        const totalStars = productReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
        const avgRating = (totalStars / productReviews.length).toFixed(1);

        box.innerHTML = `
          <div onclick="openPublicReviewsModal('${pid}')" style="display:inline-flex; align-items:center; gap:5px; cursor:pointer; background:#fffbeb; border:1px solid #fde68a; padding:2px 8px; border-radius:99px;">
            <span style="color:#f59e0b; font-size:12px;">★</span>
            <span style="font-size:12px; font-weight:700; color:#78350f;">${avgRating}</span>
            <span style="font-size:11px; color:#92400e; text-decoration:underline;">(${productReviews.length} reviews)</span>
          </div>
        `;
      }
    });
  } catch (err) {
    console.error("Error loading public reviews:", err);
  }
}

// 5. Product par click karne par sabhi customer reviews & photos ka pop-up kholna
function openPublicReviewsModal(productId) {
  const modal = document.getElementById("viewReviewsModal");
  const listDiv = document.getElementById("publicReviewsList");
  if (!modal || !listDiv) return;

  const reviews = window.allPublicReviewsCache[String(productId)] || [];
  listDiv.innerHTML = "";

  if (reviews.length === 0) {
    listDiv.innerHTML = `<p style="padding:16px 0; text-align:center; color:#78716c; font-size:13px;">No reviews available for this outfit yet.</p>`;
  } else {
    reviews.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    reviews.forEach(rev => {
      const starsStr = "★".repeat(rev.rating || 5) + "☆".repeat(5 - (rev.rating || 5));
      let photosHTML = "";
      if (rev.photos && rev.photos.length > 0) {
        // ✨ यहाँ onclick में window.openReviewPhotoZoom जोड़ दिया गया है ताकि ग्लोबल बाइंडिंग बनी रहे
        photosHTML = `<div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">` +
          rev.photos.map(src => `<img src="${src}" onclick="window.openReviewPhotoZoom('${src}')" style="width:64px; height:64px; object-fit:cover; border-radius:8px; border:1px solid #e7e5e4; cursor:zoom-in;" title="Click to zoom">`).join("") +
          `</div>`;
      }

      // Meta / Instagram जैसा गोल हरे रंग का टिक (Green Circle Verified Badge)
      const verifiedBadgeHTML = `
        <span style="display:inline-flex; align-items:center; justify-content:center; width:15px; height:15px; background-color:#16a34a; color:#ffffff; border-radius:50%; font-size:9px; font-weight:bold; margin-left:4px; vertical-align:middle;" title="Verified Buyer">✓</span>
      `;

      listDiv.innerHTML += `
        <div style="padding:12px 0; border-bottom:1px solid #f5f5f4;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-weight:700; font-size:13px; color:#1c1917;">
              ${rev.buyerName || "Verified Buyer"} ${verifiedBadgeHTML}
            </span>
            <span style="color:#f59e0b; font-size:13px;">${starsStr}</span>
          </div>
          <p style="margin:6px 0 0; font-size:13px; color:#44403c; line-height:1.4;">${rev.comment || ""}</p>
          ${photosHTML}
        </div>
      `;
    });
  }

  modal.style.display = "flex";
}

// 6. ✨ Review Photo Zoom / Fullscreen Modal Handler (Global Window Scope)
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
