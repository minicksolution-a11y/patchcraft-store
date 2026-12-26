// PATCHCRAFT Retail-Standard Storefront Application
// Supports 10-collection catalog, 4-view product gallery, Price-TBD & Priced B2C modes,
// persistent cart/inquiry bag, and drop-in Shopify Storefront API / Cart Permalink checkout.

const ICONS = {
  grid: `<svg class="w-4 h-4 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
  arrowRight: `<svg class="w-4 h-4 icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  fileText: `<svg class="w-4 h-4 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  send: `<svg class="w-4 h-4 icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  upload: `<svg class="w-5 h-5 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  bag: `<svg class="w-4 h-4 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  check: `<svg class="w-4 h-4 text-[#1d63b8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  chevLeft: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
  chevRight: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  ruler: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>`,
  search: `<svg class="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  shield: `<svg class="w-4 h-4 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  truck: `<svg class="w-4 h-4 text-[#1d63b8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`
};

function detectInitialLang() {
  const saved = localStorage.getItem("patchcraft_lang");
  if (saved && window.I18N[saved]) return saved;
  const langs = navigator.languages || [navigator.language || "en"];
  for (const l of langs) {
    const code = l.toLowerCase().slice(0, 2);
    if (window.I18N[code]) return code;
  }
  return "en";
}

function detectInitialCurrency() {
  const saved = localStorage.getItem("patchcraft_currency");
  if (saved && window.STORE_DATA.currencies[saved]) return saved;
  const primary = (navigator.language || "en-US").toLowerCase();
  if (primary.includes("-gb")) return "GBP";
  if (/^(fr|de|it|es|nl|pt|pl|be|at)/.test(primary)) return "EUR";
  return "USD";
}

function loadSavedCart() {
  try {
    const raw = localStorage.getItem("patchcraft_cart_v2");
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function persistCart() {
  try {
    localStorage.setItem("patchcraft_cart_v2", JSON.stringify(state.cart));
  } catch (_) {}
}

async function detectCountryByGeoIP() {
  if (localStorage.getItem("patchcraft_lang") || localStorage.getItem("patchcraft_currency")) return;
  try {
    const res = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return;
    const geo = await res.json();
    const cc = (geo.country_code || "").toUpperCase();
    const euCountries = new Set(["FR", "DE", "IT", "ES", "NL", "BE", "AT", "PT", "IE", "FI", "GR", "LU", "SE", "DK", "PL", "CZ"]);
    let nextLang = state.lang;
    let nextCurrency = state.currency;

    if (cc === "US" || cc === "CA") { nextLang = "en"; nextCurrency = "USD"; }
    else if (cc === "GB") { nextLang = "en"; nextCurrency = "GBP"; }
    else if (cc === "FR") { nextLang = "fr"; nextCurrency = "EUR"; }
    else if (cc === "DE" || cc === "AT" || cc === "CH") { nextLang = "de"; nextCurrency = "EUR"; }
    else if (cc === "IT") { nextLang = "it"; nextCurrency = "EUR"; }
    else if (cc === "ES") { nextLang = "es"; nextCurrency = "EUR"; }
    else if (cc === "CN" || cc === "HK" || cc === "TW") { nextLang = "zh"; nextCurrency = "USD"; }
    else if (euCountries.has(cc)) { nextLang = "en"; nextCurrency = "EUR"; }

    if (nextLang !== state.lang || nextCurrency !== state.currency) {
      state.lang = nextLang;
      state.currency = nextCurrency;
      syncLocaleSelectors();
      render();
    }
  } catch (_) {}
}

const state = {
  view: "home",
  activeCategory: "all",
  homeFeaturedCat: "all",
  searchQuery: "",
  sortBy: "featured",
  visibleCount: 24,
  lang: detectInitialLang(),
  currency: detectInitialCurrency(),
  heroIndex: 0,
  heroPaused: false,
  cart: loadSavedCart(),
  modal: {
    productId: null,
    activeImageIdx: 0,
    backing: "Iron-On (Heat Seal)",
    qty: 1
  },
  customMode: "instant",
  custom: {
    imageDataUrl: null,
    fileName: "",
    shape: "circle",
    size: '3.0"',
    backing: "Iron-On (Heat Seal)",
    qty: 5,
    note: ""
  }
};

function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function t(key) {
  return (window.I18N[state.lang] && window.I18N[state.lang][key]) || window.I18N.en[key] || key;
}

function hasValidPrice(p) {
  return p && p.price !== null && p.price !== "" && !Number.isNaN(Number(p.price)) && Number(p.price) > 0;
}

function fmtPrice(usd) {
  const c = window.STORE_DATA.currencies[state.currency] || window.STORE_DATA.currencies.USD;
  return `${c.symbol}${(Number(usd) * c.rate).toFixed(2)}`;
}

function getProductImages(p) {
  if (p.images && typeof p.images === "object") {
    return [
      { key: "display", label: "Studio Display", src: p.images.display || p.image },
      { key: "size", label: "Size & Spec", src: p.images.size || p.images.display || p.image },
      { key: "scene1", label: "Denim Jacket", src: p.images.scene1 || p.images.display || p.image },
      { key: "scene2", label: p.lifestyleType || "Lifestyle Scene", src: p.images.scene2 || p.images.scene1 || p.image }
    ];
  }
  const fallback = p.image || "";
  return [{ key: "display", label: "Studio Display", src: fallback }];
}

function getCategoryTitle(catId) {
  const found = window.STORE_DATA.categories.find((c) => c.id === catId);
  return found ? found.title : catId;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

function syncSiteConfigDom() {
  const cfg = window.SITE_CONFIG || {};
  const brand = cfg.brandName || "PATCHCRAFT";
  const initials = brand.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "PC";
  const email = cfg.email || "hello@patchcraft-studio.com";
  const addr = cfg.address || "";
  const wa = (cfg.whatsappNumber || "").replace(/[^0-9]/g, "");

  document.title = `${brand} – Embroidered Iron-On Patches & Custom Patch Studio`;
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt("header-brand-badge", initials);
  setTxt("header-brand-name", brand);
  setTxt("mobile-brand-name", brand);
  setTxt("footer-brand-name", brand);
  setTxt("footer-email", email);
  setTxt("footer-address", addr);
  setTxt("footer-copyright", `© 2026 ${brand} · Ready-to-Ship B2C & Custom Iron-On Patches`);

  const waBtn = document.getElementById("floating-wa");
  if (waBtn && wa) {
    waBtn.href = `https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${brand}, I would like to inquire about your embroidered iron-on patches.`)}`;
  }
}

function syncNavCollectionsDom() {
  const { categories, products } = window.STORE_DATA;
  const counts = {};
  products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });

  const deskGrid = document.getElementById("nav-collections-grid");
  if (deskGrid) {
    deskGrid.innerHTML = categories.map((c) => `
      <button onclick="document.getElementById('collections-dropdown').classList.remove('open'); navigate('collection', '${c.id}')"
        class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[#f3f7fc] text-left transition group">
        <span class="text-xs font-semibold text-slate-700 group-hover:text-[#1d63b8] truncate">${esc(c.title)}</span>
        <span class="text-[11px] font-bold text-slate-400 bg-slate-100 group-hover:bg-[#1d63b8]/10 group-hover:text-[#1d63b8] px-2 py-0.5 rounded-full shrink-0">${counts[c.id] || 0}</span>
      </button>
    `).join("");
  }

  const mobList = document.getElementById("mobile-collections-list");
  if (mobList) {
    mobList.innerHTML = categories.map((c) => `
      <button onclick="toggleMobileNav(false); navigate('collection', '${c.id}')"
        class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#f3f7fc] text-left transition">
        <span class="text-sm font-semibold text-slate-700">${esc(c.title)}</span>
        <span class="text-xs font-bold text-slate-400">${counts[c.id] || 0}</span>
      </button>
    `).join("");
  }

  const footerList = document.getElementById("footer-collections-list");
  if (footerList) {
    footerList.innerHTML = categories.slice(0, 6).map((c) => `
      <li><button onclick="navigate('collection', '${c.id}')" class="hover:text-[#1d63b8] transition">${esc(c.title)}</button></li>
    `).join("") + `<li><button onclick="navigate('collection', 'all')" class="text-[#1d63b8] font-semibold hover:underline">View All ${categories.length} Collections &rarr;</button></li>`;
  }
}

function applyI18nToStaticDom() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
}

function syncLocaleSelectors() {
  ["lang-select", "mobile-lang-select"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = state.lang;
  });
  ["currency-select", "mobile-currency-select"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = state.currency;
  });
}

function updateHeaderMode() {
  const header = document.getElementById("site-header");
  if (!header) return;
  if (state.view === "home" && window.scrollY <= 40) {
    header.classList.add("transparent-mode");
    header.classList.remove("solid-mode");
  } else {
    header.classList.remove("transparent-mode");
    header.classList.add("solid-mode");
  }
}

window.addEventListener("scroll", updateHeaderMode);

function toggleMobileNav(open) {
  document.getElementById("mobile-nav-drawer")?.classList.toggle("hidden", !open);
}

function openCatalogSearch() {
  state.view = "collection";
  state.activeCategory = "all";
  state.visibleCount = 24;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(() => document.getElementById("catalog-search-input")?.focus(), 120);
}

function navigate(view, param = null) {
  state.view = view;
  if (view === "collection") {
    state.activeCategory = param || "all";
    state.visibleCount = 24;
  }
  if (view === "custom") {
    state.customMode = param === "bulk" ? "bulk" : "instant";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function setHeroSlide(idx) {
  const total = window.SITE_CONFIG.heroSlides.length;
  state.heroIndex = (idx + total) % total;
  if (state.view === "home") render();
}

setInterval(() => {
  if (state.view === "home" && !state.heroPaused) {
    setHeroSlide(state.heroIndex + 1);
  }
}, 7000);

function render() {
  syncSiteConfigDom();
  syncNavCollectionsDom();
  const root = document.getElementById("app-root");
  if (state.view === "home") {
    root.innerHTML = renderHome();
  } else if (state.view === "collection") {
    root.innerHTML = renderCollection();
  } else if (state.view === "custom") {
    root.innerHTML = renderCustomBuilder();
  }
  applyI18nToStaticDom();
  updateHeaderMode();
  renderCart();
}

function renderHome() {
  const slide = window.SITE_CONFIG.heroSlides[state.heroIndex];
  const { categories, products, customPricing } = window.STORE_DATA;

  const counts = {};
  products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });

  // Featured picks on Home (filterable by top collections, 12 balanced cards)
  let featured = [];
  if (state.homeFeaturedCat === "all") {
    // Round-robin pick 12 diverse patches across all 10 collections
    const byCat = {};
    products.forEach((p) => { (byCat[p.category] = byCat[p.category] || []).push(p); });
    const keys = categories.map((c) => c.id);
    let r = 0;
    while (featured.length < 12 && r < 5) {
      for (const k of keys) {
        if (featured.length >= 12) break;
        if (byCat[k] && byCat[k][r]) featured.push(byCat[k][r]);
      }
      r++;
    }
  } else {
    featured = products.filter((p) => p.category === state.homeFeaturedCat).slice(0, 12);
  }

  return `
    <!-- 1. Editorial 3-Slide Hero Banner -->
    <section class="relative h-[82vh] min-h-[540px] max-h-[780px] w-full overflow-hidden bg-slate-900"
      onmouseenter="state.heroPaused=true" onmouseleave="state.heroPaused=false">
      <img key="${state.heroIndex}" src="${esc(slide.image)}" alt="Hero showcase"
        class="hero-slide-img absolute inset-0 w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-b from-slate-900/65 via-slate-900/50 to-slate-900/72"></div>

      <div class="relative z-10 h-full max-w-4xl mx-auto px-5 sm:px-8 flex flex-col items-center justify-center text-center text-white pt-16">
        <div class="anim-sub text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-white/85 mb-4">
          ${t(slide.eyebrowKey)}
        </div>
        <h1 class="anim-title font-heading text-3xl sm:text-5xl md:text-6xl font-extrabold uppercase leading-[1.08] max-w-4xl drop-shadow-sm">
          ${t(slide.titleKey)}
        </h1>
        <p class="anim-sub text-sm sm:text-lg text-white/90 max-w-2xl mt-5 leading-relaxed">
          ${t(slide.subtitleKey)}
        </p>
        <div class="anim-cta mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <button onclick="${slide.action}"
            class="btn-svg bg-[#1d63b8] hover:bg-[#14498a] text-white font-bold px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2.5 shadow-xl transition">
            ${ICONS.grid}
            <span>${t(slide.ctaKey)}</span>
            ${ICONS.arrowRight}
          </button>
          <button onclick="navigate('custom')"
            class="btn-svg bg-white/95 hover:bg-white text-slate-900 font-bold px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2 shadow-lg transition">
            ${ICONS.fileText}
            <span data-i18n="cta_quote">${t("cta_quote")}</span>
          </button>
        </div>
      </div>

      <button onclick="setHeroSlide(${state.heroIndex - 1})" aria-label="Previous slide"
        class="absolute left-3 sm:left-7 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white flex items-center justify-center transition">
        ${ICONS.chevLeft}
      </button>
      <button onclick="setHeroSlide(${state.heroIndex + 1})" aria-label="Next slide"
        class="absolute right-3 sm:right-7 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white flex items-center justify-center transition">
        ${ICONS.chevRight}
      </button>

      <div class="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        ${window.SITE_CONFIG.heroSlides.map((_, i) => `
          <button onclick="setHeroSlide(${i})" aria-label="Slide ${i + 1}"
            class="h-2 rounded-full transition-all ${i === state.heroIndex ? "w-8 bg-[#e97e1b]" : "w-2.5 bg-white/55 hover:bg-white"}"></button>
        `).join("")}
      </div>
    </section>

    <!-- Retail Assurance Strip -->
    <section class="bg-[#f7f5f0] border-b border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm font-semibold text-slate-700">
        <div class="flex items-center justify-center gap-2">${ICONS.check}<span>${products.length} Ready-to-Ship Individual SKUs</span></div>
        <div class="flex items-center justify-center gap-2">${ICONS.check}<span>4-View Studio, Size &amp; Scene Photos</span></div>
        <div class="flex items-center justify-center gap-2">${ICONS.check}<span>Exact cm &amp; Inch Measurements</span></div>
        <div class="flex items-center justify-center gap-2">${ICONS.check}<span>30-Second Heat-Seal Iron-On Backing</span></div>
      </div>
    </section>

    <!-- 2. 10 Curated Collections Grid -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${t("sec_cat_title")}</h2>
          <p class="text-slate-500 mt-1.5 text-sm sm:text-base">${t("sec_cat_sub")}</p>
        </div>
        <button onclick="navigate('collection', 'all')" class="btn-svg text-[#1d63b8] font-bold text-sm inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto">
          <span>${t("cta_browse")} (${products.length})</span>
          ${ICONS.arrowRight}
        </button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        ${categories.map((cat) => `
          <button onclick="navigate('collection', '${cat.id}')"
            class="group bg-white rounded-2xl overflow-hidden text-left border border-[#e7e4dc] shadow-xs hover:shadow-xl hover:border-[#1d63b8]/40 hover:-translate-y-1 transition-all duration-300 flex flex-col">
            <div class="relative aspect-square w-full overflow-hidden bg-[#f7f5f0]">
              <img src="${esc(cat.image)}" alt="${esc(cat.title)}" loading="lazy"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-106" />
              <span class="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-[#1d63b8] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs border border-slate-100">
                ${counts[cat.id] || 0} SKUs
              </span>
            </div>
            <div class="p-3.5 flex-1 flex flex-col justify-between bg-white">
              <div>
                <h3 class="font-heading font-extrabold text-sm text-slate-900 group-hover:text-[#1d63b8] transition leading-snug line-clamp-1">${esc(cat.title)}</h3>
                <p class="text-[11px] text-slate-500 mt-1 line-clamp-1">${esc(cat.subtitle)}</p>
              </div>
              <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-[#1d63b8]">
                <span>Shop Collection</span>
                <span class="transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
              </div>
            </div>
          </button>
        `).join("")}
      </div>
    </section>

    <!-- 3. Curated Individual Ready-to-Ship Showcase -->
    <section class="bg-[#f7f5f0] mt-16 py-16 border-y border-slate-200/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${t("sec_best_title")}</h2>
            <p class="text-slate-500 mt-1.5 text-sm sm:text-base">Hover any patch for a live denim jacket preview, or click to inspect all 4 studio, size &amp; lifestyle photos.</p>
          </div>
          <button onclick="navigate('collection', 'all')" class="btn-svg bg-white border border-slate-200 hover:border-[#1d63b8] text-slate-800 font-bold px-5 py-2.5 rounded-full text-xs inline-flex items-center gap-2 transition self-start md:self-auto">
            ${ICONS.grid}
            <span>Explore Full Catalog (${products.length})</span>
          </button>
        </div>

        <!-- Quick Home Filter Pills -->
        <div class="flex flex-wrap items-center gap-2 mb-6">
          <button onclick="state.homeFeaturedCat='all'; render();"
            class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${state.homeFeaturedCat === "all" ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-600 border-slate-200 hover:border-[#1d63b8]"}">
            Featured Mix
          </button>
          ${categories.map((c) => `
            <button onclick="state.homeFeaturedCat='${c.id}'; render();"
              class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${state.homeFeaturedCat === c.id ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-600 border-slate-200 hover:border-[#1d63b8]"}">
              ${esc(c.title)}
            </button>
          `).join("")}
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          ${featured.map(renderProductCard).join("")}
        </div>

        <div class="mt-10 text-center">
          <button onclick="navigate('collection', '${state.homeFeaturedCat}')"
            class="btn-svg bg-[#1d63b8] hover:bg-[#14498a] text-white font-bold px-8 py-3.5 rounded-full text-sm inline-flex items-center gap-2 shadow-md transition">
            <span>Browse All ${state.homeFeaturedCat === "all" ? products.length : (counts[state.homeFeaturedCat] || 0)} Patches</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    </section>

    <!-- 4. Craftsmanship & Real Application Showcase -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-18 mt-14 space-y-16">
      <div class="grid lg:grid-cols-2 gap-10 items-center">
        <div class="rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-slate-100">
          <img src="./assets/hero/hero_custom_studio.webp" alt="Embroidered Patches Craft Studio" loading="lazy" class="w-full h-full object-cover" />
        </div>
        <div>
          <span class="inline-block text-xs font-extrabold uppercase tracking-widest text-[#e97e1b] mb-3">${t("sec_zig1_tag")}</span>
          <h2 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${t("sec_zig1_title")}</h2>
          <p class="text-slate-600 leading-relaxed mb-6">${t("sec_zig1_desc")}</p>
          <ul class="space-y-2.5 text-sm font-medium text-slate-700">
            <li class="flex items-center gap-2.5">${ICONS.check}<span>Dense embroidered twill, chenille &amp; rhinestone craft options</span></li>
            <li class="flex items-center gap-2.5">${ICONS.check}<span>30-second household iron-on heat-seal backing (or sew-on)</span></li>
            <li class="flex items-center gap-2.5">${ICONS.check}<span>Every item documented with exact cm/inch sizing &amp; scene views</span></li>
          </ul>
        </div>
      </div>

      <div class="grid lg:grid-cols-2 gap-10 items-center">
        <div class="order-2 lg:order-1">
          <span class="inline-block text-xs font-extrabold uppercase tracking-widest text-[#1d63b8] mb-3">${t("sec_zig2_tag")}</span>
          <h2 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${t("sec_zig2_title")}</h2>
          <p class="text-slate-600 leading-relaxed mb-7">${t("sec_zig2_desc")}</p>
          <div class="flex flex-wrap gap-3">
            <button onclick="navigate('custom')" class="btn-svg bg-[#1d63b8] hover:bg-[#14498a] text-white font-bold px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 transition shadow-md">
              ${ICONS.upload}
              <span>${t("hero2_cta")}</span>
            </button>
            <button onclick="navigate('custom','bulk')" class="btn-svg bg-[#f7f5f0] hover:bg-slate-200/70 text-slate-800 font-bold px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 transition">
              ${ICONS.fileText}
              <span>${t("hero3_cta")}</span>
            </button>
          </div>
        </div>
        <div class="order-1 lg:order-2 rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-slate-100">
          <img src="./assets/hero/hero_wholesale_factory.webp" alt="Custom Patches on Apparel Rack" loading="lazy" class="w-full h-full object-cover" />
        </div>
      </div>
    </section>

    <!-- 5. Connected 5-Step Timeline -->
    <section class="bg-[#f7f5f0] py-18 mt-14 border-y border-slate-200/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <h2 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${t("sec_steps_title")}</h2>
          <p class="text-slate-500 mt-2 text-sm sm:text-base">${t("sec_steps_sub")}</p>
        </div>
        <div class="relative grid grid-cols-1 md:grid-cols-5 gap-8">
          <div class="hidden md:block absolute top-6 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-[#1d63b8]/30 via-[#1d63b8] to-[#e97e1b]"></div>
          ${[1, 2, 3, 4, 5].map((n) => `
            <div class="relative flex flex-col items-center text-center">
              <div class="w-12 h-12 rounded-full bg-white border-2 border-[#1d63b8] text-[#1d63b8] font-heading font-extrabold text-base flex items-center justify-center shadow-sm z-10">
                0${n}
              </div>
              <h3 class="font-heading font-bold text-slate-900 mt-4 text-base">${t(`step${n}_t`)}</h3>
              <p class="text-xs text-slate-500 mt-1 max-w-[180px]">${t(`step${n}_d`)}</p>
            </div>
          `).join("")}
        </div>
      </div>
    </section>

    <!-- 6. Custom Tier Pricing Section -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="grid lg:grid-cols-12 gap-10 items-center bg-gradient-to-br from-[#f7f5f0] via-white to-[#fff7ed] border border-slate-200/80 rounded-3xl p-6 sm:p-12">
        <div class="lg:col-span-5">
          <span class="inline-block bg-[#1d63b8]/10 text-[#1d63b8] text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-4">
            Zero Setup Fee
          </span>
          <h2 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${t("sec_pricing_title")}</h2>
          <p class="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">${t("sec_pricing_sub")}</p>
          <button onclick="navigate('custom')" class="btn-svg bg-[#e97e1b] hover:bg-[#cf6b10] text-white font-bold px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 shadow-md transition">
            ${ICONS.upload}
            <span>${t("hero2_cta")}</span>
            ${ICONS.arrowRight}
          </button>
        </div>
        <div class="lg:col-span-7 grid sm:grid-cols-2 gap-4">
          ${customPricing.tiers.map((tier, idx) => {
            const samplePrice = 8.99 * (1 - tier.discount);
            return `
              <div onclick="state.custom.qty=${tier.min}; navigate('custom');"
                class="cursor-pointer bg-white hover:border-[#1d63b8] border ${idx === 2 ? "border-[#1d63b8] ring-2 ring-[#1d63b8]/15" : "border-slate-200"} rounded-2xl p-5 shadow-xs hover:shadow-md transition">
                <div class="flex items-center justify-between">
                  <span class="font-heading font-extrabold text-slate-900 text-lg">${tier.label}</span>
                  ${tier.discount > 0 ? `<span class="text-xs font-bold text-[#e97e1b] bg-[#fff7ed] px-2.5 py-0.5 rounded-full">-${Math.round(tier.discount * 100)}%</span>` : `<span class="text-xs font-semibold text-slate-400">Standard</span>`}
                </div>
                <div class="mt-3 font-heading text-2xl font-extrabold text-[#1d63b8]">${fmtPrice(samplePrice)} <span class="text-xs font-normal text-slate-400">/ 3" patch</span></div>
                <div class="text-xs text-slate-500 mt-1">${tier.sub}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderProductCard(p) {
  const imgs = getProductImages(p);
  const primaryImg = imgs[0].src;
  const hoverImg = imgs[2] ? imgs[2].src : primaryImg;
  const priced = hasValidPrice(p);
  const sizeBadge = p.sizeCm && p.sizeIn ? `${p.sizeCm} (${p.sizeIn})` : (p.size || "Iron-On");

  return `
    <article class="product-card group bg-white border border-slate-200/85 rounded-2xl overflow-hidden flex flex-col">
      <div onclick="openProductModal('${esc(p.id)}')" class="product-img-wrap cursor-pointer aspect-square">
        <img src="${esc(primaryImg)}" alt="${esc(p.title)}" loading="lazy" class="product-img-primary" />
        <img src="${esc(hoverImg)}" alt="${esc(p.title)} on denim jacket" loading="lazy" class="product-img-hover" />
        <span class="absolute top-2.5 left-2.5 bg-white/95 text-slate-700 text-[10px] font-extrabold tracking-wide px-2 py-0.5 rounded-full shadow-xs border border-slate-100">
          ${esc(p.sku || p.id)}
        </span>
        <span class="absolute top-2.5 right-2.5 bg-slate-900/85 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
          4 Views
        </span>
        ${p.badge ? `<span class="absolute bottom-2.5 left-2.5 bg-[#1d63b8] text-white text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-xs">${esc(p.badge)}</span>` : ""}
      </div>
      <div class="p-3.5 sm:p-4 flex-1 flex flex-col">
        <div class="flex items-center gap-1 text-[11px] font-medium text-slate-500 truncate">
          ${ICONS.ruler}
          <span class="truncate">${esc(sizeBadge)}</span>
        </div>
        <h3 onclick="openProductModal('${esc(p.id)}')" class="cursor-pointer font-heading font-bold text-xs sm:text-sm text-slate-900 mt-1.5 line-clamp-2 hover:text-[#1d63b8] transition leading-snug">
          ${esc(p.title)}
        </h3>
        <div class="text-[11px] text-slate-400 mt-1 truncate">${esc(p.craft || "Embroidered · Iron-On")}</div>

        <div class="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-slate-100/90 mt-3">
          ${priced ? `
            <div class="min-w-0">
              <span class="font-heading font-extrabold text-sm sm:text-base text-slate-900">${fmtPrice(p.price)}</span>
              ${p.compareAt && Number(p.compareAt) > Number(p.price) ? `<span class="text-[11px] text-slate-400 line-through ml-1">${fmtPrice(p.compareAt)}</span>` : ""}
            </div>
            <button onclick="addStockToCart('${esc(p.id)}', 'Iron-On (Heat Seal)', 1)"
              class="btn-svg shrink-0 bg-[#1d63b8] hover:bg-[#14498a] text-white text-xs font-bold px-3 py-1.5 rounded-full inline-flex items-center gap-1 transition">
              ${ICONS.bag}
              <span>Add</span>
            </button>
          ` : `
            <span class="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full">
              Price TBD
            </span>
            <button onclick="openProductModal('${esc(p.id)}')"
              class="shrink-0 bg-[#f7f5f0] hover:bg-[#1d63b8] text-[#1d63b8] hover:text-white text-xs font-bold px-3 py-1.5 rounded-full transition">
              View &amp; Inquire
            </button>
          `}
        </div>
      </div>
    </article>
  `;
}

function getFilteredProducts() {
  const { products } = window.STORE_DATA;
  const q = state.searchQuery.trim().toLowerCase();
  let list = products.filter((p) => {
    if (state.activeCategory !== "all" && p.category !== state.activeCategory) return false;
    if (q) {
      const hay = `${p.sku || ""} ${p.title || ""} ${p.series || ""} ${p.craft || ""} ${p.sizeCm || ""} ${p.sizeIn || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sortBy === "sku") list = [...list].sort((a, b) => (a.sku || a.id).localeCompare(b.sku || b.id));
  if (state.sortBy === "price-asc") list = [...list].sort((a, b) => (hasValidPrice(a) ? Number(a.price) : 99999) - (hasValidPrice(b) ? Number(b.price) : 99999));
  if (state.sortBy === "price-desc") list = [...list].sort((a, b) => (hasValidPrice(b) ? Number(b.price) : -1) - (hasValidPrice(a) ? Number(a.price) : -1));
  return list;
}

function renderCollection() {
  const { categories, products } = window.STORE_DATA;
  const counts = {};
  products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });

  const filtered = getFilteredProducts();
  const visible = filtered.slice(0, state.visibleCount);
  const activeCat = categories.find((c) => c.id === state.activeCategory);

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-[#1d63b8] mb-1">
            Ready-to-Ship Catalog · ${filtered.length} Individual Designs
          </div>
          <h1 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900">
            ${activeCat ? esc(activeCat.title) : "All Embroidered Iron-On Patches"}
          </h1>
          ${activeCat ? `<p class="text-sm text-slate-500 mt-1">${esc(activeCat.subtitle)}</p>` : ""}
        </div>

        <!-- Search + Sort Controls -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative flex-1 sm:flex-none sm:w-64">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">${ICONS.search}</span>
            <input id="catalog-search-input" type="search" value="${esc(state.searchQuery)}"
              oninput="state.searchQuery = this.value; state.visibleCount = 24; renderCatalogGridOnly();"
              placeholder="Search SKU (e.g. XY-0001) or theme..."
              class="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#1d63b8]" />
          </div>
          <select onchange="state.sortBy = this.value; render();"
            class="text-sm border border-slate-200 rounded-xl px-3.5 py-2 bg-white font-medium text-slate-700">
            <option value="featured" ${state.sortBy === "featured" ? "selected" : ""}>Sort: Featured</option>
            <option value="sku" ${state.sortBy === "sku" ? "selected" : ""}>Sort: SKU (A–Z)</option>
            <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
            <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
          </select>
        </div>
      </div>

      <!-- 10 Collection Filter Pills -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6">
        <button onclick="state.activeCategory='all'; state.visibleCount=24; render();"
          class="shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition ${state.activeCategory === "all" ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
          All (${products.length})
        </button>
        ${categories.map((c) => `
          <button onclick="state.activeCategory='${c.id}'; state.visibleCount=24; render();"
            class="shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition ${state.activeCategory === c.id ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
            ${esc(c.title)} (${counts[c.id] || 0})
          </button>
        `).join("")}
      </div>

      <div id="catalog-results-container">
        ${renderCatalogGridHtml(filtered, visible)}
      </div>
    </section>
  `;
}

function renderCatalogGridHtml(filtered, visible) {
  if (filtered.length === 0) {
    return `
      <div class="text-center py-20 bg-[#f7f5f0] rounded-3xl border border-slate-200">
        <div class="font-heading font-bold text-lg text-slate-800">No patches matched "${esc(state.searchQuery)}"</div>
        <p class="text-sm text-slate-500 mt-1">Try searching another SKU or switch back to all collections.</p>
        <button onclick="state.searchQuery=''; state.activeCategory='all'; render();"
          class="mt-4 bg-[#1d63b8] text-white text-xs font-bold px-5 py-2.5 rounded-full">Reset Filters</button>
      </div>
    `;
  }
  const remaining = filtered.length - visible.length;
  return `
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
      ${visible.map(renderProductCard).join("")}
    </div>
    ${remaining > 0 ? `
      <div class="mt-10 text-center">
        <button onclick="state.visibleCount += 24; renderCatalogGridOnly();"
          class="bg-white hover:bg-[#1d63b8] text-[#1d63b8] hover:text-white border-2 border-[#1d63b8] font-bold px-8 py-3 rounded-full text-sm transition">
          Load More Patches (${remaining} remaining)
        </button>
      </div>
    ` : `
      <div class="mt-10 text-center text-xs text-slate-400 font-medium">
        Showing all ${filtered.length} designs in this view
      </div>
    `}
  `;
}

function renderCatalogGridOnly() {
  const container = document.getElementById("catalog-results-container");
  if (!container) return render();
  const filtered = getFilteredProducts();
  container.innerHTML = renderCatalogGridHtml(filtered, filtered.slice(0, state.visibleCount));
}

function getCustomUnitPrice() {
  const { baseBySize, backingAddon, tiers } = window.STORE_DATA.customPricing;
  const base = (baseBySize[state.custom.size] || 8.99) + (backingAddon[state.custom.backing] || 0);
  const tier = tiers.find((ti) => state.custom.qty >= ti.min && state.custom.qty <= ti.max) || tiers[tiers.length - 1];
  return { unit: base * (1 - tier.discount), discountPct: Math.round(tier.discount * 100) };
}

function renderCustomBuilder() {
  const { baseBySize, backingAddon } = window.STORE_DATA.customPricing;
  const pricing = getCustomUnitPrice();
  const total = pricing.unit * state.custom.qty;

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span class="inline-block bg-[#1d63b8]/10 text-[#1d63b8] text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
            Upload Artwork &amp; Live Price Calculator
          </span>
          <h1 class="font-heading text-2xl sm:text-4xl font-extrabold text-slate-900">Create Your Own Custom Iron-On Patches</h1>
        </div>
        <div class="inline-flex bg-[#f3f7fc] p-1 rounded-full border border-slate-200 self-start">
          <button onclick="state.customMode='instant'; render();"
            class="px-4 py-2 rounded-full text-xs font-bold transition ${state.customMode === "instant" ? "bg-[#1d63b8] text-white shadow-xs" : "text-slate-600"}">
            1–49 pcs (Instant Estimate)
          </button>
          <button onclick="state.customMode='bulk'; render();"
            class="px-4 py-2 rounded-full text-xs font-bold transition ${state.customMode === "bulk" ? "bg-[#1d63b8] text-white shadow-xs" : "text-slate-600"}">
            50+ pcs (Wholesale Quote)
          </button>
        </div>
      </div>

      ${state.customMode === "bulk" ? renderBulkQuoteForm() : `
        <div class="grid lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5 bg-[#f3f7fc] border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col items-center lg:sticky lg:top-24">
            <div class="w-full flex items-center justify-between text-xs font-bold text-slate-500 mb-6">
              <span>LIVE EMBROIDERY PREVIEW</span>
              <span>${state.custom.size} · ${state.custom.shape.toUpperCase()}</span>
            </div>
            <div class="w-60 h-60 sm:w-64 sm:h-64 bg-white patch-frame custom-preview-${state.custom.shape} flex items-center justify-center overflow-hidden p-3">
              ${state.custom.imageDataUrl
                ? `<img src="${state.custom.imageDataUrl}" alt="Custom preview" class="w-full h-full object-cover custom-preview-${state.custom.shape}" />`
                : `<div class="text-center text-slate-400 px-4 flex flex-col items-center">
                    <div class="w-12 h-12 rounded-full bg-[#1d63b8]/10 text-[#1d63b8] flex items-center justify-center mb-3">${ICONS.upload}</div>
                    <div class="text-sm font-bold text-slate-800">Upload Your Artwork</div>
                    <div class="text-xs text-slate-400 mt-1">PNG, JPG, SVG or Logo</div>
                  </div>`
              }
            </div>
            <label class="mt-6 w-full cursor-pointer bg-white hover:bg-slate-50 border-2 border-dashed border-[#1d63b8]/40 hover:border-[#1d63b8] rounded-2xl p-4 text-center transition">
              <input type="file" accept="image/*" class="hidden" onchange="handleCustomImageUpload(event)" />
              <div class="text-sm font-bold text-[#1d63b8] truncate">
                ${state.custom.fileName ? `Uploaded: ${esc(state.custom.fileName)}` : "Click to Upload Image / Logo"}
              </div>
              <div class="text-xs text-slate-500 mt-0.5">Free digital stitch proof sent within 12h before production</div>
            </label>
          </div>

          <div class="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">1. Patch Shape</label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                ${["circle", "square", "shield", "diecut"].map((sh) => `
                  <button onclick="state.custom.shape='${sh}'; render();"
                    class="py-2.5 px-3 rounded-xl border text-xs font-bold capitalize transition ${state.custom.shape === sh ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
                    ${sh === "diecut" ? "Die-Cut" : sh}
                  </button>
                `).join("")}
              </div>
            </div>
            <div>
              <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">2. Patch Size</label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                ${Object.keys(baseBySize).map((sz) => `
                  <button onclick="state.custom.size='${sz}'; render();"
                    class="py-2.5 px-3 rounded-xl border text-xs font-bold transition ${state.custom.size === sz ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
                    ${sz} (${fmtPrice(baseBySize[sz])})
                  </button>
                `).join("")}
              </div>
            </div>
            <div>
              <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">3. Backing Type</label>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                ${Object.keys(backingAddon).map((bk) => `
                  <button onclick="state.custom.backing='${bk}'; render();"
                    class="py-2.5 px-3 rounded-xl border text-xs font-bold transition ${state.custom.backing === bk ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
                    ${bk} ${backingAddon[bk] > 0 ? `(+${fmtPrice(backingAddon[bk])})` : "(Included)"}
                  </button>
                `).join("")}
              </div>
            </div>
            <div>
              <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">4. Quantity (1–49 pcs)</label>
              <div class="flex flex-wrap items-center gap-3">
                <input type="number" min="1" max="49" value="${state.custom.qty}"
                  onchange="state.custom.qty = Math.max(1, Math.min(49, parseInt(this.value) || 1)); render();"
                  class="w-24 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-center" />
                ${[1, 5, 10, 25].map((q) => `
                  <button onclick="state.custom.qty=${q}; render();"
                    class="px-3.5 py-2 rounded-xl text-xs font-bold border ${state.custom.qty === q ? "bg-[#e97e1b] border-[#e97e1b] text-white" : "border-slate-200 text-slate-600"}">
                    ${q} pcs
                  </button>
                `).join("")}
              </div>
            </div>
            <div class="bg-[#f3f7fc] border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div class="text-xs text-slate-500 font-semibold">
                  Unit Price: <strong class="text-slate-900">${fmtPrice(pricing.unit)}</strong>
                  ${pricing.discountPct > 0 ? `<span class="text-[#e97e1b] font-bold ml-1">(Save ${pricing.discountPct}%)</span>` : ""}
                </div>
                <div class="font-heading text-2xl font-extrabold text-[#1d63b8] mt-0.5">Est. Total: ${fmtPrice(total)}</div>
              </div>
              <button onclick="addCustomToCart()" class="btn-svg bg-[#1d63b8] hover:bg-[#14498a] text-white font-bold px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2 shadow-md transition">
                ${ICONS.bag}
                <span>Add Custom Patch to Bag</span>
                ${ICONS.arrowRight}
              </button>
            </div>
          </div>
        </div>
      `}
    </section>
  `;
}

function renderBulkQuoteForm() {
  return `
    <div class="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs">
      <h2 class="font-heading text-2xl font-extrabold text-slate-900 mb-2">Wholesale &amp; Bulk Custom Quote (50+ pcs)</h2>
      <p class="text-sm text-slate-500 mb-6">Get factory-direct tiered pricing and a free digital stitch proof within 12 hours.</p>
      <form onsubmit="handleQuickInquiry(event)" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <input name="name" required type="text" placeholder="Your Name / Brand" class="border border-slate-200 rounded-xl px-4 py-3 text-sm w-full" />
          <input name="contact" required type="text" placeholder="Email or WhatsApp" class="border border-slate-200 rounded-xl px-4 py-3 text-sm w-full" />
        </div>
        <input name="need" required type="text" placeholder="SKUs or quantity, size &amp; backing (e.g. 200 pcs 3 inch Iron-On)" class="border border-slate-200 rounded-xl px-4 py-3 text-sm w-full" />
        <button type="submit" class="btn-svg w-full bg-[#1d63b8] hover:bg-[#14498a] text-white font-bold py-3.5 rounded-full text-sm inline-flex items-center justify-center gap-2 transition">
          ${ICONS.send}
          <span>Request Free Quote &amp; Proof</span>
        </button>
      </form>
    </div>
  `;
}

function handleQuickInquiry(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const brand = window.SITE_CONFIG.brandName || "PATCHCRAFT";
  const wa = (window.SITE_CONFIG.whatsappNumber || "").replace(/[^0-9]/g, "");
  const msg = `Hi ${brand}, I'm ${fd.get("name")} (${fd.get("contact")}). Inquiry: ${fd.get("need")}`;
  showToast("Opening WhatsApp with your pre-filled inquiry...");
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
  e.target.reset();
}

function handleCustomImageUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  state.custom.fileName = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    state.custom.imageDataUrl = e.target.result;
    render();
    showToast("Artwork uploaded! Live preview updated.");
  };
  reader.readAsDataURL(file);
}

// ---------- Retail 4-View Product Modal ----------
function openProductModal(id) {
  const p = window.STORE_DATA.products.find((x) => x.id === id);
  if (!p) return;
  state.modal = {
    productId: p.id,
    activeImageIdx: 0,
    backing: p.backing || "Iron-On (Heat Seal)",
    qty: 1
  };
  renderProductModal();
  document.getElementById("product-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  document.getElementById("product-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

function setModalImage(idx) {
  state.modal.activeImageIdx = idx;
  renderProductModal();
}

function setModalBacking(bk) {
  state.modal.backing = bk;
  renderProductModal();
}

function stepModalQty(delta) {
  state.modal.qty = Math.max(1, state.modal.qty + delta);
  renderProductModal();
}

function inquireSingleOnWhatsApp(id) {
  const p = window.STORE_DATA.products.find((x) => x.id === id);
  if (!p) return;
  const brand = window.SITE_CONFIG.brandName || "PATCHCRAFT";
  const wa = (window.SITE_CONFIG.whatsappNumber || "").replace(/[^0-9]/g, "");
  const msg = `Hi ${brand}, I'd like pricing/order info for:\n- SKU: ${p.sku || p.id}\n- Product: ${p.title}\n- Size: ${p.sizeCm || ""} (${p.sizeIn || ""})\n- Backing: ${state.modal.backing}\n- Qty: ${state.modal.qty} pcs`;
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
}

function renderProductModal() {
  const p = window.STORE_DATA.products.find((x) => x.id === state.modal.productId);
  if (!p) return;
  const imgs = getProductImages(p).map((im) => ({
    ...im,
    shortLabel: im.label.replace(" Scene", "")
  }));
  const activeImg = imgs[state.modal.activeImageIdx] || imgs[0];
  const priced = hasValidPrice(p);
  const backingOptions = ["Iron-On (Heat Seal)", "Sew-On", "Velcro (Hook & Loop)"];
  const velcroAddon = state.modal.backing.includes("Velcro") ? 1.5 : 0;
  const effectiveUnit = priced ? Number(p.price) + velcroAddon : null;

  document.getElementById("product-modal-content").innerHTML = `
    <div class="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-5 sm:px-7 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 rounded-t-3xl">
      <div class="flex items-center gap-2 text-xs font-semibold text-slate-500 truncate">
        <button onclick="closeProductModal(); navigate('collection', '${esc(p.category)}')" class="text-[#1d63b8] hover:underline">${esc(getCategoryTitle(p.category))}</button>
        <span>/</span>
        <span class="font-bold text-slate-800">${esc(p.sku || p.id)}</span>
      </div>
      <button onclick="closeProductModal()" aria-label="Close modal" class="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 text-2xl leading-none flex items-center justify-center shrink-0">&times;</button>
    </div>

    <div class="p-5 sm:p-6">
      <div class="grid md:grid-cols-12 gap-6 items-start">
        <!-- Left: 4-View Gallery -->
        <div class="md:col-span-5 space-y-2.5">
          <div class="relative rounded-2xl overflow-hidden bg-[#fbfaf8] border border-slate-200/80 aspect-square">
            <img src="${esc(activeImg.src)}" alt="${esc(p.title)} - ${esc(activeImg.shortLabel)}" class="w-full h-full object-cover" />
            <span class="absolute top-3 left-3 bg-slate-900/80 text-white text-[11px] font-bold px-3 py-1 rounded-full">
              ${state.modal.activeImageIdx + 1}/${imgs.length} · ${esc(activeImg.shortLabel)}
            </span>
          </div>
          <div class="grid grid-cols-4 gap-2">
            ${imgs.map((im, idx) => `
              <button onclick="setModalImage(${idx})"
                class="gallery-thumb ${idx === state.modal.activeImageIdx ? "active" : "border-slate-200 hover:border-slate-400"} border-2 rounded-xl overflow-hidden bg-[#fbfaf8] text-left">
                <div class="aspect-square overflow-hidden">
                  <img src="${esc(im.src)}" alt="${esc(im.shortLabel)}" class="w-full h-full object-cover" />
                </div>
                <div class="px-1 py-1 text-[10px] font-bold text-center truncate ${idx === state.modal.activeImageIdx ? "bg-[#1d63b8] text-white" : "bg-white text-slate-600"}">
                  ${esc(im.shortLabel)}
                </div>
              </button>
            `).join("")}
          </div>
        </div>

        <!-- Right: Retail Details & Specs -->
        <div class="md:col-span-7 space-y-3.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              In Stock · Ships in 24–48h
            </span>
            <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              SKU: ${esc(p.sku || p.id)}
            </span>
          </div>

          <h2 class="font-heading text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">${esc(p.title)}</h2>

          ${priced ? `
            <div class="flex items-baseline gap-2.5">
              <span class="font-heading text-2xl sm:text-3xl font-extrabold text-[#1d63b8]">${fmtPrice(effectiveUnit)}</span>
              ${p.compareAt && Number(p.compareAt) > Number(p.price) ? `<span class="text-base text-slate-400 line-through">${fmtPrice(Number(p.compareAt) + velcroAddon)}</span>` : ""}
              <span class="text-xs text-slate-500">per patch</span>
            </div>
          ` : `
            <div class="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-3">
              <div class="text-xs font-extrabold uppercase tracking-wider text-amber-800">Price Pending · Ready for Instant Quote</div>
              <p class="text-xs text-amber-900/80 mt-0.5">Add this SKU to your bag to collect multiple designs and request one combined quote, or message us directly on WhatsApp.</p>
            </div>
          `}

          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${esc(p.description)}</p>

          <!-- Retail Specifications Table -->
          <div class="bg-[#f7f5f0] border border-slate-200/80 rounded-2xl p-3.5">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Product Specifications</div>
            <div class="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              <div class="min-w-0"><span class="text-slate-400">Size (cm):</span> <strong class="text-slate-800">${esc(p.sizeCm || "See Size Guide")}</strong></div>
              <div class="min-w-0"><span class="text-slate-400">Size (in):</span> <strong class="text-slate-800">${esc(p.sizeIn || "See Size Guide")}</strong></div>
              <div class="min-w-0"><span class="text-slate-400">Craft:</span> <strong class="text-slate-800 break-words">${esc(p.craft || "Embroidered")}</strong></div>
              <div class="min-w-0"><span class="text-slate-400">Series:</span> <strong class="text-slate-800 break-words">${esc(p.series || getCategoryTitle(p.category))}</strong></div>
            </div>
          </div>

          <!-- Backing Selector -->
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Backing Type</div>
            <div class="grid grid-cols-3 gap-2">
              ${backingOptions.map((bk) => `
                <button onclick="setModalBacking('${bk}')"
                  class="py-2 px-2 rounded-xl border text-[11px] font-bold transition ${state.modal.backing === bk ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
                  ${bk.replace(" (Heat Seal)", "").replace(" (Hook & Loop)", "")}${bk.includes("Velcro") && priced ? ` (+${fmtPrice(1.5)})` : ""}
                </button>
              `).join("")}
            </div>
          </div>

          <!-- Quantity + Primary CTA -->
          <div class="flex flex-wrap items-center gap-2.5 pt-1">
            <div class="inline-flex items-center border border-slate-200 rounded-full bg-white">
              <button onclick="stepModalQty(-1)" class="w-9 h-10 font-bold text-slate-600 hover:text-slate-900">-</button>
              <span class="w-8 text-center text-sm font-extrabold">${state.modal.qty}</span>
              <button onclick="stepModalQty(1)" class="w-9 h-10 font-bold text-slate-600 hover:text-slate-900">+</button>
            </div>
            <button onclick="addStockToCart('${esc(p.id)}', state.modal.backing, state.modal.qty); closeProductModal();"
              class="btn-svg flex-1 bg-[#1d63b8] hover:bg-[#14498a] text-white font-bold py-2.5 px-5 rounded-full text-sm inline-flex items-center justify-center gap-2 shadow-md transition">
              ${ICONS.bag}
              <span>${priced ? `Add to Bag · ${fmtPrice(effectiveUnit * state.modal.qty)}` : `Add SKU to Inquiry Bag (${state.modal.qty})`}</span>
            </button>
            <button onclick="inquireSingleOnWhatsApp('${esc(p.id)}')"
              class="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold py-2.5 px-4 rounded-full text-xs transition">
              WhatsApp
            </button>
          </div>

          <!-- Compact Iron-On & Trust Footer -->
          <div class="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div class="flex items-start gap-1.5">${ICONS.truck}<span>Fast US &amp; EU tracked shipping · Free over ${fmtPrice(35)}</span></div>
            <div class="flex items-start gap-1.5">${ICONS.shield}<span>30s iron-on heat seal · Wash-tested 50+ cycles</span></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------- Cart / Inquiry Bag + Shopify Checkout Adapter ----------
function addStockToCart(id, backing = "Iron-On (Heat Seal)", qty = 1) {
  const p = window.STORE_DATA.products.find((x) => x.id === id);
  if (!p) return;
  const priced = hasValidPrice(p);
  const velcroAddon = backing.includes("Velcro") ? 1.5 : 0;
  const unitPrice = priced ? Number(p.price) + velcroAddon : null;
  const key = `${p.id}__${backing}`;
  const imgs = getProductImages(p);

  const existing = state.cart.find((item) => item.key === key && !item.isCustom);
  if (existing) {
    existing.qty += qty;
    existing.price = unitPrice; // keep synced with latest catalog pricing
  } else {
    state.cart.push({
      key,
      id: p.id,
      sku: p.sku || p.id,
      title: p.title,
      price: unitPrice,
      qty,
      meta: `${p.sizeCm || p.size || "Standard"} · ${backing}`,
      backing,
      shopifyVariantId: p.shopifyVariantId || "",
      image: imgs[0].src,
      isCustom: false
    });
  }
  persistCart();
  renderCart();
  toggleCart(true);
}

function addCustomToCart() {
  const pricing = getCustomUnitPrice();
  state.cart.push({
    key: "custom-" + Date.now(),
    sku: "CUSTOM-PATCH",
    title: `Custom Patch (${state.custom.shape.toUpperCase()})`,
    price: pricing.unit,
    qty: state.custom.qty,
    meta: `${state.custom.size} · ${state.custom.backing}${state.custom.fileName ? ` · ${state.custom.fileName}` : ""}`,
    backing: state.custom.backing,
    shopifyVariantId: "",
    image: state.custom.imageDataUrl,
    isCustom: true
  });
  persistCart();
  renderCart();
  toggleCart(true);
}

function updateCartQty(key, delta) {
  const item = state.cart.find((i) => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== key);
  persistCart();
  renderCart();
}

function clearCart() {
  state.cart = [];
  persistCart();
  renderCart();
}

function buildCartSummaryText() {
  const brand = window.SITE_CONFIG.brandName || "PATCHCRAFT";
  const lines = [`Hi ${brand}, I'd like to place an order / request pricing for these patches:`];
  let subtotal = 0;
  let allPriced = true;
  state.cart.forEach((item, i) => {
    const pStr = item.price !== null && Number(item.price) > 0
      ? `${fmtPrice(item.price)} x ${item.qty} = ${fmtPrice(item.price * item.qty)}`
      : `Qty: ${item.qty} pcs (Price TBD)`;
    if (item.price !== null && Number(item.price) > 0) subtotal += Number(item.price) * item.qty;
    else allPriced = false;
    lines.push(`${i + 1}. [${item.sku || item.id}] ${item.title} (${item.meta}) — ${pStr}`);
  });
  if (allPriced && subtotal > 0) {
    lines.push(`\nEstimated Subtotal: ${fmtPrice(subtotal)}`);
  }
  return lines.join("\n");
}

async function handleCheckout() {
  if (state.cart.length === 0) return;
  const shopify = window.SITE_CONFIG.shopify || {};
  const allHaveVariantIds = state.cart.every((i) => i.shopifyVariantId && !i.isCustom);
  const allPriced = state.cart.every((i) => i.price !== null && Number(i.price) > 0);

  // Path A: Real Shopify Storefront API Checkout (activates immediately once storeDomain + token configured!)
  if (shopify.enabled && shopify.storeDomain && shopify.storefrontAccessToken && allHaveVariantIds && allPriced) {
    showToast("Creating secure Shopify checkout session...");
    try {
      const domain = shopify.storeDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
      const lines = state.cart.map((item) => ({
        merchandiseId: item.shopifyVariantId.startsWith("gid://")
          ? item.shopifyVariantId
          : `gid://shopify/ProductVariant/${item.shopifyVariantId}`,
        quantity: item.qty,
        attributes: [
          { key: "SKU", value: item.sku || item.id },
          { key: "Backing", value: item.backing || "Iron-On" }
        ]
      }));
      const res = await fetch(`https://${domain}/api/2025-01/graphql.json`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Storefront-Access-Token": shopify.storefrontAccessToken
        },
        body: JSON.stringify({
          query: `mutation cartCreate($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
          variables: { input: { lines } }
        })
      });
      const json = await res.json();
      const checkoutUrl = json?.data?.cartCreate?.cart?.checkoutUrl;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }
      throw new Error(json?.data?.cartCreate?.userErrors?.[0]?.message || "Shopify checkout error");
    } catch (err) {
      showToast(`Shopify API notice: ${err.message}. Falling back to WhatsApp order.`);
    }
  }

  // Path B: Shopify Cart Permalink (when storeDomain + numeric Variant IDs are configured without token)
  if (shopify.enabled && shopify.storeDomain && allHaveVariantIds && allPriced) {
    const domain = shopify.storeDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
    const parts = state.cart.map((i) => `${i.shopifyVariantId.replace(/\D/g, "")}:${i.qty}`);
    window.location.href = `https://${domain}/cart/${parts.join(",")}`;
    return;
  }

  // Path C: Pre-Shopify / Inquiry Mode -> Send itemized SKU order directly via WhatsApp
  const wa = (window.SITE_CONFIG.whatsappNumber || "").replace(/[^0-9]/g, "");
  const text = buildCartSummaryText();
  showToast("Opening WhatsApp with your itemized SKU list...");
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, "_blank");
}

function copyCartSummary() {
  const text = buildCartSummaryText();
  navigator.clipboard?.writeText(text).then(() => {
    showToast("Itemized SKU list copied! Paste into Email or WhatsApp.");
  }).catch(() => {
    showToast("Ready to send via WhatsApp.");
  });
}

function renderCart() {
  // Sync latest prices from STORE_DATA in case user updated prices in admin
  const prodMap = new Map(window.STORE_DATA.products.map((p) => [p.id, p]));
  state.cart.forEach((item) => {
    if (!item.isCustom && prodMap.has(item.id)) {
      const p = prodMap.get(item.id);
      const velcroAddon = (item.backing || "").includes("Velcro") ? 1.5 : 0;
      item.price = hasValidPrice(p) ? Number(p.price) + velcroAddon : null;
      item.shopifyVariantId = p.shopifyVariantId || "";
    }
  });

  const totalCount = state.cart.reduce((s, i) => s + i.qty, 0);
  const pricedItems = state.cart.filter((i) => i.price !== null && Number(i.price) > 0);
  const unpricedCount = state.cart.length - pricedItems.length;
  const subtotal = pricedItems.reduce((s, i) => s + Number(i.price) * i.qty, 0);

  const badge = document.getElementById("cart-badge");
  if (badge) badge.textContent = totalCount;

  const subTitle = document.getElementById("cart-mode-subtitle");
  if (subTitle) {
    subTitle.textContent = unpricedCount > 0 ? "Order & SKU Inquiry List" : "Ready-to-ship retail bag";
  }

  const shipBar = document.getElementById("cart-shipping-bar");
  if (shipBar) {
    if (unpricedCount > 0 && subtotal === 0) {
      shipBar.innerHTML = `
        <div class="font-semibold text-slate-700">
          Add multiple SKUs here to send <strong>1 consolidated pricing &amp; shipping inquiry</strong>.
        </div>
      `;
    } else {
      const remaining = Math.max(0, 35 - subtotal);
      const pct = Math.min(100, (subtotal / 35) * 100);
      shipBar.innerHTML = `
        <div class="font-semibold text-slate-700 mb-1.5">
          ${remaining === 0 ? "You unlocked <strong>FREE US &amp; EU Shipping</strong>!" : `Add <strong>${fmtPrice(remaining)}</strong> more for Free US &amp; EU Shipping`}
        </div>
        <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div class="h-full bg-[#22c55e] transition-all" style="width:${pct}%"></div>
        </div>
      `;
    }
  }

  const itemsEl = document.getElementById("cart-items");
  if (itemsEl) {
    itemsEl.innerHTML = state.cart.length === 0
      ? `<div class="text-center py-16 text-slate-400 text-sm">Your bag is empty.<br/><button onclick="toggleCart(false); navigate('collection','all')" class="mt-3 text-[#1d63b8] font-bold hover:underline">Browse Ready-to-Ship Patches &rarr;</button></div>`
      : state.cart.map((item) => `
        <div class="flex gap-3 border border-slate-200 rounded-2xl p-3 bg-white">
          <div class="w-16 h-16 rounded-xl bg-[#fafbfd] border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
            ${item.image ? `<img src="${esc(item.image)}" class="w-full h-full object-cover" />` : ICONS.upload}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-extrabold text-[#1d63b8] bg-[#f3f7fc] px-2 py-0.5 rounded-full">${esc(item.sku || item.id)}</span>
              <button onclick="updateCartQty('${esc(item.key)}', -${item.qty})" class="text-[11px] text-slate-400 hover:text-red-500">Remove</button>
            </div>
            <div class="font-bold text-xs sm:text-sm text-slate-900 truncate mt-1">${esc(item.title)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5 truncate">${esc(item.meta)}</div>
            <div class="flex items-center justify-between mt-2">
              <div class="inline-flex items-center border border-slate-200 rounded-lg text-xs">
                <button onclick="updateCartQty('${esc(item.key)}', -1)" class="px-2.5 py-1 font-bold">-</button>
                <span class="px-2 font-bold">${item.qty}</span>
                <button onclick="updateCartQty('${esc(item.key)}', 1)" class="px-2.5 py-1 font-bold">+</button>
              </div>
              <div class="font-extrabold text-sm ${item.price ? "text-[#1d63b8]" : "text-amber-700"}">
                ${item.price ? fmtPrice(item.price * item.qty) : "Price TBD"}
              </div>
            </div>
          </div>
        </div>
      `).join("");
  }

  const shopify = window.SITE_CONFIG.shopify || {};
  const shopifyLive = Boolean(shopify.enabled && shopify.storeDomain && unpricedCount === 0);
  const ctaLabel = shopifyLive
    ? "Proceed to Shopify Checkout"
    : (unpricedCount > 0 ? "Send SKU Inquiry via WhatsApp" : "Send Order via WhatsApp");

  const footerEl = document.getElementById("cart-footer");
  if (footerEl) {
    footerEl.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-semibold text-slate-600">${unpricedCount > 0 ? `Selected Items (${totalCount} pcs)` : "Subtotal"}</span>
        <span class="font-heading text-xl font-extrabold text-slate-900">
          ${unpricedCount > 0 && subtotal === 0 ? "Quote on Request" : fmtPrice(subtotal) + (unpricedCount > 0 ? " + TBD" : "")}
        </span>
      </div>
      <button onclick="handleCheckout()"
        ${state.cart.length === 0 ? "disabled" : ""}
        class="btn-svg w-full bg-[#1d63b8] hover:bg-[#14498a] disabled:opacity-40 text-white font-bold py-3.5 rounded-full text-sm inline-flex items-center justify-center gap-2 transition">
        <span>${ctaLabel}</span>
        ${ICONS.arrowRight}
      </button>
      ${state.cart.length > 0 ? `
        <div class="mt-2.5 flex items-center justify-between text-xs">
          <button onclick="copyCartSummary()" class="text-slate-600 hover:text-[#1d63b8] font-semibold">Copy SKU List</button>
          <button onclick="clearCart()" class="text-slate-400 hover:text-red-500 font-semibold">Clear Bag</button>
        </div>
      ` : ""}
    `;
  }
}

function toggleCart(open) {
  document.getElementById("cart-drawer").classList.toggle("hidden", !open);
}

// ---------- Policy & Care Guide Modals ----------
function openPolicyModal(type) {
  const contents = {
    iron: {
      title: "30-Second Iron-On Care Guide",
      html: `
        <ol class="list-decimal pl-5 space-y-2.5 text-sm text-slate-600 leading-relaxed">
          <li><strong>Prepare fabric:</strong> Lay your denim jacket, cap, backpack, or cotton garment flat on a firm, heat-safe surface. Pre-iron the placement area for 5 seconds to remove moisture.</li>
          <li><strong>Position patch:</strong> Place the embroidered patch adhesive-side down and cover it with a thin cotton cloth or parchment paper.</li>
          <li><strong>Press firmly (no steam):</strong> Set household iron to Cotton / High (~150°C / 300°F, steam OFF). Press firmly straight down for <strong>25–30 seconds</strong>.</li>
          <li><strong>Seal from reverse:</strong> Flip the garment inside-out and press the back side for another 15–20 seconds. Let cool completely before wearing.</li>
        </ol>
        <div class="mt-4 p-3.5 rounded-2xl bg-[#f3f7fc] text-xs text-slate-600">
          <strong>Washing tip:</strong> Turn garment inside-out, machine wash cold gentle cycle, air dry. For heavy-wear leather, nylon, or waterproof bags, we recommend adding a few perimeter stitches.
        </div>
      `
    },
    shipping: {
      title: "Shipping & Delivery (US & Europe)",
      html: `
        <div class="space-y-3 text-sm text-slate-600 leading-relaxed">
          <p><strong>Ready-to-Ship Patches:</strong> Dispatched within 24–48 business hours with door-to-door tracking.</p>
          <p><strong>Estimated Transit Times:</strong></p>
          <ul class="list-disc pl-5 space-y-1">
            <li>United States &amp; Canada: 5–9 business days (Express 3–5 days available)</li>
            <li>United Kingdom &amp; EU: 5–8 business days (IOSS tax-friendly shipping)</li>
            <li>Rest of World: 7–14 business days</li>
          </ul>
          <p><strong>Free Shipping:</strong> Automatic free tracked shipping on retail orders over <strong>$35 USD</strong>.</p>
        </div>
      `
    },
    returns: {
      title: "Returns & Quality Guarantee",
      html: `
        <div class="space-y-3 text-sm text-slate-600 leading-relaxed">
          <p><strong>Ready-to-Ship Items:</strong> Unused patches in original condition may be returned or exchanged within <strong>30 days</strong> of delivery.</p>
          <p><strong>Quality Assurance:</strong> Every patch is inspected for stitch density, clean merrowed/laser borders, and adhesive integrity. If anything arrives damaged or incorrect, we replace it free of charge.</p>
          <p><strong>Custom Orders:</strong> Every custom order includes a free digital stitch proof for your approval before production begins.</p>
        </div>
      `
    },
    privacy: {
      title: "Privacy Policy",
      html: `
        <div class="space-y-3 text-sm text-slate-600 leading-relaxed">
          <p>We only use the contact information and artwork files you submit to fulfill your orders, prepare custom stitch proofs, and provide shipping updates.</p>
          <p>Payment processing (when online checkout is active) is handled securely via Shopify Payments / PayPal with industry-standard TLS encryption — we never store your card details.</p>
          <p>For data inquiries or deletion requests, contact <strong>${esc(window.SITE_CONFIG.email || "hello@patchcraft-studio.com")}</strong>.</p>
        </div>
      `
    }
  };
  const c = contents[type] || contents.iron;
  document.getElementById("policy-modal-content").innerHTML = `
    <div class="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
      <h3 class="font-heading font-extrabold text-xl text-slate-900">${c.title}</h3>
      <button onclick="closePolicyModal()" class="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 text-2xl leading-none flex items-center justify-center">&times;</button>
    </div>
    ${c.html}
  `;
  document.getElementById("policy-modal").classList.remove("hidden");
}

function closePolicyModal() {
  document.getElementById("policy-modal").classList.add("hidden");
}

// ---------- Locale Selector Bindings ----------
["lang-select", "mobile-lang-select"].forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = state.lang;
  el.addEventListener("change", (e) => {
    state.lang = e.target.value;
    localStorage.setItem("patchcraft_lang", state.lang);
    syncLocaleSelectors();
    render();
  });
});

["currency-select", "mobile-currency-select"].forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = state.currency;
  el.addEventListener("change", (e) => {
    state.currency = e.target.value;
    localStorage.setItem("patchcraft_currency", state.currency);
    syncLocaleSelectors();
    render();
  });
});

// Close dropdown on outside click
document.addEventListener("click", (e) => {
  const dd = document.getElementById("collections-dropdown");
  if (dd && !dd.contains(e.target)) dd.classList.remove("open");
});

// Load local preview overrides ONLY if saved against the current catalogVersion (prevents stale cache bug!)
(function loadVersionedLocalPreview() {
  const ver = localStorage.getItem("patchcraft_local_version");
  if (ver && ver === window.STORE_DATA.catalogVersion) {
    try {
      const lp = localStorage.getItem("patchcraft_local_products");
      if (lp) window.STORE_DATA.products = JSON.parse(lp);
      const lc = localStorage.getItem("patchcraft_local_config");
      if (lc) Object.assign(window.SITE_CONFIG, JSON.parse(lc));
    } catch (_) {}
  } else {
    localStorage.removeItem("patchcraft_local_products");
    localStorage.removeItem("patchcraft_local_config");
    localStorage.removeItem("patchcraft_local_version");
  }
})();

syncLocaleSelectors();
render();
detectCountryByGeoIP();
