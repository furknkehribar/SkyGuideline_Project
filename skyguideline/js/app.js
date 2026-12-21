/* =========================================================
   app.js — Ana uygulama mantığı / Main application logic
   Bölümler: 1 Yardımcılar · 2 Sepet & Favoriler · 3 Tema & Logo
             4 Header/Footer · 5 Ürün kartı · 6 Sayfa modülleri
             7 Dil değişimi & başlatma
   Tüm kullanıcıya görünen metinler I18n.t() ile (i18n.js) çevrilir.
   ========================================================= */
"use strict";

/* ---------- 1) Yardımcılar / Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Kısayollar: çeviri, kategori/etiket görünen adı, beden etiketi
const t = (key, vars) => I18n.t(key, vars);
const catName = (c) => (I18n.has("cat." + c) ? t("cat." + c) : c);
const tagName = (g) => (I18n.has("tag." + g) ? t("tag." + g) : g);
const sizeLabel = (s) => (s === "OS" ? t("size.os") : s);

// Kullanıcı girdisini HTML'e basmadan önce güvenli hale getirir (XSS koruması)
const esc = (s) => String(s).replace(/[&<>"']/g,
  c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// localStorage için JSON okuma/yazma
const Store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

const findProduct = (id) => PRODUCTS.find(p => p.id === Number(id));
const defaultSize = (p) => p.sizes.includes("M") ? "M" : p.sizes[0];
const stars = (r) => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));
const fmt = (n) => Currency.format(n);

// Ekranın altında kısa bildirim gösterir
function toast(msg) {
  let el = $("#toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("is-visible"), 2200);
}

// Yüklenemeyen görseller için gri yedek görsel (SVG data URI)
const PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="100%" height="100%" fill="#2b2d2f"/>' +
  '<text x="50%" y="50%" fill="#fff" font-family="monospace" font-size="48" text-anchor="middle">SkyGuideline</text></svg>');
document.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG" && e.target.src !== PLACEHOLDER) e.target.src = PLACEHOLDER;
}, true);

/* ---------- 2) Sepet & Favoriler (localStorage) ---------- */
const Cart = {
  items() { return Store.get("sg_cart", []); },
  save(items) { Store.set("sg_cart", items); updateBadges(); },
  // Aynı ürün + aynı beden varsa adedi artırır, yoksa yeni satır ekler
  add(id, size, qty = 1) {
    const items = this.items();
    const row = items.find(i => i.id === id && i.size === size);
    row ? row.qty += qty : items.push({ id, size, qty });
    this.save(items);
  },
  changeQty(id, size, delta) {
    const items = this.items();
    const row = items.find(i => i.id === id && i.size === size);
    if (row) row.qty += delta;
    this.save(items.filter(i => i.qty > 0)); // adet 0'a düşerse satır silinir
  },
  remove(id, size) { this.save(this.items().filter(i => !(i.id === id && i.size === size))); },
  count() { return this.items().reduce((n, i) => n + i.qty, 0); },
  subtotal() { return this.items().reduce((s, i) => s + findProduct(i.id).price * i.qty, 0); }
};

const Wishlist = {
  ids() { return Store.get("sg_wishlist", []); },
  has(id) { return this.ids().includes(id); },
  toggle(id) {
    const ids = this.ids();
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
    Store.set("sg_wishlist", next);
    updateBadges();
    return next.includes(id);
  }
};

// Header'daki sepet ve favori rozetlerini günceller
function updateBadges() {
  const c = $("#cart-count"), w = $("#wish-count");
  if (c) c.textContent = Cart.count();
  if (w) w.textContent = Wishlist.ids().length;
}

/* ---------- 3) Tema (Dark / Light) & Logo ----------
   Kayıtlı tema her sayfanın <head> kısmındaki küçük script ile boyamadan ÖNCE uygulanır.
   Burada sadece buton davranışı, kayıt ve sekmeler arası senkron var. */
const Theme = {
  KEY: "sg_theme",
  current() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; },
  set(theme) {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(this.KEY, theme); } catch (e) { /* özel gezinti modunda sessizce geç */ }
    this.syncButton();
  },
  toggle() { this.set(this.current() === "dark" ? "light" : "dark"); },
  // Butonun erişilebilir etiketini (aktif dilde) ve basılı durumunu günceller
  syncButton() {
    const btn = $("#theme-toggle"); if (!btn) return;
    const dark = this.current() === "dark";
    btn.setAttribute("aria-pressed", dark);
    btn.setAttribute("aria-label", t(dark ? "theme.toLight" : "theme.toDark"));
    btn.title = t(dark ? "theme.light" : "theme.dark");
  },
  // Başka sekmede tema değişirse bu sekme de güncellenir
  init() {
    window.addEventListener("storage", (e) => {
      if (e.key === this.KEY && e.newValue) { document.documentElement.dataset.theme = e.newValue; this.syncButton(); }
    });
  }
};

// Logo: siyah kare + asit yeşili yukarı ok (rehber çizgisi) + beyaz taban çizgisi
const LOGO_ICON = `<svg class="logo__icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect x=".75" y=".75" width="30.5" height="30.5" fill="#000" stroke="var(--logo-line)" stroke-width="1.5"/>
  <path d="M6 25 L16 6 L26 25 L20.5 25 L16 16.5 L11.5 25 Z" fill="#c8ff00"/>
  <rect x="6" y="27" width="20" height="2" fill="#fff"/></svg>`;
const logoHTML = () => `<a class="logo" href="./index.html" aria-label="${t("logo.aria")}">${LOGO_ICON}<span class="logo__word"><span class="logo__sky">Sky</span>Guideline</span></a>`;

/* ---------- 4) Header & Footer (tüm sayfalarda ortak) ---------- */
function renderLayout() {
  const session = Auth.getSession();
  const page = document.body.dataset.page;
  const link = (href, key, pg) =>
    `<a class="nav__link${page === pg ? " is-active" : ""}" href="${href}">${t(key)}</a>`;
  const cur = Currency.current();

  $("#site-header").innerHTML = `
    <header class="header"><div class="header__inner">
      ${logoHTML()}
      <button class="burger" id="burger" aria-expanded="false" aria-controls="nav">${t("nav.menu")}</button>
      <nav class="nav" id="nav">
        ${link("./index.html", "nav.home", "home")}${link("./shop.html", "nav.shop", "shop")}${link("./about.html", "nav.about", "about")}
      </nav>
      <div class="tools">
        <select class="select" id="currency-select" aria-label="${t("aria.currency")}">
          ${["TRY ₺", "USD $", "EUR €"].map(o => { const code = o.slice(0, 3);
            return `<option value="${code}"${code === cur ? " selected" : ""}>${o}</option>`; }).join("")}
        </select>
        <!-- Dil değiştirici: TR | EN -->
        <div class="lang" role="group" aria-label="${t("aria.lang")}">
          <button class="lang__btn" type="button" data-lang="tr" title="Türkçe" aria-pressed="false">TR</button>
          <button class="lang__btn" type="button" data-lang="en" title="English" aria-pressed="false">EN</button>
        </div>
        <button class="icon-btn" id="theme-toggle" type="button" aria-label="${t("theme.toDark")}">
          <svg class="ico ico-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>
          <svg class="ico ico-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>
        </button>
        <a class="icon-btn" href="./shop.html?wish=1" aria-label="${t("aria.wishlist")}">♥ <span class="badge" id="wish-count">0</span></a>
        <a class="icon-btn" href="./cart.html" aria-label="${t("aria.cart")}">${t("cart.link")} <span class="badge" id="cart-count">0</span></a>
        <span class="account">${session
          ? `<span class="label">${t("welcome", { name: esc(session.name) })}</span><button class="link-btn" id="logout-btn">${t("logout")}</button>`
          : `<a class="nav__link" href="./login.html">${t("account.login")}</a>`}</span>
      </div>
    </div></header>`;

  $("#site-footer").innerHTML = `
    <footer class="footer">
      <div class="footer__grid">
        <div>${logoHTML()}<p class="label" style="margin-top:12px">${t("footer.tagline")}</p></div>
        <div><span class="label">${t("footer.shop")}</span><ul>
          ${["Hoodies", "T-Shirts", "Pants", "Outerwear"].map(c => `<li><a href="./shop.html?cat=${c}">${catName(c)}</a></li>`).join("")}</ul></div>
        <div><span class="label">${t("footer.brand")}</span><ul>
          <li><a href="./about.html">${t("nav.about")}</a></li><li><a href="./about.html#contact">${t("footer.contact")}</a></li><li><a href="./login.html">${t("footer.account")}</a></li></ul></div>
      </div>
      <div class="footer__bottom">
        <span class="label" id="rate-info">${t("footer.rates")}</span>
        <span class="label">${t("footer.copy")}</span>
      </div>
    </footer>`;

  // Header olayları (header her yeniden çizildiğinde tekrar bağlanır)
  $("#burger").addEventListener("click", (e) => {
    const open = $("#nav").classList.toggle("is-open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });
  $("#currency-select").addEventListener("change", (e) => Currency.set(e.target.value));
  $$(".lang__btn").forEach(b => b.addEventListener("click", () => I18n.set(b.dataset.lang)));
  $("#theme-toggle").addEventListener("click", () => Theme.toggle());
  Theme.syncButton();
  const out = $("#logout-btn");
  if (out) out.addEventListener("click", () => { Auth.logout(); location.href = "./index.html"; });
}

/* ---------- 5) Ürün kartı HTML'i ---------- */
function productCard(p) {
  const wished = Wishlist.has(p.id);
  return `
  <article class="card">
    <a class="card__media" href="./product-detail.html?id=${p.id}" aria-label="${esc(p.name)}">
      <img class="card__img" src="${p.images[0]}" alt="${esc(p.name)}" loading="lazy">
      <img class="card__img card__img--b" src="${p.images[1]}" alt="" loading="lazy">
      ${p.tag ? `<span class="card__tag label">${esc(tagName(p.tag))}</span>` : ""}
    </a>
    <button class="card__wish${wished ? " is-on" : ""}" data-action="wish" data-id="${p.id}"
      aria-pressed="${wished}" aria-label="${t("card.wishAria", { name: esc(p.name) })}">♥</button>
    <div class="card__body">
      <div class="card__row"><h3><a href="./product-detail.html?id=${p.id}">${esc(p.name)}</a></h3>
        <span class="price" data-try="${p.price}">${fmt(p.price)}</span></div>
      <div class="card__row"><span class="stars" aria-label="${t("card.rating", { r: p.rating })}">${stars(p.rating)} ${p.rating}</span>
        <span class="label">${catName(p.category)}</span></div>
      <button class="btn btn--block" data-action="add" data-id="${p.id}">${t("card.add")}</button>
    </div>
  </article>`;
}

// Aktif sayfanın yeniden çizim fonksiyonu (dil değişince ve favori filtresinde kullanılır)
const Page = { render: null };

// Kart üzerindeki "Add to Cart" ve kalp butonları (event delegation: dinamik kartlarda da çalışır)
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn || !btn.dataset.id) return;
  const p = findProduct(btn.dataset.id);
  if (btn.dataset.action === "add") {
    Cart.add(p.id, defaultSize(p));
    toast(t("toast.added", { name: p.name, size: sizeLabel(defaultSize(p)) }));
  }
  if (btn.dataset.action === "wish") {
    const on = Wishlist.toggle(p.id);
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on);
    // Ürün detay sayfasındaki büyük favori butonunun yazısı
    if (btn.id === "wish-btn") btn.textContent = t(on ? "detail.saved" : "detail.save");
    toast(t(on ? "toast.wishAdd" : "toast.wishRemove"));
    if (document.body.dataset.page === "shop" && Page.render) Page.render(); // "Saved only" görünümünü tazele
  }
});

/* ---------- 6) Sayfa modülleri ---------- */
const Pages = {

  /* ----- Ana sayfa ----- */
  home() {
    const render = () => {
      const s = Auth.getSession();
      const msg = $("#welcome-msg");
      if (s && msg) { msg.textContent = t("welcome", { name: s.name }); msg.hidden = false; }
      $("#featured-grid").innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 6).map(productCard).join("");
    };
    Page.render = render; render();
  },

  /* ----- Mağaza: arama + kategori + fiyat + sıralama ----- */
  shop() {
    const params = new URLSearchParams(location.search);
    const maxPrice = Math.ceil(Math.max(...PRODUCTS.map(p => p.price)) / 100) * 100;
    const state = { q: "", cat: params.get("cat") || "All", sort: "default", max: maxPrice, wish: params.get("wish") === "1" };

    const slider = $("#price-range");
    slider.max = maxPrice; slider.value = maxPrice;

    function render() {
      // Arama hem ürün adında hem aktif dildeki kategori adında yapılır
      let list = PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(state.q) &&
        (state.cat === "All" || p.category === state.cat) &&
        p.price <= state.max &&
        (!state.wish || Wishlist.has(p.id)));
      if (state.sort === "asc") list.sort((a, b) => a.price - b.price);
      if (state.sort === "desc") list.sort((a, b) => b.price - a.price);

      $("#result-count").textContent = t(list.length === 1 ? "result.one" : "result.many", { n: list.length });
      $("#range-label").dataset.try = state.max;
      $("#shop-grid").innerHTML = list.length
        ? list.map(productCard).join("")
        : `<div class="empty" style="grid-column:1/-1"><p>${t("shop.empty")}</p>
           <button class="btn" id="clear-filters">${t("shop.clear")}</button></div>`;
      $$(".chip[data-cat]").forEach(c => c.classList.toggle("is-active", c.dataset.cat === state.cat));
      $("#wish-only").classList.toggle("is-active", state.wish);
      Currency.apply();
    }
    Page.render = render;

    $("#search").addEventListener("input", e => { state.q = e.target.value.trim().toLowerCase(); render(); });
    $("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
    slider.addEventListener("input", e => { state.max = Number(e.target.value); render(); });
    $("#wish-only").addEventListener("click", () => { state.wish = !state.wish; render(); });
    $("#cats").addEventListener("click", e => {
      const chip = e.target.closest("[data-cat]"); if (chip) { state.cat = chip.dataset.cat; render(); }
    });
    $("#shop-grid").addEventListener("click", e => {
      if (e.target.id === "clear-filters") {
        Object.assign(state, { q: "", cat: "All", sort: "default", max: maxPrice, wish: false });
        $("#search").value = ""; $("#sort").value = "default"; slider.value = maxPrice; render();
      }
    });
    render();
  },

  /* ----- Ürün detay: ?id=1 ----- */
  product() {
    const p = findProduct(new URLSearchParams(location.search).get("id"));
    const root = $("#product-root");
    let size = p && p.sizes.length === 1 ? p.sizes[0] : null; // tek bedenli ürünlerde otomatik seçili (dil değişse de korunur)

    if (p) {
      // Başlık ürün adını içerir; dile bağlı olmadığı için data-i18n kaldırılır
      $("title").removeAttribute("data-i18n");
      document.title = `SkyGuideline — ${p.name}`;
    }

    function render() {
      $("#related").hidden = !p;
      if (!p) {
        root.innerHTML = `<div class="empty" style="margin:40px var(--pad)"><p>${t("detail.notFound")}</p>
          <a class="btn" href="./shop.html">${t("detail.back")}</a></div>`;
        return;
      }
      root.innerHTML = `
        <p class="breadcrumb label"><a href="./shop.html">${t("nav.shop")}</a> / <a href="./shop.html?cat=${p.category}">${catName(p.category)}</a> / ${esc(p.name)}</p>
        <div class="detail">
          <div class="gallery">
            <div class="gallery__thumbs">${p.images.map((src, i) =>
              `<button class="thumb${i === 0 ? " is-active" : ""}" data-img="${src}" aria-label="${t("detail.thumb", { n: i + 1 })}"><img src="${src}" alt=""></button>`).join("")}</div>
            <div class="gallery__main"><img id="main-img" src="${p.images[0]}" alt="${esc(p.name)}"></div>
          </div>
          <div class="info">
            <span class="label">${catName(p.category)}${p.tag ? " // " + esc(tagName(p.tag)) : ""}</span>
            <h1 class="display">${esc(p.name)}</h1>
            <span class="price" data-try="${p.price}">${fmt(p.price)}</span>
            <span class="stars">${stars(p.rating)} ${p.rating} <span class="label">${t("detail.reviews", { n: p.reviews })}</span></span>
            <p>${esc(I18n.pick(p.desc))}</p>
            <div class="spec"><span class="label">${t("detail.fabric")}</span><span>${esc(I18n.pick(p.fabric))}</span></div>
            <div><span class="label">${t("detail.size")}</span>
              <div class="sizes" id="sizes" style="margin-top:8px">${p.sizes.map(s =>
                `<button class="size${s === size ? " is-active" : ""}" data-size="${s}">${sizeLabel(s)}</button>`).join("")}</div></div>
            <button class="btn" id="add-btn">${t("card.add")}</button>
            <button class="btn btn--ghost" id="wish-btn" data-action="wish" data-id="${p.id}">${t(Wishlist.has(p.id) ? "detail.saved" : "detail.save")}</button>
          </div>
        </div>`;

      // Küçük görsele tıklayınca ana görseli değiştir
      $$(".thumb").forEach(th => th.addEventListener("click", () => {
        $("#main-img").src = th.dataset.img;
        $$(".thumb").forEach(x => x.classList.toggle("is-active", x === th));
      }));
      // Beden seçimi
      $("#sizes").addEventListener("click", e => {
        const b = e.target.closest("[data-size]"); if (!b) return;
        size = b.dataset.size;
        $$(".size").forEach(x => x.classList.toggle("is-active", x === b));
      });
      // Sepete ekle (beden seçilmeden eklenmez)
      $("#add-btn").addEventListener("click", () => {
        if (!size) return toast(t("toast.selectSize"));
        Cart.add(p.id, size); toast(t("toast.added", { name: p.name, size: sizeLabel(size) }));
      });

      // Aynı kategoriden ilgili ürünler (eksik kalırsa diğerleriyle tamamlanır)
      const same = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id);
      const rest = PRODUCTS.filter(x => x.category !== p.category && x.id !== p.id);
      $("#related-grid").innerHTML = [...same, ...rest].slice(0, 4).map(productCard).join("");
    }
    Page.render = render; render();
  },

  /* ----- Sepet ----- */
  cart() {
    const FREE_OVER = 2500, SHIPPING = 99; // TL cinsinden

    function render() {
      const items = Cart.items().filter(i => findProduct(i.id));
      const list = $("#cart-list");
      if (!items.length) {
        list.innerHTML = `<div class="empty"><p>${t("cart.empty")}</p><a class="btn" href="./shop.html">${t("cart.goShop")}</a></div>`;
        $("#summary").hidden = true; return;
      }
      $("#summary").hidden = false;
      list.innerHTML = items.map(i => { const p = findProduct(i.id); return `
        <div class="cart-row">
          <a href="./product-detail.html?id=${p.id}"><img src="${p.images[0]}" alt="${esc(p.name)}"></a>
          <div><h3>${esc(p.name)}</h3>
            <span class="label">${t("cart.sizeLine", { size: sizeLabel(i.size) })} · <span data-try="${p.price}">${fmt(p.price)}</span></span><br>
            <div class="qty">
              <button data-qty="-1" data-id="${p.id}" data-size="${i.size}" aria-label="${t("qty.dec")}">−</button>
              <span>${i.qty}</span>
              <button data-qty="1" data-id="${p.id}" data-size="${i.size}" aria-label="${t("qty.inc")}">+</button>
            </div></div>
          <div class="cart-line"><span class="price" data-try="${p.price * i.qty}">${fmt(p.price * i.qty)}</span>
            <button class="link-btn" data-remove data-id="${p.id}" data-size="${i.size}">${t("cart.remove")}</button></div>
        </div>`; }).join("");

      // Toplamlar: ara toplam, kargo, genel toplam
      const sub = Cart.subtotal();
      const ship = sub >= FREE_OVER ? 0 : SHIPPING;
      $("#sub-total").dataset.try = sub;
      $("#ship-cost").dataset.try = ship;
      $("#grand-total").dataset.try = sub + ship;
      $("#ship-cost").hidden = ship === 0; $("#ship-free").hidden = ship !== 0;
      $("#ship-bar").style.width = Math.min(100, (sub / FREE_OVER) * 100) + "%";
      $("#ship-msg").innerHTML = ship === 0 ? t("ship.free")
        : t("ship.more", { amount: `<span data-try="${FREE_OVER - sub}"></span>` });
      Currency.apply();
    }
    Page.render = render;

    $("#cart-list").addEventListener("click", e => {
      const q = e.target.closest("[data-qty]"), r = e.target.closest("[data-remove]");
      if (q) Cart.changeQty(Number(q.dataset.id), q.dataset.size, Number(q.dataset.qty));
      if (r) Cart.remove(Number(r.dataset.id), r.dataset.size);
      if (q || r) render();
    });
    $("#checkout-btn").addEventListener("click", () => toast(t("toast.checkoutDemo")));
    render();
  },

  /* ----- Hakkımızda + iletişim formu doğrulama ----- */
  about() {
    const form = $("#contact-form");
    form.addEventListener("submit", e => {
      e.preventDefault();
      const { name, email, message } = form.elements; // form.name yerine elements: isim çakışmasını önler
      let ok = true;
      ok = check(name, name.value.trim().length >= 2, "err.name") && ok;
      ok = check(email, EMAIL_RE.test(email.value.trim()), "err.email") && ok;
      ok = check(message, message.value.trim().length >= 10, "err.msg") && ok;
      if (!ok) return;
      form.reset();
      $("#contact-success").hidden = false;
    });
  },

  /* ----- Giriş / Kayıt ----- */
  login() {
    const loginForm = $("#login-form"), regForm = $("#register-form"), status = $("#auth-status");

    // Durum kutusu: çevrilebilir hata (key/vars) saklanır, dil değişince yeniden çevrilir
    const showStatus = (err) => {
      if (!err) { status.textContent = ""; status.hidden = true; delete status.dataset.i18n; delete status.dataset.i18nVars; return; }
      status.textContent = err.message; status.hidden = false;
      if (err.key) {
        status.dataset.i18n = err.key;
        if (err.vars) status.dataset.i18nVars = JSON.stringify(err.vars); else delete status.dataset.i18nVars;
      } else { delete status.dataset.i18n; delete status.dataset.i18nVars; }
    };

    // Zaten giriş yapılmışsa formlar yerine hesap kartı (#account-box) gösterilir
    const session = Auth.getSession();
    if (session) {
      $("#auth-box").hidden = true;
      $("#account-box").hidden = false;
      $("#account-name").textContent = session.name;      // textContent: HTML enjeksiyonu olmaz
      $("#account-email").textContent = session.email;
      $("#account-provider").dataset.i18n = session.provider === "google" ? "account.google" : "account.local";
      I18n.apply($("#account-box"));
      $("#account-logout").addEventListener("click", () => { Auth.logout(); location.reload(); });
      return;
    }

    // Sekme geçişi
    $$(".tab").forEach(tab => tab.addEventListener("click", () => {
      $$(".tab").forEach(x => x.classList.toggle("is-active", x === tab));
      loginForm.hidden = tab.dataset.tab !== "login";
      regForm.hidden = tab.dataset.tab !== "register";
      showStatus(null);
      // Sekme değişince eski hata mesajlarını temizle
      $$(".field__error").forEach(el => { el.textContent = ""; delete el.dataset.i18n; });
      $$(".input.is-invalid").forEach(el => el.classList.remove("is-invalid"));
    }));

    loginForm.addEventListener("submit", async e => {
      e.preventDefault();
      const f = loginForm.elements;
      let ok = check(f.email, EMAIL_RE.test(f.email.value.trim()), "err.emailShort");
      ok = check(f.password, f.password.value.length >= 6, "err.pass") && ok;
      if (!ok) return;
      try { await Auth.login(f.email.value, f.password.value); location.href = "./index.html"; }
      catch (err) { showStatus(err); }
    });

    regForm.addEventListener("submit", async e => {
      e.preventDefault();
      const f = regForm.elements;
      let ok = check(f.name, f.name.value.trim().length >= 2, "err.nameShort");
      ok = check(f.email, EMAIL_RE.test(f.email.value.trim()), "err.emailShort") && ok;
      ok = check(f.password, f.password.value.length >= 6, "err.pass") && ok;
      ok = check(f.confirm, f.confirm.value === f.password.value, "err.confirm") && ok;
      if (!ok) return;
      try { await Auth.register(f.name.value, f.email.value, f.password.value); location.href = "./index.html"; }
      catch (err) { showStatus(err); }
    });

    // Google ile giriş: hata mesajları auth.js içinde çevrilebilir hale getirilir
    const googleBtn = $("#google-btn");
    googleBtn.addEventListener("click", async () => {
      showStatus(null);
      googleBtn.disabled = true; googleBtn.textContent = t("btn.googleLoading");
      try { await Auth.googleSignIn(); location.href = "./index.html"; }
      catch (err) { showStatus(err); }
      finally { googleBtn.disabled = false; googleBtn.textContent = t("btn.google"); }
    });
  }
};

// Form alanı doğrulama yardımcısı: hata metni anahtar olarak saklanır (dil değişince otomatik çevrilir)
function check(input, valid, errKey) {
  const err = input.closest(".field").querySelector(".field__error");
  if (valid) { err.textContent = ""; delete err.dataset.i18n; }
  else { err.dataset.i18n = errKey; err.textContent = t(errKey); }
  input.classList.toggle("is-invalid", !valid);
  input.setAttribute("aria-invalid", !valid);
  return valid;
}

/* ---------- 7) Dil değişimi & başlatma / Init ---------- */
// Dil değişince: header/footer + sayfa içeriğini yeniden çiz, statik metinleri çevir, fiyat/kur metnini tazele
function refreshLanguage() {
  renderLayout();
  updateBadges();
  if (Page.render) Page.render();
  I18n.apply();
  Currency.apply();
}

document.addEventListener("DOMContentLoaded", () => {
  renderLayout();
  Theme.init();
  updateBadges();
  const init = Pages[document.body.dataset.page];
  if (init) init();
  I18n.apply();                           // statik metinler + dil butonlarının durumu
  Currency.apply();                       // önce yedek/önbellek kurla göster
  Currency.load().then(Currency.apply);   // sonra canlı kuru çekip güncelle
  document.addEventListener("langchange", refreshLanguage);
});
