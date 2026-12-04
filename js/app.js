/**
 * APEX COLLECTIVES — Interactive Storefront & WhatsApp Order Engine
 */

(() => {
  "use strict";

  const STORAGE_KEY = "apex_collectives_bag_v1";
  const CURRENCY_KEY = "apex_collectives_currency_v1";

  const state = {
    currency: loadCurrency(),
    activeFilter: "all",
    heroProductId: PRODUCTS[0].id,
    ambientGlowOn: true,
    cardSelectedSize: Object.fromEntries(PRODUCTS.map((p) => [p.id, STORE_CONFIG.sizes[0].id])),
    modalProductId: null,
    modalSizeId: STORE_CONFIG.sizes[0].id,
    modalLightingId: STORE_CONFIG.lightingOptions[0].id,
    bag: loadBag()
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
  ------------------------------------------------------------------------ */
  function loadCurrency() {
    try {
      const saved = localStorage.getItem(CURRENCY_KEY);
      if (saved && STORE_CONFIG.currencies[saved]) return saved;
    } catch (_) {}
    return STORE_CONFIG.defaultCurrency;
  }

  function loadBag() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(PRODUCTS.map((p) => p.id));
      return parsed.filter((item) => item && validIds.has(item.productId) && Number(item.qty) > 0);
    } catch (_) {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bag));
    } catch (_) {}
  }

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
  }

  function getSizeById(id) {
    return STORE_CONFIG.sizes.find((s) => s.id === id) || STORE_CONFIG.sizes[0];
  }

  function getLightingById(id) {
    return STORE_CONFIG.lightingOptions.find((l) => l.id === id) || STORE_CONFIG.lightingOptions[0];
  }

  function computeUnitPrice(product, sizeId, lightingId) {
    const size = getSizeById(sizeId);
    const lighting = getLightingById(lightingId);
    if (state.currency === "USD") {
      return product.priceUSD + size.priceDeltaUSD + lighting.priceDeltaUSD;
    }
    return product.priceINR + size.priceDeltaINR + lighting.priceDeltaINR;
  }

  function computeComparePrice(product, sizeId) {
    const size = getSizeById(sizeId);
    if (state.currency === "USD") {
      return product.compareAtUSD + size.priceDeltaUSD;
    }
    return product.compareAtINR + size.priceDeltaINR;
  }

  function formatMoney(amount) {
    if (state.currency === "USD") {
      return `$${Number(amount).toLocaleString("en-US")}`;
    }
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  }

  function buildWhatsAppUrl(message) {
    const phone = String(STORE_CONFIG.whatsappNumber || "").replace(/[^\d]/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function openWhatsApp(message) {
    const url = buildWhatsAppUrl(message);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  let toastTimer = null;
  function showToast(text) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     Hero Exhibition Stage
  ------------------------------------------------------------------------ */
  function renderHeroStage() {
    const product = getProductById(state.heroProductId);
    const stageFrame = document.getElementById("heroStageFrame");
    const stageEdition = document.getElementById("heroStageEdition");
    const stageImg = document.getElementById("heroStageImage");
    const stageName = document.getElementById("heroStageName");
    const stagePrice = document.getElementById("heroStagePrice");
    const toggleBtn = document.getElementById("ambientToggleBtn");
    const toggleLabel = document.getElementById("ambientToggleLabel");

    if (!stageImg) return;

    stageEdition.textContent = `${product.edition} · ${product.badge}`;
    stageImg.src = product.image;
    stageImg.alt = `${product.name} — ${product.subtitle}`;
    stageImg.classList.toggle("crop-burgundy", product.id === "burgundy-library");

    stageName.textContent = product.name;
    stagePrice.textContent = `Starting at ${formatMoney(computeUnitPrice(product, STORE_CONFIG.sizes[0].id, STORE_CONFIG.lightingOptions[0].id))}`;

    stageFrame.classList.toggle("ambient-on", state.ambientGlowOn);
    toggleBtn.setAttribute("aria-pressed", String(state.ambientGlowOn));
    toggleLabel.textContent = state.ambientGlowOn ? "Warm Glow: On" : "Gallery Daylight";

    document.querySelectorAll(".switcher-thumb").forEach((btn) => {
      const isActive = btn.dataset.heroId === product.id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
  }

  /* ------------------------------------------------------------------------
     Product Catalog Grid
  ------------------------------------------------------------------------ */
  function renderProductsGrid() {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;

    const filtered =
      state.activeFilter === "all"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === state.activeFilter);

    grid.innerHTML = filtered
      .map((product) => {
        const selectedSizeId = state.cardSelectedSize[product.id] || STORE_CONFIG.sizes[0].id;
        const unitPrice = computeUnitPrice(product, selectedSizeId, STORE_CONFIG.lightingOptions[0].id);
        const comparePrice = computeComparePrice(product, selectedSizeId);
        const isBurgundy = product.id === "burgundy-library";

        return `
          <article class="product-card" data-product-id="${product.id}">
            <div class="product-media" data-action="inspect" data-id="${product.id}">
              <img
                src="${product.image}"
                alt="${escapeHtml(product.name)} — ${escapeHtml(product.subtitle)}"
                class="${isBurgundy ? "crop-burgundy" : ""}"
                loading="lazy"
              />
              <div class="product-media-overlay" aria-hidden="true"></div>
              <span class="product-badge">${escapeHtml(product.badge)}</span>
              <button type="button" class="inspect-trigger" data-action="inspect" data-id="${product.id}" aria-label="Inspect ${escapeHtml(product.name)}">
                <svg class="icon-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <span>Inspect</span>
              </button>
            </div>

            <div class="product-body">
              <div class="product-edition-row">
                <span>${escapeHtml(product.edition)}</span>
                <span class="product-sku">${escapeHtml(product.sku)}</span>
              </div>

              <h3 class="product-title">${escapeHtml(product.name)}</h3>
              <p class="product-subtitle">${escapeHtml(product.subtitle)}</p>
              <p class="product-desc">${escapeHtml(product.shortDesc)}</p>

              <div class="card-size-selector" role="group" aria-label="Select frame size for ${escapeHtml(product.name)}">
                ${STORE_CONFIG.sizes
                  .map(
                    (s) => `
                  <button
                    type="button"
                    class="size-chip ${selectedSizeId === s.id ? "active" : ""}"
                    data-action="card-size"
                    data-id="${product.id}"
                    data-size-id="${s.id}"
                  >
                    ${escapeHtml(s.shortLabel)}
                  </button>
                `
                  )
                  .join("")}
              </div>

              <div class="product-price-block">
                <div class="price-values">
                  <span class="price-current">${formatMoney(unitPrice)}</span>
                  <span class="price-compare">${formatMoney(comparePrice)}</span>
                </div>
                <span class="shipping-micro">Free Insured Shipping</span>
              </div>

              <div class="product-actions">
                <button type="button" class="btn btn-outline btn-sm" data-action="add-bag" data-id="${product.id}">
                  Add to Bag
                </button>
                <button type="button" class="btn btn-gold btn-sm" data-action="quick-wa" data-id="${product.id}">
                  Order on WhatsApp
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Product Inspection Modal
  ------------------------------------------------------------------------ */
  function openProductModal(productId) {
    const product = getProductById(productId);
    state.modalProductId = product.id;
    state.modalSizeId = state.cardSelectedSize[product.id] || STORE_CONFIG.sizes[0].id;
    state.modalLightingId = STORE_CONFIG.lightingOptions[0].id;

    const modal = document.getElementById("productModal");
    const imgFrame = document.getElementById("modalImageFrame");
    const imgEl = document.getElementById("modalProductImage");
    const zoomLabel = document.getElementById("modalZoomLabel");

    imgFrame.classList.remove("zoomed");
    imgEl.style.transformOrigin = "center center";
    zoomLabel.textContent = "Zoom Details";

    imgEl.src = product.image;
    imgEl.alt = `${product.name} detailed view`;
    imgEl.classList.toggle("crop-burgundy", product.id === "burgundy-library");

    document.getElementById("modalEditionTag").textContent = product.edition;
    document.getElementById("modalSkuTag").textContent = product.sku;
    document.getElementById("modalProductTitle").textContent = product.name;
    document.getElementById("modalProductSubtitle").textContent = product.subtitle;
    document.getElementById("modalFullDesc").textContent = product.fullDesc;
    document.getElementById("modalCustomNote").value = "";

    document.getElementById("modalHighlightsList").innerHTML = product.highlights
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    document.getElementById("modalSpecsBox").innerHTML = `
      <div class="spec-cell"><span>Frame Construction</span><strong>${escapeHtml(product.specs.frameMaterial)}</strong></div>
      <div class="spec-cell"><span>Finish</span><strong>${escapeHtml(product.specs.finish)}</strong></div>
      <div class="spec-cell"><span>Movement</span><strong>${escapeHtml(product.specs.movement)}</strong></div>
      <div class="spec-cell"><span>Lighting</span><strong>${escapeHtml(product.specs.lighting)}</strong></div>
    `;

    renderModalConfig();

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function renderModalConfig() {
    if (!state.modalProductId) return;
    const product = getProductById(state.modalProductId);

    const price = computeUnitPrice(product, state.modalSizeId, state.modalLightingId);
    const compare = computeComparePrice(product, state.modalSizeId);
    document.getElementById("modalPrice").textContent = formatMoney(price);
    document.getElementById("modalComparePrice").textContent = formatMoney(compare);

    document.getElementById("modalSizeOptions").innerHTML = STORE_CONFIG.sizes
      .map((s) => {
        const delta = state.currency === "USD" ? s.priceDeltaUSD : s.priceDeltaINR;
        const deltaText = delta > 0 ? ` (+${formatMoney(delta)})` : " (Included)";
        return `
          <button type="button" class="option-pill ${state.modalSizeId === s.id ? "active" : ""}" data-modal-size="${s.id}">
            <strong>${escapeHtml(s.label)}</strong>
            <span>${escapeHtml(s.diameter)}${deltaText}</span>
          </button>
        `;
      })
      .join("");

    document.getElementById("modalLightingOptions").innerHTML = STORE_CONFIG.lightingOptions
      .map((l) => {
        const delta = state.currency === "USD" ? l.priceDeltaUSD : l.priceDeltaINR;
        const deltaText = delta > 0 ? `+${formatMoney(delta)}` : "Included";
        return `
          <button type="button" class="option-pill ${state.modalLightingId === l.id ? "active" : ""}" data-modal-lighting="${l.id}">
            <strong>${escapeHtml(l.shortLabel)}</strong>
            <span>${escapeHtml(l.label)} (${deltaText})</span>
          </button>
        `;
      })
      .join("");
  }

  function closeProductModal() {
    const modal = document.getElementById("productModal");
    modal.hidden = true;
    state.modalProductId = null;
    if (!document.getElementById("cartDrawer").classList.contains("open")) {
      document.body.style.overflow = "";
    }
  }

  /* ------------------------------------------------------------------------
     Order Bag & Cart State
  ------------------------------------------------------------------------ */
  function addToBag({ productId, sizeId, lightingId, note = "", openDrawerAfter = false }) {
    const cleanNote = note.trim();
    const existing = state.bag.find(
      (item) =>
        item.productId === productId &&
        item.sizeId === sizeId &&
        item.lightingId === lightingId &&
        (item.note || "") === cleanNote
    );

    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        uid: `${productId}-${sizeId}-${lightingId}-${Date.now()}`,
        productId,
        sizeId,
        lightingId,
        note: cleanNote,
        qty: 1
      });
    }

    saveBag();
    renderBagUI();

    const product = getProductById(productId);
    showToast(`Added "${product.name}" to your Order Bag`);

    if (openDrawerAfter) {
      openCartDrawer();
    }
  }

  function updateItemQty(uid, delta) {
    const idx = state.bag.findIndex((i) => i.uid === uid);
    if (idx === -1) return;
    state.bag[idx].qty += delta;
    if (state.bag[idx].qty <= 0) {
      state.bag.splice(idx, 1);
    }
    saveBag();
    renderBagUI();
  }

  function removeItem(uid) {
    state.bag = state.bag.filter((i) => i.uid !== uid);
    saveBag();
    renderBagUI();
  }

  function getBagCount() {
    return state.bag.reduce((sum, item) => sum + item.qty, 0);
  }

  function getBagTotal() {
    return state.bag.reduce((sum, item) => {
      const product = getProductById(item.productId);
      const unit = computeUnitPrice(product, item.sizeId, item.lightingId);
      return sum + unit * item.qty;
    }, 0);
  }

  function buildCheckoutWhatsAppMessage() {
    const name = (document.getElementById("custName")?.value || "").trim();
    const phone = (document.getElementById("custPhone")?.value || "").trim();
    const address = (document.getElementById("custAddress")?.value || "").trim();
    const payment = document.getElementById("custPayment")?.value || "UPI / GPay / PhonePe";
    const orderNote = (document.getElementById("custOrderNote")?.value || "").trim();

    const lines = [
      `*APEX COLLECTIVES — NEW ORDER REQUEST*`,
      `----------------------------------------`,
      ""
    ];

    state.bag.forEach((item, index) => {
      const product = getProductById(item.productId);
      const size = getSizeById(item.sizeId);
      const lighting = getLightingById(item.lightingId);
      const unit = computeUnitPrice(product, item.sizeId, item.lightingId);
      const lineTotal = unit * item.qty;

      lines.push(`${index + 1}. *${product.name}* (${product.sku})`);
      lines.push(`   • Frame Size: ${size.label}`);
      lines.push(`   • Lighting: ${lighting.label}`);
      lines.push(`   • Qty: ${item.qty} × ${formatMoney(unit)} = *${formatMoney(lineTotal)}*`);
      if (item.note) {
        lines.push(`   • Engraving/Gift Note: "${item.note}"`);
      }
      lines.push("");
    });

    const total = getBagTotal();
    lines.push(`----------------------------------------`);
    lines.push(`*Subtotal:* ${formatMoney(total)}`);
    lines.push(`*Insured Shipping:* Complimentary`);
    lines.push(`*Estimated Total (${state.currency}):* *${formatMoney(total)}*`);
    lines.push(`*Preferred Payment:* ${payment}`);
    lines.push("");
    lines.push(`*Customer & Delivery Details:*`);
    lines.push(`• Name: ${name || "[Please fill name]"}`);
    if (phone) lines.push(`• Phone: ${phone}`);
    lines.push(`• Address: ${address || "[Please fill city & address]"}`);
    if (orderNote) lines.push(`• Delivery Note: ${orderNote}`);
    lines.push("");
    lines.push(`Please confirm crafting timeline & share pre-dispatch studio photos.`);

    return lines.join("\n");
  }

  function updateWhatsAppPreview() {
    const preview = document.getElementById("waMessagePreview");
    if (preview && state.bag.length > 0) {
      preview.textContent = buildCheckoutWhatsAppMessage();
    }
  }

  function renderBagUI() {
    const count = getBagCount();
    const badge = document.getElementById("bagCountBadge");
    const mobileCount = document.getElementById("mobileBagCount");
    if (badge) badge.textContent = String(count);
    if (mobileCount) mobileCount.textContent = String(count);

    const emptyState = document.getElementById("emptyBagState");
    const populatedState = document.getElementById("populatedBagState");
    const listEl = document.getElementById("cartItemsList");

    if (count === 0) {
      emptyState.hidden = false;
      populatedState.hidden = true;
      return;
    }

    emptyState.hidden = true;
    populatedState.hidden = false;

    listEl.innerHTML = state.bag
      .map((item) => {
        const product = getProductById(item.productId);
        const size = getSizeById(item.sizeId);
        const lighting = getLightingById(item.lightingId);
        const unit = computeUnitPrice(product, item.sizeId, item.lightingId);
        const lineTotal = unit * item.qty;
        const isBurgundy = product.id === "burgundy-library";

        return `
          <div class="cart-item" data-uid="${escapeHtml(item.uid)}">
            <img src="${product.image}" alt="${escapeHtml(product.name)}" class="cart-item-img ${isBurgundy ? "crop-burgundy" : ""}" />
            <div class="cart-item-info">
              <div class="cart-item-head">
                <h4 class="cart-item-title">${escapeHtml(product.name)}</h4>
                <button type="button" class="cart-remove-btn" data-remove-uid="${escapeHtml(item.uid)}" aria-label="Remove item">Remove</button>
              </div>
              <p class="cart-item-meta">${escapeHtml(size.shortLabel)} · ${escapeHtml(lighting.shortLabel)}</p>
              ${item.note ? `<span class="cart-item-note">Note: ${escapeHtml(item.note)}</span>` : ""}
              <div class="cart-item-foot">
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" data-qty-uid="${escapeHtml(item.uid)}" data-delta="-1" aria-label="Decrease quantity">−</button>
                  <span class="qty-val">${item.qty}</span>
                  <button type="button" class="qty-btn" data-qty-uid="${escapeHtml(item.uid)}" data-delta="1" aria-label="Increase quantity">+</button>
                </div>
                <span class="cart-item-price">${formatMoney(lineTotal)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const totalFormatted = formatMoney(getBagTotal());
    document.getElementById("bagSubtotal").textContent = totalFormatted;
    document.getElementById("bagTotal").textContent = totalFormatted;

    updateWhatsAppPreview();
  }

  function openCartDrawer() {
    const backdrop = document.getElementById("cartDrawerBackdrop");
    const drawer = document.getElementById("cartDrawer");
    backdrop.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      drawer.classList.add("open");
    });
    document.body.style.overflow = "hidden";
    updateWhatsAppPreview();
  }

  function closeCartDrawer() {
    const backdrop = document.getElementById("cartDrawerBackdrop");
    const drawer = document.getElementById("cartDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      backdrop.hidden = true;
    }, 320);
    if (document.getElementById("productModal").hidden) {
      document.body.style.overflow = "";
    }
  }

  /* ------------------------------------------------------------------------
     Event Bindings & Initialization
  ------------------------------------------------------------------------ */
  function bindEvents() {
    // Sticky header elevation
    const header = document.getElementById("siteHeader");
    window.addEventListener(
      "scroll",
      () => {
        header.classList.toggle("scrolled", window.scrollY > 18);
      },
      { passive: true }
    );

    // Mobile Menu
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileNavPanel = document.getElementById("mobileNavPanel");
    mobileMenuBtn?.addEventListener("click", () => {
      const isOpen = mobileNavPanel.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
      mobileNavPanel.setAttribute("aria-hidden", String(!isOpen));
    });

    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNavPanel.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileNavPanel.setAttribute("aria-hidden", "true");
      });
    });

    // Currency Switcher
    document.querySelectorAll(".currency-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextCurrency = btn.dataset.currency;
        if (!STORE_CONFIG.currencies[nextCurrency]) return;
        state.currency = nextCurrency;
        try {
          localStorage.setItem(CURRENCY_KEY, nextCurrency);
        } catch (_) {}
        document.querySelectorAll(".currency-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.currency === nextCurrency);
        });
        renderHeroStage();
        renderProductsGrid();
        renderModalConfig();
        renderBagUI();
      });
    });

    // Hero Switcher & Ambient Lighting Toggle
    document.querySelectorAll(".switcher-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.heroProductId = btn.dataset.heroId;
        renderHeroStage();
      });
    });

    document.getElementById("ambientToggleBtn")?.addEventListener("click", () => {
      state.ambientGlowOn = !state.ambientGlowOn;
      renderHeroStage();
    });

    document.getElementById("heroInspectBtn")?.addEventListener("click", () => {
      openProductModal(state.heroProductId);
    });

    document.getElementById("heroQuickOrderBtn")?.addEventListener("click", () => {
      if (state.bag.length > 0) {
        openCartDrawer();
      } else {
        const current = getProductById(state.heroProductId);
        addToBag({
          productId: current.id,
          sizeId: state.cardSelectedSize[current.id],
          lightingId: STORE_CONFIG.lightingOptions[0].id,
          openDrawerAfter: true
        });
      }
    });

    // Header & Footer WhatsApp Concierge
    const openConciergeInquiry = () => {
      const msg =
        "Hello Apex Collectives! I would like to inquire about your handcrafted miniature library wall clocks and place an order.";
      openWhatsApp(msg);
    };

    document.getElementById("headerWhatsAppBtn")?.addEventListener("click", (e) => {
      e.preventDefault();
      openConciergeInquiry();
    });

    document.getElementById("footerConciergeBtn")?.addEventListener("click", openConciergeInquiry);
    document.getElementById("emptyInquiryBtn")?.addEventListener("click", openConciergeInquiry);

    // Filter Pills
    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.activeFilter = pill.dataset.filter;
        document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        renderProductsGrid();
      });
    });

    // Product Grid Delegated Actions
    document.getElementById("productsGrid")?.addEventListener("click", (e) => {
      const actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;
      const action = actionEl.dataset.action;
      const productId = actionEl.dataset.id;

      if (action === "inspect") {
        openProductModal(productId);
      } else if (action === "card-size") {
        state.cardSelectedSize[productId] = actionEl.dataset.sizeId;
        renderProductsGrid();
      } else if (action === "add-bag") {
        addToBag({
          productId,
          sizeId: state.cardSelectedSize[productId],
          lightingId: STORE_CONFIG.lightingOptions[0].id,
          openDrawerAfter: false
        });
      } else if (action === "quick-wa") {
        addToBag({
          productId,
          sizeId: state.cardSelectedSize[productId],
          lightingId: STORE_CONFIG.lightingOptions[0].id,
          openDrawerAfter: true
        });
      }
    });

    // Craftsmanship Wall Size Visualizer
    const wallScaleNotes = {
      "12": '<strong>12" Studio Edition (30 cm):</strong> Ideal for study alcoves, reading corners, bedside walls, and thoughtful gifting.',
      "16": '<strong>16" Gallery Statement (40 cm):</strong> Designed as a commanding focal centerpiece above sofas, bookshelves, and dining walls.'
    };

    document.querySelectorAll(".scale-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scale = btn.dataset.scale;
        document.querySelectorAll(".scale-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const circle = document.getElementById("wallScaleCircle");
        circle.classList.toggle("size-12", scale === "12");
        circle.classList.toggle("size-16", scale === "16");
        document.getElementById("wallScaleLabel").textContent =
          scale === "12" ? '12" · 30 cm' : '16" · 40 cm';
        document.getElementById("sizeGuideNote").innerHTML = wallScaleNotes[scale];
      });
    });

    // Product Modal Interactions
    document.getElementById("closeProductModal")?.addEventListener("click", closeProductModal);
    document.getElementById("productModal")?.addEventListener("click", (e) => {
      if (e.target.id === "productModal") closeProductModal();
    });

    document.getElementById("modalZoomToggle")?.addEventListener("click", () => {
      const frame = document.getElementById("modalImageFrame");
      const img = document.getElementById("modalProductImage");
      const zoomed = frame.classList.toggle("zoomed");
      if (!zoomed) img.style.transformOrigin = "center center";
      document.getElementById("modalZoomLabel").textContent = zoomed ? "Reset View" : "Zoom Details";
    });

    document.getElementById("modalImageFrame")?.addEventListener("mousemove", (e) => {
      const frame = e.currentTarget;
      if (!frame.classList.contains("zoomed")) return;
      const rect = frame.getBoundingClientRect();
      const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      document.getElementById("modalProductImage").style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
    });

    document.getElementById("modalImageFrame")?.addEventListener("click", (e) => {
      if (e.target.closest("#modalZoomToggle")) return;
      const frame = document.getElementById("modalImageFrame");
      if (frame.classList.contains("zoomed")) {
        frame.classList.remove("zoomed");
        document.getElementById("modalProductImage").style.transformOrigin = "center center";
        document.getElementById("modalZoomLabel").textContent = "Zoom Details";
      }
    });

    document.getElementById("modalSizeOptions")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-size]");
      if (!btn) return;
      state.modalSizeId = btn.dataset.modalSize;
      renderModalConfig();
    });

    document.getElementById("modalLightingOptions")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-lighting]");
      if (!btn) return;
      state.modalLightingId = btn.dataset.modalLighting;
      renderModalConfig();
    });

    document.getElementById("modalAddToBagBtn")?.addEventListener("click", () => {
      if (!state.modalProductId) return;
      const note = document.getElementById("modalCustomNote").value;
      addToBag({
        productId: state.modalProductId,
        sizeId: state.modalSizeId,
        lightingId: state.modalLightingId,
        note,
        openDrawerAfter: false
      });
      closeProductModal();
    });

    document.getElementById("modalWhatsAppOrderBtn")?.addEventListener("click", () => {
      if (!state.modalProductId) return;
      const note = document.getElementById("modalCustomNote").value;
      const productId = state.modalProductId;
      closeProductModal();
      addToBag({
        productId,
        sizeId: state.modalSizeId,
        lightingId: state.modalLightingId,
        note,
        openDrawerAfter: true
      });
    });

    // Cart Drawer Controls
    document.getElementById("openBagBtn")?.addEventListener("click", openCartDrawer);
    document.getElementById("mobileBagBtn")?.addEventListener("click", openCartDrawer);
    document.getElementById("mobileOrderBtn")?.addEventListener("click", () => {
      if (state.bag.length > 0) {
        openCartDrawer();
      } else {
        document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
        showToast("Choose an edition to start your WhatsApp order");
      }
    });
    document.getElementById("closeCartDrawer")?.addEventListener("click", closeCartDrawer);
    document.getElementById("cartDrawerBackdrop")?.addEventListener("click", closeCartDrawer);
    document.getElementById("emptyBrowseBtn")?.addEventListener("click", () => {
      closeCartDrawer();
      document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("cartItemsList")?.addEventListener("click", (e) => {
      const removeBtn = e.target.closest("[data-remove-uid]");
      if (removeBtn) {
        removeItem(removeBtn.dataset.removeUid);
        return;
      }
      const qtyBtn = e.target.closest("[data-qty-uid]");
      if (qtyBtn) {
        updateItemQty(qtyBtn.dataset.qtyUid, Number(qtyBtn.dataset.delta));
      }
    });

    // Live Preview Sync on Form Input
    ["custName", "custPhone", "custAddress", "custPayment", "custOrderNote"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", () => {
        document.getElementById("checkoutErrorMsg").hidden = true;
        updateWhatsAppPreview();
      });
      document.getElementById(id)?.addEventListener("change", updateWhatsAppPreview);
    });

    // WhatsApp Order Submit
    document.getElementById("whatsappCheckoutForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("custName");
      const addressEl = document.getElementById("custAddress");
      const errEl = document.getElementById("checkoutErrorMsg");

      if (!nameEl.value.trim() || !addressEl.value.trim()) {
        errEl.textContent = "Please enter your full name and delivery address/PIN code before sending.";
        errEl.hidden = false;
        if (!nameEl.value.trim()) nameEl.focus();
        else addressEl.focus();
        return;
      }

      errEl.hidden = true;
      const msg = buildCheckoutWhatsAppMessage();
      openWhatsApp(msg);
      showToast("Opening WhatsApp with your complete order...");
    });

    // Copy Order Message Button
    document.getElementById("copyOrderMsgBtn")?.addEventListener("click", async () => {
      const msg = buildCheckoutWhatsAppMessage();
      try {
        await navigator.clipboard.writeText(msg);
        showToast("Order summary copied to clipboard!");
      } catch (_) {
        const temp = document.createElement("textarea");
        temp.value = msg;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast("Order summary copied!");
      }
    });

    // Bespoke Commission Form
    document.getElementById("bespokeForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const occasion = document.getElementById("bespokeOccasion").value;
      const edition = document.getElementById("bespokeBaseEdition").value;
      const notes = document.getElementById("bespokeNote").value.trim();

      const msg = [
        `*APEX COLLECTIVES — BESPOKE COMMISSION INQUIRY*`,
        `----------------------------------------`,
        `• Occasion: ${occasion}`,
        `• Preferred Base Edition: ${edition}`,
        `• Custom Details: ${notes || "Please share custom options & pricing."}`,
        ``,
        `Looking forward to discussing this custom piece!`
      ].join("\n");

      openWhatsApp(msg);
      showToast("Opening WhatsApp for your bespoke consultation...");
    });

    // FAQ Accordion
    document.getElementById("faqList")?.addEventListener("click", (e) => {
      const trigger = e.target.closest(".faq-trigger");
      if (!trigger) return;
      const item = trigger.closest(".faq-item");
      const panel = item.querySelector(".faq-panel");
      const willOpen = !item.classList.contains("open");

      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-trigger").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-panel").style.maxHeight = null;
      });

      if (willOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });

    // Keyboard Escape closes modal / drawer
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!document.getElementById("productModal").hidden) {
          closeProductModal();
        } else if (document.getElementById("cartDrawer").classList.contains("open")) {
          closeCartDrawer();
        }
      }
    });
  }

  function initRevealAnimations() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function init() {
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    document.querySelectorAll(".currency-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.currency === state.currency);
    });

    renderHeroStage();
    renderProductsGrid();
    renderBagUI();
    bindEvents();
    initRevealAnimations();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
