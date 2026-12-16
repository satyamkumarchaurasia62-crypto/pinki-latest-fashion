window.liveRemainingStock = window.liveRemainingStock || {};

function triggerLangs2ForProducts() {
  if (typeof window.translateOnlyProducts === "function") {
    window.translateOnlyProducts();
  }
}

async function loadProductsFromFirestoreIfAvailable() {
  const database = window.db || (typeof firebase !== "undefined" && firebase.apps?.length ? firebase.firestore() : null);
  if (!database || typeof PRODUCTS === "undefined") return;

  try {
    const snap = await database.collection("products").get();
    if (!snap.empty) {
      const firestoreProducts = [];
      snap.forEach((doc) => {
        const d = doc.data() || {};
        firestoreProducts.push({
          id: d.id ?? doc.id,
          title: d.title || "",
          mrp: Number(d.mrp || d.price || 0),
          price: Number(d.price || 0),
          image: d.image || "logo.png",
          images: Array.isArray(d.images) && d.images.length ? d.images : [d.image || "logo.png"],
          sizes: Array.isArray(d.sizes) && d.sizes.length ? d.sizes : ["Free Size"],
          stock: d.stock && typeof d.stock === "object" ? d.stock : {}
        });
      });
      if (firestoreProducts.length > 0) {
        PRODUCTS.length = 0;
        firestoreProducts.forEach((item) => PRODUCTS.push(item));
      }
    }
  } catch (err) {
    console.warn("Firestore products fallback to local PRODUCTS:", err);
  }
}

async function syncProductsAndLiveStock() {
  if (typeof PRODUCTS === "undefined") return;

  try {
    const database = window.db || (typeof firebase !== "undefined" && firebase.apps?.length ? firebase.firestore() : null);
    if (!database) return;

    await loadProductsFromFirestoreIfAvailable();

    const ordersSnap = await database.collection("orders").get();
    const soldCount = {};

    ordersSnap.forEach((doc) => {
      const ord = doc.data();
      const status = String(ord.deliveryStatus || ord.status || "").toLowerCase();

      const isCancelled =
        status.includes("cancel") ||
        ord.deliveryStatus === "कैंसिल किया गया" ||
        Boolean(ord.cancelledAt);

      const isReturned =
        status.includes("return_received") ||
        status.includes("returned") ||
        status === "return received";

      if (!isCancelled && !isReturned) {
        const pid = String(ord.productId || "");
        const sz = String(ord.size || "Free Size");
        const qty = Number(ord.quantity) || 1;
        const key = `${pid}_${sz}`;
        soldCount[key] = (soldCount[key] || 0) + qty;
      }
    });

    PRODUCTS.forEach((product) => {
      const pid = String(product.id);
      const stockObj = product.stock || {};
      window.liveRemainingStock[pid] = {};

      (product.sizes || []).forEach((sz) => {
        const totalQty = stockObj[sz] !== undefined ? Number(stockObj[sz]) : 10;
        const alreadySold = soldCount[`${pid}_${sz}`] || 0;
        window.liveRemainingStock[pid][sz] = Math.max(0, totalQty - alreadySold);
      });

      if (typeof refreshProductStockUI === "function") {
        refreshProductStockUI(pid);
      }
    });

    setTimeout(() => {
      triggerLangs2ForProducts();
    }, 150);
  } catch (err) {
    console.error("Error syncing stock:", err);
  }
}
