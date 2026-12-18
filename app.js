// PATCHCRAFT Upgraded Storefront Logic (b2b-website-visual-optimization + Patch Collection B2C/Custom)

const ICONS = {
  grid: `<svg class="w-4 h-4 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
  arrowRight: `<svg class="w-4 h-4 icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  fileText: `<svg class="w-4 h-4 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  send: `<svg class="w-4 h-4 icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  upload: `<svg class="w-5 h-5 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  bag: `<svg class="w-4 h-4 icon-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  check: `<svg class="w-4 h-4 text-[#1d63b8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  chevLeft: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
  chevRight: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`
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

async function detectCountryByGeoIP() {
  if (localStorage.getItem("patchcraft_lang") || localStorage.getItem("patchcraft_currency")) return;
  try {
    const res = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(3500) });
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
      document.getElementById("lang-select").value = state.lang;
      document.getElementById("currency-select").value = state.currency;
      render();
    }
  } catch (_) {}
}

const state = {
  view: "home",
  activeCategory: "all",
  sortBy: "featured",
  lang: detectInitialLang(),
  currency: detectInitialCurrency(),
  heroIndex: 0,
  heroPaused: false,
  cart: [],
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

function t(key) {
  return (window.I18N[state.lang] && window.I18N[state.lang][key]) || window.I18N.en[key] || key;
}

function fmtPrice(usd) {
  const c = window.STORE_DATA.currencies[state.currency];
  return `${c.symbol}${(usd * c.rate).toFixed(2)}`;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}

function applyI18nToStaticDom() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
}

function updateHeaderMode() {
  const header = document.getElementById("site-header");
  if (state.view === "home" && window.scrollY <= 40) {
    header.classList.add("transparent-mode");
    header.classList.remove("solid-mode");
  } else {
    header.classList.remove("transparent-mode");
    header.classList.add("solid-mode");
  }
}

window.addEventListener("scroll", updateHeaderMode);

function navigate(view, param = null) {
  state.view = view;
  if (view === "collection") state.activeCategory = param || "all";
  if (view === "custom") state.customMode = param === "bulk" ? "bulk" : "instant";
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
}, 6500);

function render() {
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

  return `
    <!-- 1. Full-Width 3-Slide Ken Burns Hero Banner -->
    <section class="relative h-[86vh] min-h-[580px] max-h-[820px] w-full overflow-hidden bg-slate-900"
      onmouseenter="state.heroPaused=true" onmouseleave="state.heroPaused=false">
      <img key="${state.heroIndex}" src="${slide.image}" alt="Hero"
        class="hero-slide-img absolute inset-0 w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-b from-slate-900/55 via-slate-900/40 to-slate-900/65"></div>

      <div class="relative z-10 h-full max-w-5xl mx-auto px-6 flex flex-col items-center justify-center text-center text-white pt-14">
        <span class="anim-sub inline-block bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-5">
          ${t(slide.eyebrowKey)}
        </span>
        <h1 class="anim-title font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold uppercase leading-[1.08] max-w-4xl drop-shadow-sm">
          ${t(slide.titleKey)}
        </h1>
        <p class="anim-sub text-base sm:text-lg text-white/90 max-w-2xl mt-5 leading-relaxed">
          ${t(slide.subtitleKey)}
        </p>
        <div class="anim-cta mt-8 flex flex-wrap items-center justify-center gap-4">
          <button onclick="${slide.action}"
            class="btn-svg bg-[#1d63b8] hover:bg-[#154d92] text-white font-bold px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2.5 shadow-xl transition">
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

      <!-- Minimalist Left/Right Arrows -->
      <button onclick="setHeroSlide(${state.heroIndex - 1})" aria-label="Previous slide"
        class="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white flex items-center justify-center transition">
        ${ICONS.chevLeft}
      </button>
      <button onclick="setHeroSlide(${state.heroIndex + 1})" aria-label="Next slide"
        class="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white flex items-center justify-center transition">
        ${ICONS.chevRight}
      </button>

      <!-- Bottom Progress Dots -->
      <div class="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        ${window.SITE_CONFIG.heroSlides.map((_, i) => `
          <button onclick="setHeroSlide(${i})" aria-label="Slide ${i + 1}"
            class="h-2 rounded-full transition-all ${i === state.heroIndex ? "w-8 bg-[#f08a24]" : "w-2.5 bg-white/55 hover:bg-white"}"></button>
        `).join("")}
      </div>
    </section>

    <!-- 2. High-Res Photography Collection Gallery (Non-Tabular) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${t("sec_cat_title")}</h2>
          <p class="text-slate-500 mt-1.5 text-sm sm:text-base">${t("sec_cat_sub")}</p>
        </div>
        <button onclick="navigate('collection', 'all')" class="btn-svg text-[#1d63b8] font-bold text-sm inline-flex items-center gap-1.5 hover:underline">
          <span>${t("cta_browse")}</span>
          ${ICONS.arrowRight}
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        ${categories.map((cat) => `
          <button onclick="navigate('collection', '${cat.id}')"
            class="group relative h-72 rounded-3xl overflow-hidden text-left shadow-sm hover:shadow-xl transition">
            <img src="${cat.image}" alt="${cat.title}" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>
            <span class="absolute top-4 left-4 bg-white/90 text-[#1d63b8] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full">${cat.badge}</span>
            <div class="absolute bottom-5 left-5 right-5 text-white">
              <h3 class="font-heading font-extrabold text-lg leading-tight">${cat.title}</h3>
              <p class="text-xs text-white/85 mt-1">${cat.subtitle}</p>
            </div>
          </button>
        `).join("")}
      </div>
    </section>

    <!-- 3. Bestselling Ready-to-Ship B2C Patches -->
    <section class="bg-[#f5f8fc] mt-20 py-20 border-y border-slate-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${t("sec_best_title")}</h2>
            <p class="text-slate-500 mt-1.5 text-sm sm:text-base">${t("sec_best_sub")}</p>
          </div>
          <button onclick="navigate('collection', 'all')" class="btn-svg bg-white border border-slate-200 hover:border-[#1d63b8] text-slate-800 font-bold px-5 py-2.5 rounded-full text-xs inline-flex items-center gap-2 transition">
            ${ICONS.grid}
            <span>${t("cta_browse")}</span>
          </button>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-5">
          ${products.map(renderProductCard).join("")}
        </div>
      </div>
    </section>

    <!-- 4. Zig-Zag Visual Narrative Showcase -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-20 space-y-20">
      <div class="grid lg:grid-cols-2 gap-12 items-center">
        <div class="rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-slate-100">
          <img src="https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80" alt="Embroidery Craftsmanship" class="w-full h-full object-cover" />
        </div>
        <div>
          <span class="inline-block text-xs font-extrabold uppercase tracking-widest text-[#f08a24] mb-3">${t("sec_zig1_tag")}</span>
          <h2 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${t("sec_zig1_title")}</h2>
          <p class="text-slate-600 leading-relaxed mb-6">${t("sec_zig1_desc")}</p>
          <ul class="space-y-2.5 text-sm font-medium text-slate-700">
            <li class="flex items-center gap-2.5">${ICONS.check}<span>100% fade-resistant dense twill embroidery</span></li>
            <li class="flex items-center gap-2.5">${ICONS.check}<span>30-second household iron-on heat-seal adhesive</span></li>
            <li class="flex items-center gap-2.5">${ICONS.check}<span>Merrowed or precision laser-cut clean edges</span></li>
          </ul>
        </div>
      </div>

      <div class="grid lg:grid-cols-2 gap-12 items-center">
        <div class="order-2 lg:order-1">
          <span class="inline-block text-xs font-extrabold uppercase tracking-widest text-[#1d63b8] mb-3">${t("sec_zig2_tag")}</span>
          <h2 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${t("sec_zig2_title")}</h2>
          <p class="text-slate-600 leading-relaxed mb-7">${t("sec_zig2_desc")}</p>
          <div class="flex flex-wrap gap-3">
            <button onclick="navigate('custom')" class="btn-svg bg-[#1d63b8] hover:bg-[#154d92] text-white font-bold px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 transition shadow-md">
              ${ICONS.upload}
              <span>${t("hero2_cta")}</span>
            </button>
            <button onclick="navigate('custom','bulk')" class="btn-svg bg-[#f5f8fc] hover:bg-slate-200/70 text-slate-800 font-bold px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 transition">
              ${ICONS.fileText}
              <span>${t("hero3_cta")}</span>
            </button>
          </div>
        </div>
        <div class="order-1 lg:order-2 rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-slate-100">
          <img src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80" alt="Custom Patches Production" class="w-full h-full object-cover" />
        </div>
      </div>
    </section>

    <!-- 5. Connected 5-Step Horizontal Timeline -->
    <section class="bg-[#f5f8fc] py-20 border-y border-slate-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <h2 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${t("sec_steps_title")}</h2>
          <p class="text-slate-500 mt-2 text-sm sm:text-base">${t("sec_steps_sub")}</p>
        </div>
        <div class="relative grid grid-cols-1 md:grid-cols-5 gap-8">
          <div class="hidden md:block absolute top-6 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-[#1d63b8]/30 via-[#1d63b8] to-[#f08a24]"></div>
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

    <!-- 6. Split Transparent Pricing Section (Value Promise Left + Tier Cards Right) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
      <div class="grid lg:grid-cols-12 gap-10 items-center bg-gradient-to-br from-[#f5f8fc] via-white to-[#fff7ed] border border-slate-200/80 rounded-3xl p-8 sm:p-12">
        <div class="lg:col-span-5">
          <span class="inline-block bg-[#1d63b8]/10 text-[#1d63b8] text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-4">
            Zero Setup Fee
          </span>
          <h2 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">${t("sec_pricing_title")}</h2>
          <p class="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">${t("sec_pricing_sub")}</p>
          <button onclick="navigate('custom')" class="btn-svg bg-[#f08a24] hover:bg-[#dc7917] text-white font-bold px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 shadow-md transition">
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
                  ${tier.discount > 0 ? `<span class="text-xs font-bold text-[#f08a24] bg-[#fff7ed] px-2.5 py-0.5 rounded-full">-${Math.round(tier.discount * 100)}%</span>` : `<span class="text-xs font-semibold text-slate-400">Standard</span>`}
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
  return `
    <div class="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:shadow-lg hover:border-[#1d63b8]/40 transition flex flex-col">
      <div onclick="openProductModal('${p.id}')" class="relative cursor-pointer aspect-square overflow-hidden bg-slate-100">
        <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ${p.badge ? `<span class="absolute top-3 left-3 bg-white/95 text-[#1d63b8] text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full shadow-xs">${p.badge}</span>` : ""}
        <span class="absolute bottom-3 right-3 bg-slate-900/75 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">${p.stitchLabel}</span>
      </div>
      <div class="p-4 flex-1 flex flex-col">
        <div class="text-[11px] font-semibold text-slate-400 uppercase">${p.size} · Iron-On</div>
        <h3 onclick="openProductModal('${p.id}')" class="cursor-pointer font-heading font-bold text-sm text-slate-900 mt-1 line-clamp-2 hover:text-[#1d63b8] transition">${p.title}</h3>
        <div class="mt-auto pt-3 flex items-center justify-between gap-2">
          <div>
            <span class="font-heading font-extrabold text-base text-slate-900">${fmtPrice(p.price)}</span>
            ${p.compareAt ? `<span class="text-xs text-slate-400 line-through ml-1">${fmtPrice(p.compareAt)}</span>` : ""}
          </div>
          <button onclick="addStockToCart('${p.id}')" class="btn-svg bg-[#1d63b8] hover:bg-[#154d92] text-white text-xs font-bold px-3 py-2 rounded-full inline-flex items-center gap-1 transition">
            ${ICONS.bag}
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderCollection() {
  const { categories, products } = window.STORE_DATA;
  let filtered = products.filter((p) => state.activeCategory === "all" || p.category === state.activeCategory);
  if (state.sortBy === "price-asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (state.sortBy === "price-desc") filtered = [...filtered].sort((a, b) => b.price - a.price);

  const activeCat = categories.find((c) => c.id === state.activeCategory);
  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-10">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-[#1d63b8] mb-1">Ready-to-Ship B2C Catalog</div>
          <h1 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900">${activeCat ? activeCat.title : "All Iron-On Patches"}</h1>
        </div>
        <select onchange="state.sortBy = this.value; render();" class="text-sm border border-slate-200 rounded-xl px-3.5 py-2 bg-white self-start">
          <option value="featured" ${state.sortBy === "featured" ? "selected" : ""}>Sort: Featured</option>
          <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
          <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
        </select>
      </div>
      <div class="flex flex-wrap gap-2 mb-8">
        <button onclick="state.activeCategory='all'; render();"
          class="px-4 py-2 rounded-full text-xs font-bold border transition ${state.activeCategory === "all" ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
          All Patches
        </button>
        ${categories.map((c) => `
          <button onclick="state.activeCategory='${c.id}'; render();"
            class="px-4 py-2 rounded-full text-xs font-bold border transition ${state.activeCategory === c.id ? "bg-[#1d63b8] text-white border-[#1d63b8]" : "bg-white text-slate-700 border-slate-200 hover:border-[#1d63b8]"}">
            ${c.title}
          </button>
        `).join("")}
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-5">${filtered.map(renderProductCard).join("")}</div>
    </section>
  `;
}

function getCustomUnitPrice() {
  const { baseBySize, backingAddon, tiers } = window.STORE_DATA.customPricing;
  const base = (baseBySize[state.custom.size] || 8.99) + (backingAddon[state.custom.backing] || 0);
  const tier = tiers.find((t) => state.custom.qty >= t.min && state.custom.qty <= t.max) || tiers[tiers.length - 1];
  return { unit: base * (1 - tier.discount), discountPct: Math.round(tier.discount * 100) };
}

function renderCustomBuilder() {
  const { baseBySize, backingAddon } = window.STORE_DATA.customPricing;
  const pricing = getCustomUnitPrice();
  const total = pricing.unit * state.custom.qty;

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-10">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span class="inline-block bg-[#1d63b8]/10 text-[#1d63b8] text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
            Upload Artwork &amp; Live Price Calculator
          </span>
          <h1 class="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900">Create Your Own Custom Iron-On Patches</h1>
        </div>
        <div class="inline-flex bg-[#f5f8fc] p-1 rounded-full border border-slate-200 self-start">
          <button onclick="state.customMode='instant'; render();"
            class="px-4 py-2 rounded-full text-xs font-bold transition ${state.customMode === "instant" ? "bg-[#1d63b8] text-white shadow-xs" : "text-slate-600"}">
            1–49 pcs (Instant Order)
          </button>
          <button onclick="state.customMode='bulk'; render();"
            class="px-4 py-2 rounded-full text-xs font-bold transition ${state.customMode === "bulk" ? "bg-[#1d63b8] text-white shadow-xs" : "text-slate-600"}">
            50+ pcs (Bulk Quote)
          </button>
        </div>
      </div>

      ${state.customMode === "bulk" ? renderBulkQuoteForm() : `
        <div class="grid lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5 bg-[#f5f8fc] border border-slate-200 rounded-3xl p-8 flex flex-col items-center sticky top-24">
            <div class="w-full flex items-center justify-between text-xs font-bold text-slate-500 mb-6">
              <span>LIVE EMBROIDERY PREVIEW</span>
              <span>${state.custom.size} · ${state.custom.shape.toUpperCase()}</span>
            </div>
            <div class="w-64 h-64 bg-white patch-frame custom-preview-${state.custom.shape} flex items-center justify-center overflow-hidden p-3">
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
              <div class="text-sm font-bold text-[#1d63b8]">
                ${state.custom.fileName ? `Uploaded: ${state.custom.fileName}` : "Click to Upload Image / Logo"}
              </div>
              <div class="text-xs text-slate-500 mt-0.5">Free digital stitch proof sent before production</div>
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
                    class="px-3.5 py-2 rounded-xl text-xs font-bold border ${state.custom.qty === q ? "bg-[#f08a24] border-[#f08a24] text-white" : "border-slate-200 text-slate-600"}">
                    ${q} pcs
                  </button>
                `).join("")}
              </div>
            </div>
            <div class="bg-[#f5f8fc] border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div class="text-xs text-slate-500 font-semibold">
                  Unit Price: <strong class="text-slate-900">${fmtPrice(pricing.unit)}</strong>
                  ${pricing.discountPct > 0 ? `<span class="text-[#f08a24] font-bold ml-1">(Save ${pricing.discountPct}%)</span>` : ""}
                </div>
                <div class="font-heading text-2xl font-extrabold text-[#1d63b8] mt-0.5">Total: ${fmtPrice(total)}</div>
              </div>
              <button onclick="addCustomToCart()" class="btn-svg bg-[#1d63b8] hover:bg-[#154d92] text-white font-bold px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2 shadow-md transition">
                ${ICONS.bag}
                <span>Add Custom Patch to Cart</span>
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
    <div class="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 shadow-xs">
      <h2 class="font-heading text-2xl font-extrabold text-slate-900 mb-2">Wholesale &amp; Bulk Custom Quote (50+ pcs)</h2>
      <p class="text-sm text-slate-500 mb-6">Get factory-direct pricing and a free digital stitch proof within 12 hours.</p>
      <form onsubmit="handleQuickInquiry(event)" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <input name="name" required type="text" placeholder="Your Name / Brand" class="border border-slate-200 rounded-xl px-4 py-3 text-sm w-full" />
          <input name="contact" required type="text" placeholder="Email or WhatsApp" class="border border-slate-200 rounded-xl px-4 py-3 text-sm w-full" />
        </div>
        <input name="need" required type="text" placeholder="Quantity, size & backing (e.g. 200 pcs 3 inch Iron-On)" class="border border-slate-200 rounded-xl px-4 py-3 text-sm w-full" />
        <button type="submit" class="btn-svg w-full bg-[#1d63b8] hover:bg-[#154d92] text-white font-bold py-3.5 rounded-full text-sm inline-flex items-center justify-center gap-2 transition">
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
  const msg = `Hi PATCHCRAFT, I'm ${fd.get("name")} (${fd.get("contact")}). Inquiry: ${fd.get("need")}`;
  showToast("Inquiry received! Opening WhatsApp with your pre-filled quote request.");
  window.open(`https://wa.me/${window.SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank");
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

function openProductModal(id) {
  const p = window.STORE_DATA.products.find((x) => x.id === id);
  if (!p) return;
  const modal = document.getElementById("product-modal");
  document.getElementById("product-modal-content").innerHTML = `
    <div class="p-6 sm:p-8">
      <div class="flex justify-end">
        <button onclick="closeProductModal()" class="text-slate-400 hover:text-slate-900 text-2xl leading-none">&times;</button>
      </div>
      <div class="grid md:grid-cols-2 gap-8 items-center mt-1">
        <div class="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
          <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover" />
        </div>
        <div>
          <div class="text-xs font-bold uppercase text-[#1d63b8] mb-1">${p.size} · ${p.backing}</div>
          <h2 class="font-heading text-2xl font-extrabold text-slate-900">${p.title}</h2>
          <div class="mt-3 font-heading text-2xl font-extrabold text-[#1d63b8]">${fmtPrice(p.price)}</div>
          <p class="text-sm text-slate-600 mt-4 leading-relaxed">${p.description}</p>
          <div class="mt-5 p-3.5 bg-[#f5f8fc] rounded-xl border border-slate-200 text-xs text-slate-600">
            <strong class="text-slate-900">How to Iron-On:</strong> Preheat iron to Cotton (no steam). Cover with thin cloth and press firmly for 30 seconds.
          </div>
          <button onclick="addStockToCart('${p.id}'); closeProductModal();" class="btn-svg mt-6 w-full bg-[#1d63b8] hover:bg-[#154d92] text-white font-bold py-3.5 rounded-full text-sm inline-flex items-center justify-center gap-2 transition">
            ${ICONS.bag}
            <span>Add to Cart – ${fmtPrice(p.price)}</span>
          </button>
        </div>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function closeProductModal() {
  document.getElementById("product-modal").classList.add("hidden");
}

function addStockToCart(id) {
  const p = window.STORE_DATA.products.find((x) => x.id === id);
  if (!p) return;
  const existing = state.cart.find((item) => item.id === id && !item.isCustom);
  if (existing) existing.qty += 1;
  else state.cart.push({ key: id, id: p.id, title: p.title, price: p.price, qty: 1, meta: `${p.size} · Iron-On`, image: p.image, isCustom: false });
  renderCart();
  toggleCart(true);
}

function addCustomToCart() {
  const pricing = getCustomUnitPrice();
  state.cart.push({
    key: "custom-" + Date.now(),
    title: `Custom Patch (${state.custom.shape.toUpperCase()})`,
    price: pricing.unit,
    qty: state.custom.qty,
    meta: `${state.custom.size} · ${state.custom.backing}`,
    image: state.custom.imageDataUrl,
    isCustom: true
  });
  renderCart();
  toggleCart(true);
}

function updateCartQty(key, delta) {
  const item = state.cart.find((i) => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== key);
  renderCart();
}

function renderCart() {
  const totalCount = state.cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById("cart-badge").textContent = totalCount;

  const remaining = Math.max(0, 35 - subtotal);
  const pct = Math.min(100, (subtotal / 35) * 100);
  document.getElementById("cart-shipping-bar").innerHTML = `
    <div class="font-semibold text-slate-700 mb-1.5">
      ${remaining === 0 ? "You unlocked <strong>FREE US &amp; EU Shipping</strong>!" : `Add <strong>${fmtPrice(remaining)}</strong> more for Free Shipping`}
    </div>
    <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
      <div class="h-full bg-[#22c55e] transition-all" style="width:${pct}%"></div>
    </div>
  `;

  const itemsEl = document.getElementById("cart-items");
  itemsEl.innerHTML = state.cart.length === 0
    ? `<div class="text-center py-16 text-slate-400 text-sm">Your cart is empty.</div>`
    : state.cart.map((item) => `
      <div class="flex gap-3 border border-slate-200 rounded-xl p-3">
        <div class="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
          ${item.image ? `<img src="${item.image}" class="w-full h-full object-cover" />` : ICONS.upload}
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-bold text-sm text-slate-900 truncate">${item.title}</div>
          <div class="text-[11px] text-slate-500 mt-0.5">${item.meta}</div>
          <div class="flex items-center justify-between mt-2">
            <div class="inline-flex items-center border border-slate-200 rounded-lg text-xs">
              <button onclick="updateCartQty('${item.key}', -1)" class="px-2 py-1 font-bold">-</button>
              <span class="px-2 font-bold">${item.qty}</span>
              <button onclick="updateCartQty('${item.key}', 1)" class="px-2 py-1 font-bold">+</button>
            </div>
            <div class="font-extrabold text-sm text-[#1d63b8]">${fmtPrice(item.price * item.qty)}</div>
          </div>
        </div>
      </div>
    `).join("");

  document.getElementById("cart-footer").innerHTML = `
    <div class="flex items-center justify-between mb-3">
      <span class="text-sm font-semibold text-slate-600">Subtotal</span>
      <span class="font-heading text-xl font-extrabold text-slate-900">${fmtPrice(subtotal)}</span>
    </div>
    <button onclick="showToast('Shopify Checkout ready! Connect your Shopify store to accept payments.')"
      ${state.cart.length === 0 ? "disabled" : ""}
      class="btn-svg w-full bg-[#1d63b8] hover:bg-[#154d92] disabled:opacity-40 text-white font-bold py-3.5 rounded-full text-sm inline-flex items-center justify-center gap-2 transition">
      <span>Proceed to Shopify Checkout</span>
      ${ICONS.arrowRight}
    </button>
  `;
}

function toggleCart(open) {
  document.getElementById("cart-drawer").classList.toggle("hidden", !open);
}

const langSelect = document.getElementById("lang-select");
langSelect.value = state.lang;
langSelect.addEventListener("change", (e) => {
  state.lang = e.target.value;
  localStorage.setItem("patchcraft_lang", state.lang);
  render();
});

const currencySelect = document.getElementById("currency-select");
currencySelect.value = state.currency;
currencySelect.addEventListener("change", (e) => {
  state.currency = e.target.value;
  localStorage.setItem("patchcraft_currency", state.currency);
  render();
});

// Load any products added via admin.html local preview
const _localProducts = localStorage.getItem("patchcraft_local_products");
if (_localProducts) {
  try { window.STORE_DATA.products = JSON.parse(_localProducts); } catch (_) {}
}

render();
detectCountryByGeoIP();
