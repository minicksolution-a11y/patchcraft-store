// PATCHCRAFT Option A — Parisian Atelier Editorial Storefront Logic

const ICONS = {
  arrowRight: `<svg class="w-4 h-4 icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  upload: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  bag: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  chevLeft: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m15 18-6-6 6-6"/></svg>`,
  chevRight: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m9 18 6-6-6-6"/></svg>`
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
  searchQuery: "",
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
    qty: 5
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

function toggleMobileMenu(open) {
  document.getElementById("mobile-menu").classList.toggle("hidden", !open);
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
  if (state.view === "home" && !state.heroPaused) setHeroSlide(state.heroIndex + 1);
}, 7000);

function syncStaticCollectionMenus() {
  const { categories } = window.STORE_DATA;
  const mob = document.getElementById("mobile-collections-nav");
  if (mob) {
    mob.innerHTML = categories.map((c) =>
      `<button onclick="navigate('collection', '${c.id}'); toggleMobileMenu(false);" class="text-left py-0.5 text-[#444845] hover:text-[#815433]">${c.title}</button>`
    ).join("");
  }
  const foot = document.getElementById("footer-collections-nav");
  if (foot) {
    foot.innerHTML = categories.slice(0, 6).map((c) =>
      `<li><button onclick="navigate('collection', '${c.id}')" class="hover:text-[#815433] transition">${c.title}</button></li>`
    ).join("") + `<li><button onclick="navigate('collection', 'all')" class="text-[#815433] font-semibold hover:underline">All ${categories.length} Collections &rarr;</button></li>`;
  }
}

function render() {
  syncStaticCollectionMenus();
  const root = document.getElementById("app-root");
  if (state.view === "home") root.innerHTML = renderHome();
  else if (state.view === "collection") root.innerHTML = renderCollection();
  else if (state.view === "custom") root.innerHTML = renderCustomBuilder();
  applyI18nToStaticDom();
  updateHeaderMode();
  renderCart();
}

function renderHome() {
  const slide = window.SITE_CONFIG.heroSlides[state.heroIndex];
  const { categories, products, customPricing } = window.STORE_DATA;

  // Curated 12-item round-robin showcase across all 10 collections (keeps Home scannable instead of 22,000px!)
  const byCat = {};
  products.forEach((p) => { (byCat[p.category] = byCat[p.category] || []).push(p); });
  const featured = [];
  let round = 0;
  while (featured.length < 12 && round < 4) {
    for (const c of categories) {
      if (featured.length >= 12) break;
      if (byCat[c.id] && byCat[c.id][round]) featured.push(byCat[c.id][round]);
    }
    round++;
  }

  return `
    <!-- 1. Parisian Editorial Full-Bleed Hero -->
    <section class="relative h-[84vh] min-h-[560px] max-h-[820px] w-full overflow-hidden bg-[#090E0B]"
      onmouseenter="state.heroPaused=true" onmouseleave="state.heroPaused=false">
      <img src="${slide.image}" alt="Editorial Hero" class="hero-slide-img absolute inset-0 w-full h-full object-cover opacity-80" />
      <div class="absolute inset-0 bg-gradient-to-b from-[#090E0B]/55 via-[#090E0B]/45 to-[#090E0B]/72"></div>

      <div class="relative z-10 h-full max-w-[1320px] mx-auto px-6 sm:px-10 flex flex-col items-center justify-center text-center text-white pt-16">
        <span class="anim-sub text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FFEDE4] bg-[#090E0B]/40 backdrop-blur-xs px-3.5 py-1 rounded-[2px] mb-5">
          ${t(slide.eyebrowKey)}
        </span>
        <h1 class="anim-title font-serif-editorial text-4xl sm:text-5xl md:text-[64px] font-medium leading-[1.08] tracking-[-0.015em] max-w-4xl">
          ${t(slide.titleKey)}
        </h1>
        <p class="anim-sub text-sm sm:text-base text-white/90 max-w-xl mt-6 leading-relaxed font-light">
          ${t(slide.subtitleKey)}
        </p>
        <div class="anim-cta mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <button onclick="${slide.action}"
            class="btn-svg w-full sm:w-auto bg-[#FCF9F7] hover:bg-[#815433] text-[#090E0B] hover:text-white text-[11px] font-semibold uppercase tracking-[0.2em] px-8 py-4 rounded-[2px] inline-flex items-center justify-center gap-2.5 transition">
            <span>${t(slide.ctaKey)}</span>
            ${ICONS.arrowRight}
          </button>
          <button onclick="navigate('custom')"
            class="btn-svg w-full sm:w-auto bg-transparent hover:bg-white/10 text-white border border-white/60 text-[11px] font-semibold uppercase tracking-[0.2em] px-8 py-4 rounded-[2px] inline-flex items-center justify-center gap-2 transition">
            ${ICONS.upload}
            <span>${t("nav_custom")}</span>
          </button>
        </div>
      </div>

      <!-- Hairline Slide Controls -->
      <button onclick="setHeroSlide(${state.heroIndex - 1})" aria-label="Previous"
        class="hidden sm:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 border border-white/30 hover:border-white text-white items-center justify-center transition">
        ${ICONS.chevLeft}
      </button>
      <button onclick="setHeroSlide(${state.heroIndex + 1})" aria-label="Next"
        class="hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 border border-white/30 hover:border-white text-white items-center justify-center transition">
        ${ICONS.chevRight}
      </button>

      <div class="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        ${window.SITE_CONFIG.heroSlides.map((_, i) => `
          <button onclick="setHeroSlide(${i})" aria-label="Slide ${i + 1}"
            class="h-[2px] transition-all ${i === state.heroIndex ? "w-10 bg-[#FCF9F7]" : "w-4 bg-white/40 hover:bg-white/80"}"></button>
        `).join("")}
      </div>
    </section>

    <!-- 2. Curated Collections Gallery -->
    <section class="max-w-[1320px] mx-auto px-5 sm:px-8 pt-20 sm:pt-24">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DCD8D4]">
        <div>
          <div class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#815433] mb-2">Curated Editions</div>
          <h2 class="font-serif-editorial text-3xl sm:text-[42px] font-medium leading-tight text-[#090E0B]">${t("sec_cat_title")}</h2>
        </div>
        <button onclick="navigate('collection', 'all')" class="btn-svg text-[11px] font-semibold uppercase tracking-[0.18em] text-[#090E0B] hover:text-[#815433] inline-flex items-center gap-2 transition">
          <span>${t("cta_browse")}</span>
          ${ICONS.arrowRight}
        </button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 mt-10">
        ${categories.map((cat) => `
          <button onclick="navigate('collection', '${cat.id}')" class="group text-left">
            <div class="relative aspect-[4/5] overflow-hidden bg-[#F0EDEC] rounded-[2px]">
              <img src="${cat.image}" alt="${cat.title}" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              <div class="absolute inset-0 bg-gradient-to-t from-[#090E0B]/65 via-transparent to-transparent"></div>
              ${cat.badge ? `<span class="absolute top-3 left-3 bg-[#FCF9F7]/95 text-[#090E0B] font-mono-spec text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[2px]">${cat.badge}</span>` : ""}
              <div class="absolute bottom-4 left-4 right-4 text-white">
                <h3 class="font-serif-editorial text-lg sm:text-xl leading-snug">${cat.title}</h3>
              </div>
            </div>
            <p class="text-xs text-[#444845] mt-2.5 leading-relaxed hidden sm:block">${cat.subtitle}</p>
          </button>
        `).join("")}
      </div>
    </section>

    <!-- 3. Ready-to-Ship Bestsellers Grid (12 Curated Highlights) -->
    <section class="bg-[#F6F3F2] mt-20 sm:mt-24 py-20 sm:py-24 border-y border-[#DCD8D4]">
      <div class="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#815433] mb-2">Ready-To-Ship · Iron-On</div>
            <h2 class="font-serif-editorial text-3xl sm:text-[42px] font-medium text-[#090E0B]">${t("sec_best_title")}</h2>
          </div>
          <p class="text-sm text-[#444845] max-w-md">${t("sec_best_sub")}</p>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
          ${featured.map(renderProductCard).join("")}
        </div>
        <div class="mt-12 text-center">
          <button onclick="navigate('collection', 'all')"
            class="btn-svg bg-[#090E0B] hover:bg-[#815433] text-white text-[11px] font-semibold uppercase tracking-[0.2em] px-9 py-4 rounded-[2px] inline-flex items-center gap-2.5 transition">
            <span>Explore All ${products.length} Ready-to-Ship Patches</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    </section>

    <!-- 4. Editorial Craft & Sur Mesure Zig-Zag -->
    <section class="max-w-[1320px] mx-auto px-5 sm:px-8 py-20 sm:py-28 space-y-20 sm:space-y-28">
      <div class="grid lg:grid-cols-12 gap-10 sm:gap-14 items-center">
        <div class="lg:col-span-6 aspect-[4/3] overflow-hidden bg-[#F0EDEC] rounded-[2px]">
          <img src="./assets/hero/hero_custom_studio.webp" alt="Atelier Craft Studio" loading="lazy" class="w-full h-full object-cover" />
        </div>
        <div class="lg:col-span-6 lg:pl-6">
          <div class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#815433] mb-3">${t("sec_zig1_tag")}</div>
          <h2 class="font-serif-editorial text-3xl sm:text-[40px] font-medium text-[#090E0B] leading-tight mb-5">${t("sec_zig1_title")}</h2>
          <p class="text-sm sm:text-base text-[#444845] leading-relaxed mb-8">${t("sec_zig1_desc")}</p>
          <div class="grid grid-cols-3 gap-4 pt-6 border-t border-[#DCD8D4] font-mono-spec text-xs">
            <div><div class="text-lg text-[#090E0B] font-medium">100%</div><div class="text-[#747874] mt-0.5">Stitch Density</div></div>
            <div><div class="text-lg text-[#090E0B] font-medium">30 sec</div><div class="text-[#747874] mt-0.5">Iron-On Apply</div></div>
            <div><div class="text-lg text-[#090E0B] font-medium">50+</div><div class="text-[#747874] mt-0.5">Wash Cycles</div></div>
          </div>
        </div>
      </div>

      <!-- 5. Atelier Sur Mesure (Custom Upload + Transparent Tier Cards) -->
      <div class="bg-[#F6F3F2] border border-[#DCD8D4] rounded-[2px] p-7 sm:p-14 grid lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-5">
          <div class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#815433] mb-3">Atelier Sur Mesure</div>
          <h2 class="font-serif-editorial text-3xl sm:text-[40px] font-medium text-[#090E0B] leading-tight mb-4">${t("sec_pricing_title")}</h2>
          <p class="text-sm text-[#444845] leading-relaxed mb-8">${t("sec_pricing_sub")}</p>
          <div class="flex flex-col sm:flex-row gap-3">
            <button onclick="navigate('custom')" class="btn-svg bg-[#090E0B] hover:bg-[#815433] text-white text-[11px] font-semibold uppercase tracking-[0.18em] px-6 py-4 rounded-[2px] inline-flex items-center justify-center gap-2 transition">
              ${ICONS.upload}
              <span>${t("hero2_cta")}</span>
            </button>
            <button onclick="navigate('custom','bulk')" class="border border-[#090E0B] hover:bg-[#090E0B] hover:text-white text-[#090E0B] text-[11px] font-semibold uppercase tracking-[0.18em] px-6 py-4 rounded-[2px] transition">
              50+ Wholesale
            </button>
          </div>
        </div>
        <div class="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4">
          ${customPricing.tiers.map((tier, idx) => {
            const samplePrice = 8.99 * (1 - tier.discount);
            return `
              <div onclick="state.custom.qty=${tier.min}; navigate('custom');"
                class="cursor-pointer bg-[#FCF9F7] border ${idx === 2 ? "border-[#815433]" : "border-[#DCD8D4]"} hover:border-[#090E0B] p-5 rounded-[2px] transition">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-serif-editorial text-lg text-[#090E0B]">${tier.label}</span>
                  ${tier.discount > 0 ? `<span class="font-mono-spec text-[10px] text-[#815433] uppercase">-${Math.round(tier.discount * 100)}%</span>` : `<span class="font-mono-spec text-[10px] text-[#747874] uppercase">STD</span>`}
                </div>
                <div class="font-mono-spec text-xl sm:text-2xl text-[#090E0B] mt-3">${fmtPrice(samplePrice)}</div>
                <div class="text-[11px] text-[#747874] mt-1">${tier.sub}</div>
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
    <div class="group flex flex-col">
      <div onclick="openProductModal('${p.id}')" class="relative cursor-pointer aspect-square overflow-hidden bg-white rounded-[2px] border border-[#DCD8D4]/70 p-4 flex items-center justify-center">
        <img src="${p.image}" alt="${p.title}" class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.04]" />
        ${p.badge ? `<span class="absolute top-3 left-3 bg-[#FCF9F7]/95 text-[#090E0B] font-mono-spec text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[2px]">${p.badge}</span>` : ""}
        <button onclick="event.stopPropagation(); addStockToCart('${p.id}')"
          class="absolute bottom-3 left-3 right-3 bg-[#FCF9F7]/95 hover:bg-[#090E0B] text-[#090E0B] hover:text-white text-[10px] font-semibold uppercase tracking-[0.18em] py-2.5 rounded-[2px] opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition inline-flex items-center justify-center gap-1.5">
          ${ICONS.bag}
          <span>Quick Add</span>
        </button>
      </div>
      <div class="pt-3.5 flex-1 flex flex-col">
        <div class="font-mono-spec text-[10px] uppercase tracking-wider text-[#747874]">${p.size} · Iron-On</div>
        <h3 onclick="openProductModal('${p.id}')" class="cursor-pointer font-serif-editorial text-base text-[#090E0B] mt-1 leading-snug group-hover:text-[#815433] transition">${p.title}</h3>
        <div class="mt-1.5 font-mono-spec text-sm text-[#090E0B]">
          ${Number(p.price) > 0 ? fmtPrice(p.price) : `<span class="text-xs uppercase tracking-wider text-[#815433]">Price on Request</span>`}
          ${p.compareAt && Number(p.price) > 0 ? `<span class="text-xs text-[#747874] line-through ml-1.5">${fmtPrice(p.compareAt)}</span>` : ""}
        </div>
      </div>
    </div>
  `;
}

function getFilteredCollectionProducts() {
  const { products } = window.STORE_DATA;
  const q = (state.searchQuery || "").trim().toLowerCase();
  let filtered = products.filter((p) => {
    const matchCat = state.activeCategory === "all" || p.category === state.activeCategory;
    if (!matchCat) return false;
    if (!q) return true;
    const haystack = [p.sku, p.title, p.category, p.description, p.size, p.badge, p.stitchLabel].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(q);
  });
  if (state.sortBy === "price-asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (state.sortBy === "price-desc") filtered = [...filtered].sort((a, b) => b.price - a.price);
  return filtered;
}

function renderCollectionGridHtml(filtered) {
  if (filtered.length === 0) {
    return `
      <div class="col-span-full py-16 px-6 text-center bg-[#F6F3F2] border border-[#DCD8D4] rounded-[2px]">
        <div class="font-serif-editorial text-2xl text-[#090E0B] mb-2">No patches found</div>
        <p class="text-sm text-[#444845] mb-6">Couldn't find "${state.searchQuery}" in ready-to-ship stock. Upload your own image and we'll embroider it for you.</p>
        <div class="flex flex-wrap items-center justify-center gap-3">
          <button onclick="clearCollectionSearch()" class="border border-[#090E0B] text-[#090E0B] text-[11px] font-semibold uppercase tracking-[0.16em] px-5 py-3 rounded-[2px] hover:bg-[#090E0B] hover:text-white transition">
            Clear Search
          </button>
          <button onclick="navigate('custom')" class="bg-[#090E0B] hover:bg-[#815433] text-white text-[11px] font-semibold uppercase tracking-[0.16em] px-5 py-3 rounded-[2px] transition">
            Upload &amp; Customize
          </button>
        </div>
      </div>
    `;
  }
  return filtered.map(renderProductCard).join("");
}

function handleCollectionSearch(val) {
  state.searchQuery = val;
  const filtered = getFilteredCollectionProducts();
  const grid = document.getElementById("collection-grid");
  const countEl = document.getElementById("collection-count");
  const clearBtn = document.getElementById("collection-search-clear");
  if (grid) grid.innerHTML = renderCollectionGridHtml(filtered);
  if (countEl) countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "patch" : "patches"}`;
  if (clearBtn) clearBtn.classList.toggle("hidden", !val.trim());
}

function clearCollectionSearch() {
  state.searchQuery = "";
  const input = document.getElementById("collection-search-input");
  if (input) { input.value = ""; input.focus(); }
  handleCollectionSearch("");
}

function renderCollection() {
  const { categories } = window.STORE_DATA;
  const filtered = getFilteredCollectionProducts();
  const activeCat = categories.find((c) => c.id === state.activeCategory);

  return `
    <section class="max-w-[1320px] mx-auto px-5 sm:px-8 pt-28 pb-10">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#DCD8D4]">
        <div>
          <div class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#815433] mb-2">Ready-To-Ship Archive</div>
          <h1 class="font-serif-editorial text-3xl sm:text-[44px] font-medium text-[#090E0B]">${activeCat ? activeCat.title : "All Iron-On Patches"}</h1>
        </div>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <!-- Parisian Editorial Keyword Search Box -->
          <div class="relative flex-1 sm:w-72">
            <svg class="w-4 h-4 text-[#747874] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="collection-search-input" type="text" value="${state.searchQuery.replace(/"/g, "&quot;")}"
              oninput="handleCollectionSearch(this.value)"
              placeholder="Search SKU, western, bow, sports..."
              class="w-full bg-[#FCF9F7] border border-[#DCD8D4] focus:border-[#090E0B] rounded-[2px] pl-10 pr-8 py-2.5 text-xs text-[#090E0B] placeholder:text-[#747874] focus:outline-none transition" />
            <button id="collection-search-clear" onclick="clearCollectionSearch()" aria-label="Clear search"
              class="${state.searchQuery.trim() ? "" : "hidden"} absolute right-2.5 top-1/2 -translate-y-1/2 text-[#747874] hover:text-[#090E0B] text-base leading-none">&times;</button>
          </div>
          <select onchange="state.sortBy = this.value; render();" class="text-xs font-semibold uppercase tracking-wider border border-[#DCD8D4] rounded-[2px] px-3.5 py-2.5 bg-[#FCF9F7]">
            <option value="featured" ${state.sortBy === "featured" ? "selected" : ""}>Sort: Featured</option>
            <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
            <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
          </select>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 py-6">
        <div class="flex flex-wrap gap-2">
          <button onclick="state.activeCategory='all'; render();"
            class="px-4 py-2 rounded-[2px] text-[11px] font-semibold uppercase tracking-[0.14em] border transition ${state.activeCategory === "all" ? "bg-[#090E0B] text-white border-[#090E0B]" : "bg-transparent text-[#444845] border-[#DCD8D4] hover:border-[#090E0B]"}">
            All
          </button>
          ${categories.map((c) => `
            <button onclick="state.activeCategory='${c.id}'; render();"
              class="px-4 py-2 rounded-[2px] text-[11px] font-semibold uppercase tracking-[0.14em] border transition ${state.activeCategory === c.id ? "bg-[#090E0B] text-white border-[#090E0B]" : "bg-transparent text-[#444845] border-[#DCD8D4] hover:border-[#090E0B]"}">
              ${c.title}
            </button>
          `).join("")}
        </div>
        <div id="collection-count" class="font-mono-spec text-[11px] uppercase tracking-wider text-[#747874]">
          ${filtered.length} ${filtered.length === 1 ? "patch" : "patches"}
        </div>
      </div>

      <div id="collection-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 mt-2">
        ${renderCollectionGridHtml(filtered)}
      </div>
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
    <section class="max-w-[1320px] mx-auto px-5 sm:px-8 pt-28 pb-10">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DCD8D4] mb-10">
        <div>
          <div class="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#815433] mb-2">Atelier Sur Mesure</div>
          <h1 class="font-serif-editorial text-3xl sm:text-[44px] font-medium text-[#090E0B]">Custom Embroidered Patches</h1>
        </div>
        <div class="inline-flex border border-[#DCD8D4] rounded-[2px] self-start">
          <button onclick="state.customMode='instant'; render();"
            class="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${state.customMode === "instant" ? "bg-[#090E0B] text-white" : "text-[#444845]"}">
            1–49 pcs Instant
          </button>
          <button onclick="state.customMode='bulk'; render();"
            class="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${state.customMode === "bulk" ? "bg-[#090E0B] text-white" : "text-[#444845]"}">
            50+ Wholesale
          </button>
        </div>
      </div>

      ${state.customMode === "bulk" ? renderBulkQuoteForm() : `
        <div class="grid lg:grid-cols-12 gap-10 items-start">
          <div class="lg:col-span-5 bg-[#F6F3F2] border border-[#DCD8D4] rounded-[2px] p-8 flex flex-col items-center lg:sticky lg:top-28">
            <div class="w-full flex items-center justify-between font-mono-spec text-[10px] uppercase tracking-wider text-[#747874] mb-6">
              <span>ATELIER PROOF PREVIEW</span>
              <span>${state.custom.size} · ${state.custom.shape}</span>
            </div>
            <div class="w-60 h-60 patch-frame custom-preview-${state.custom.shape} flex items-center justify-center overflow-hidden p-3">
              ${state.custom.imageDataUrl
                ? `<img src="${state.custom.imageDataUrl}" alt="Custom preview" class="w-full h-full object-cover custom-preview-${state.custom.shape}" />`
                : `<div class="text-center text-[#747874] px-4 flex flex-col items-center">
                    <div class="mb-2 text-[#815433]">${ICONS.upload}</div>
                    <div class="font-serif-editorial text-base text-[#090E0B]">Upload Artwork</div>
                    <div class="font-mono-spec text-[10px] mt-1">PNG · JPG · SVG</div>
                  </div>`
              }
            </div>
            <label class="mt-6 w-full cursor-pointer bg-[#FCF9F7] hover:border-[#090E0B] border border-dashed border-[#815433] rounded-[2px] p-4 text-center transition">
              <input type="file" accept="image/*" class="hidden" onchange="handleCustomImageUpload(event)" />
              <div class="text-xs font-semibold uppercase tracking-[0.14em] text-[#090E0B]">
                ${state.custom.fileName ? `Uploaded: ${state.custom.fileName}` : "Select Artwork File"}
              </div>
              <div class="text-[11px] text-[#747874] mt-1">Complimentary stitch proof sent within 12h</div>
            </label>
          </div>

          <div class="lg:col-span-7 bg-[#FCF9F7] border border-[#DCD8D4] rounded-[2px] p-6 sm:p-10 space-y-7">
            <div>
              <label class="block font-mono-spec text-[11px] uppercase tracking-wider text-[#747874] mb-3">01 / Shape</label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                ${["circle", "square", "shield", "diecut"].map((sh) => `
                  <button onclick="state.custom.shape='${sh}'; render();"
                    class="py-3 px-3 rounded-[2px] border text-[11px] font-semibold uppercase tracking-[0.12em] transition ${state.custom.shape === sh ? "bg-[#090E0B] text-white border-[#090E0B]" : "border-[#DCD8D4] text-[#444845] hover:border-[#090E0B]"}">
                    ${sh === "diecut" ? "Die-Cut" : sh}
                  </button>
                `).join("")}
              </div>
            </div>

            <div>
              <label class="block font-mono-spec text-[11px] uppercase tracking-wider text-[#747874] mb-3">02 / Dimensions</label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                ${Object.keys(baseBySize).map((sz) => `
                  <button onclick="state.custom.size='${sz}'; render();"
                    class="py-3 px-3 rounded-[2px] border font-mono-spec text-xs transition ${state.custom.size === sz ? "bg-[#090E0B] text-white border-[#090E0B]" : "border-[#DCD8D4] text-[#444845] hover:border-[#090E0B]"}">
                    ${sz} · ${fmtPrice(baseBySize[sz])}
                  </button>
                `).join("")}
              </div>
            </div>

            <div>
              <label class="block font-mono-spec text-[11px] uppercase tracking-wider text-[#747874] mb-3">03 / Backing</label>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                ${Object.keys(backingAddon).map((bk) => `
                  <button onclick="state.custom.backing='${bk}'; render();"
                    class="py-3 px-3 rounded-[2px] border text-xs font-medium transition ${state.custom.backing === bk ? "bg-[#090E0B] text-white border-[#090E0B]" : "border-[#DCD8D4] text-[#444845] hover:border-[#090E0B]"}">
                    ${bk} ${backingAddon[bk] > 0 ? `(+${fmtPrice(backingAddon[bk])})` : ""}
                  </button>
                `).join("")}
              </div>
            </div>

            <div>
              <label class="block font-mono-spec text-[11px] uppercase tracking-wider text-[#747874] mb-3">04 / Quantity (1–49)</label>
              <div class="flex flex-wrap items-center gap-2.5">
                <input type="number" min="1" max="49" value="${state.custom.qty}"
                  onchange="state.custom.qty = Math.max(1, Math.min(49, parseInt(this.value) || 1)); render();"
                  class="w-24 border border-[#DCD8D4] bg-[#FCF9F7] rounded-[2px] px-3 py-2.5 font-mono-spec text-sm text-center" />
                ${[1, 5, 10, 25].map((q) => `
                  <button onclick="state.custom.qty=${q}; render();"
                    class="px-4 py-2.5 rounded-[2px] font-mono-spec text-xs border transition ${state.custom.qty === q ? "bg-[#815433] border-[#815433] text-white" : "border-[#DCD8D4] text-[#444845]"}">
                    ${q} pcs
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="bg-[#F6F3F2] border border-[#DCD8D4] rounded-[2px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div class="font-mono-spec text-xs text-[#444845]">
                  ${fmtPrice(pricing.unit)} / patch
                  ${pricing.discountPct > 0 ? `<span class="text-[#815433] ml-1.5">(-${pricing.discountPct}%)</span>` : ""}
                </div>
                <div class="font-serif-editorial text-2xl text-[#090E0B] mt-1">Total ${fmtPrice(total)}</div>
              </div>
              <button onclick="addCustomToCart()" class="btn-svg bg-[#090E0B] hover:bg-[#815433] text-white text-[11px] font-semibold uppercase tracking-[0.18em] px-7 py-4 rounded-[2px] inline-flex items-center justify-center gap-2 transition">
                <span>Add to Bag</span>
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
    <div class="max-w-xl mx-auto bg-[#F6F3F2] border border-[#DCD8D4] rounded-[2px] p-8 sm:p-10">
      <h2 class="font-serif-editorial text-2xl text-[#090E0B] mb-2">Maison Wholesale &amp; Bulk (50+ pcs)</h2>
      <p class="text-sm text-[#444845] mb-6">Factory-direct pricing and complimentary digital stitch proof within 12 hours.</p>
      <form onsubmit="handleQuickInquiry(event)" class="space-y-4">
        <input name="name" required type="text" placeholder="Your Name / Brand" class="bg-[#FCF9F7] border border-[#DCD8D4] rounded-[2px] px-4 py-3 text-sm w-full" />
        <input name="contact" required type="text" placeholder="Email or WhatsApp" class="bg-[#FCF9F7] border border-[#DCD8D4] rounded-[2px] px-4 py-3 text-sm w-full" />
        <input name="need" required type="text" placeholder="Quantity, size & backing (e.g. 200 pcs 3 inch Iron-On)" class="bg-[#FCF9F7] border border-[#DCD8D4] rounded-[2px] px-4 py-3 text-sm w-full" />
        <button type="submit" class="w-full bg-[#090E0B] hover:bg-[#815433] text-white text-[11px] font-semibold uppercase tracking-[0.18em] py-4 rounded-[2px] transition">
          Request Private Quote
        </button>
      </form>
    </div>
  `;
}

function handleQuickInquiry(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const msg = `Hello PATCHCRAFT Atelier, I'm ${fd.get("name")} (${fd.get("contact")}). Inquiry: ${fd.get("need")}`;
  showToast("Inquiry received. Opening WhatsApp concierge.");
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
    showToast("Artwork uploaded to Atelier preview.");
  };
  reader.readAsDataURL(file);
}

let _modalProductId = null;
let _modalImgIdx = 0;

function getProductGallery(p) {
  if (p.images && typeof p.images === "object") {
    return [
      { label: "Studio", src: p.images.display || p.image },
      { label: "Size & Spec", src: p.images.size || p.images.display || p.image },
      { label: "Denim", src: p.images.scene1 || p.images.display || p.image },
      { label: (p.lifestyleType || "Lifestyle").replace(" Scene", ""), src: p.images.scene2 || p.images.scene1 || p.image }
    ];
  }
  return [{ label: "Studio", src: p.image }];
}

function openProductModal(id) {
  _modalProductId = id;
  _modalImgIdx = 0;
  renderProductModal();
  document.getElementById("product-modal").classList.remove("hidden");
}

function setModalGalleryIdx(idx) {
  _modalImgIdx = idx;
  renderProductModal();
}

function renderProductModal() {
  const p = window.STORE_DATA.products.find((x) => x.id === _modalProductId);
  if (!p) return;
  const gallery = getProductGallery(p);
  const active = gallery[_modalImgIdx] || gallery[0];
  document.getElementById("product-modal-content").innerHTML = `
    <div class="sticky top-0 z-10 bg-[#FCF9F7]/95 backdrop-blur-xs px-6 sm:px-8 py-3.5 border-b border-[#DCD8D4] flex items-center justify-between">
      <span class="font-mono-spec text-[11px] uppercase tracking-wider text-[#815433]">${p.sku || p.id} · ${p.categoryTitle || p.category}</span>
      <button onclick="closeProductModal()" aria-label="Close" class="text-[#444845] hover:text-[#090E0B] text-2xl leading-none px-1">&times;</button>
    </div>
    <div class="p-6 sm:p-8">
      <div class="grid md:grid-cols-12 gap-7 items-start">
        <div class="md:col-span-6 space-y-2.5">
          <div class="relative aspect-square bg-white border border-[#DCD8D4]/80 overflow-hidden rounded-[2px] flex items-center justify-center">
            <img src="${active.src}" alt="${p.title} - ${active.label}" class="w-full h-full object-cover" />
            <span class="absolute top-3 left-3 bg-[#090E0B]/80 text-white font-mono-spec text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-[2px]">
              ${_modalImgIdx + 1}/${gallery.length} · ${active.label}
            </span>
          </div>
          ${gallery.length > 1 ? `
            <div class="grid grid-cols-4 gap-2">
              ${gallery.map((g, i) => `
                <button onclick="setModalGalleryIdx(${i})"
                  class="border ${i === _modalImgIdx ? "border-[#090E0B] ring-1 ring-[#090E0B]" : "border-[#DCD8D4] hover:border-[#815433]"} rounded-[2px] overflow-hidden bg-white text-left transition">
                  <div class="aspect-square overflow-hidden">
                    <img src="${g.src}" alt="${g.label}" class="w-full h-full object-cover" />
                  </div>
                  <div class="px-1 py-1 text-[9px] font-mono-spec uppercase text-center truncate ${i === _modalImgIdx ? "bg-[#090E0B] text-white" : "text-[#444845]"}">${g.label}</div>
                </button>
              `).join("")}
            </div>
          ` : ""}
        </div>
        <div class="md:col-span-6">
          <div class="font-mono-spec text-[11px] uppercase tracking-wider text-[#815433] mb-2">${p.size} · ${p.backing}</div>
          <h2 class="font-serif-editorial text-2xl sm:text-3xl text-[#090E0B] leading-snug">${p.title}</h2>
          <div class="mt-3 font-mono-spec text-lg text-[#090E0B]">
            ${Number(p.price) > 0 ? fmtPrice(p.price) : `<span class="text-xs uppercase tracking-wider text-[#815433]">Price on Request</span>`}
          </div>
          <p class="text-sm text-[#444845] mt-4 leading-relaxed">${p.description}</p>
          <div class="mt-5 p-4 bg-[#F6F3F2] border border-[#DCD8D4] rounded-[2px] grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <div class="min-w-0"><span class="text-[#747874]">Size:</span> <strong class="text-[#090E0B]">${p.sizeCm || p.size}</strong></div>
            <div class="min-w-0"><span class="text-[#747874]">Inches:</span> <strong class="text-[#090E0B]">${p.sizeIn || "-"}</strong></div>
            <div class="min-w-0"><span class="text-[#747874]">Craft:</span> <strong class="text-[#090E0B] break-words">${p.craft || "Embroidery"}</strong></div>
            <div class="min-w-0"><span class="text-[#747874]">Series:</span> <strong class="text-[#090E0B] break-words">${p.series || p.categoryTitle || p.category}</strong></div>
          </div>
          <div class="mt-4 p-3.5 bg-[#FCF9F7] border border-[#DCD8D4] rounded-[2px] text-xs text-[#444845] leading-relaxed">
            <strong class="text-[#090E0B] uppercase tracking-wider">Application:</strong> Preheat iron to Cotton (no steam). Cover with a thin cloth and press firmly for 30 seconds.
          </div>
          <button onclick="addStockToCart('${p.id}'); closeProductModal();" class="mt-5 w-full bg-[#090E0B] hover:bg-[#815433] text-white text-[11px] font-semibold uppercase tracking-[0.18em] py-4 rounded-[2px] transition">
            ${Number(p.price) > 0 ? `Add to Bag — ${fmtPrice(p.price)}` : "Add to Inquiry Bag"}
          </button>
        </div>
      </div>
    </div>
  `;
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
    title: `Sur Mesure Patch (${state.custom.shape.toUpperCase()})`,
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
    <div class="text-[#444845] mb-2">
      ${remaining === 0 ? "Complimentary US &amp; EU shipping unlocked." : `Add <strong class="font-mono-spec text-[#090E0B]">${fmtPrice(remaining)}</strong> for complimentary shipping.`}
    </div>
    <div class="w-full h-[2px] bg-[#DCD8D4] overflow-hidden">
      <div class="h-full bg-[#815433] transition-all" style="width:${pct}%"></div>
    </div>
  `;

  const itemsEl = document.getElementById("cart-items");
  itemsEl.innerHTML = state.cart.length === 0
    ? `<div class="text-center py-16 text-[#747874] text-sm font-serif-editorial">Your bag is currently empty.</div>`
    : state.cart.map((item) => `
      <div class="flex gap-4 pb-4 border-b border-[#DCD8D4]">
        <div class="w-16 h-20 bg-[#F0EDEC] overflow-hidden shrink-0 flex items-center justify-center">
          ${item.image ? `<img src="${item.image}" class="w-full h-full object-cover" />` : ICONS.upload}
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-serif-editorial text-sm text-[#090E0B] truncate">${item.title}</div>
          <div class="font-mono-spec text-[10px] text-[#747874] mt-0.5">${item.meta}</div>
          <div class="flex items-center justify-between mt-3">
            <div class="inline-flex items-center border border-[#DCD8D4] text-xs font-mono-spec">
              <button onclick="updateCartQty('${item.key}', -1)" class="px-2.5 py-1">-</button>
              <span class="px-2">${item.qty}</span>
              <button onclick="updateCartQty('${item.key}', 1)" class="px-2.5 py-1">+</button>
            </div>
            <div class="font-mono-spec text-sm text-[#090E0B]">${fmtPrice(item.price * item.qty)}</div>
          </div>
        </div>
      </div>
    `).join("");

  document.getElementById("cart-footer").innerHTML = `
    <div class="flex items-center justify-between mb-4">
      <span class="text-xs uppercase tracking-[0.16em] text-[#444845]">Subtotal</span>
      <span class="font-mono-spec text-lg text-[#090E0B]">${fmtPrice(subtotal)}</span>
    </div>
    <button onclick="showToast('Shopify Checkout ready. Connect your store to accept payments.')"
      ${state.cart.length === 0 ? "disabled" : ""}
      class="w-full bg-[#090E0B] hover:bg-[#815433] disabled:opacity-40 text-white text-[11px] font-semibold uppercase tracking-[0.18em] py-4 rounded-[2px] transition">
      Proceed to Checkout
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

const _localProducts = localStorage.getItem("patchcraft_local_products");
if (_localProducts) {
  try { window.STORE_DATA.products = JSON.parse(_localProducts); } catch (_) {}
}

render();
detectCountryByGeoIP();
