/* =========================================================
   i18n.js — Merkezi çeviri modülü / Central translation module
   - Diller: "en" (varsayılan) ve "tr". Seçim localStorage'da "sg_lang" anahtarında tutulur.
   - HTML'de:  data-i18n="anahtar"            -> metni değiştirir
               data-i18n-html="anahtar"        -> metni HTML olarak değiştirir (sadece kendi sözlüğümüz)
               data-i18n-placeholder / -aria / -alt / -title="anahtar" -> ilgili özniteliği değiştirir
               data-i18n-vars='{"n":2}'        -> {n} gibi değişkenler için (isteğe bağlı)
   - JS'de:    I18n.t("anahtar", { değişken: değer })
   - Dil değişince document üzerinde "langchange" olayı yayınlanır; app.js sayfayı yeniden çizer.
   ========================================================= */
const I18n = (() => {
  const KEY = "sg_lang";
  const SUPPORTED = ["en", "tr"];

  /* ---------- Sözlükler ---------- */
  const dict = {
    en: {
      // Navbar / ortak
      "nav.home": "Home", "nav.shop": "Shop", "nav.about": "About Us", "nav.menu": "Menu",
      "aria.currency": "Currency", "aria.lang": "Language", "aria.wishlist": "Wishlist", "aria.cart": "Cart",
      "cart.link": "Cart", "logo.aria": "SkyGuideline home",
      "theme.toDark": "Switch to dark mode", "theme.toLight": "Switch to light mode", "theme.dark": "Dark mode", "theme.light": "Light mode",
      "account.login": "Login / Account", "welcome": "Welcome, {name}!", "logout": "Logout",
      // Footer
      "footer.tagline": "Cold, minimal, oversized. Made in Türkiye.", "footer.shop": "Shop", "footer.brand": "SkyGuideline",
      "footer.contact": "Contact", "footer.account": "Account", "footer.rates": "Loading rates…",
      "footer.copy": "© 2026 SkyGuideline — MIS326 student project, İzmir Bakırçay University",
      // Kategori / etiket
      "cat.Hoodies": "Hoodies", "cat.T-Shirts": "T-Shirts", "cat.Pants": "Pants", "cat.Outerwear": "Outerwear", "cat.Accessories": "Accessories",
      "filter.all": "All",
      "tag.Drop 04": "Drop 04", "tag.Best Seller": "Best Seller", "tag.Limited": "Limited", "tag.New": "New",
      // Sayfa başlıkları
      "title.home": "SkyGuideline — Home", "title.shop": "SkyGuideline — Shop", "title.product": "SkyGuideline — Product",
      "title.cart": "SkyGuideline — Cart", "title.about": "SkyGuideline — About", "title.login": "SkyGuideline — Account",
      // Ana sayfa
      "hero.kicker": "New Season // Drop 04", "hero.copy": "Heavyweight cotton, wide cuts, no logos you can read from across the street.", "hero.cta": "Shop Now",
      "featured.title": "Featured", "featured.all": "View all", "lookbook.title": "Lookbook", "lookbook.meta": "Collection 04 / Concrete Hours",
      "lb.1": "Spider Hoodie", "lb.2": "Long Sleeve", "lb.3": "Wide Trousers", "lb.4": "Blue Check Scarf",
      "lb.alt1": "Model in a red spider hoodie", "lb.alt2": "Model in an off-white long sleeve", "lb.alt3": "Model in black wide trousers", "lb.alt4": "Blue and black scarf",
      // Mağaza
      "shop.heading": "Shop", "shop.filters": "Filters", "search.placeholder": "Search products", "search.aria": "Search products",
      "sort.aria": "Sort by", "sort.default": "Sort: Featured", "sort.asc": "Price: Low to High", "sort.desc": "Price: High to Low",
      "filter.saved": "♥ Saved only", "range.label": "Max price", "result.one": "{n} item", "result.many": "{n} items",
      "shop.empty": "No products match your filters.", "shop.clear": "Clear filters",
      // Kart
      "card.add": "Add to Cart", "card.wishAria": "Add {name} to wishlist", "card.rating": "Rating {r}",
      // Detay
      "detail.reviews": "({n} reviews)", "detail.fabric": "Fabric / Fit", "detail.size": "Size", "size.os": "One size",
      "detail.save": "♡ Save to wishlist", "detail.saved": "♥ Saved", "detail.thumb": "View image {n}",
      "suggested.title": "Suggested", "suggested.meta": "Related products", "detail.notFound": "Product not found.", "detail.back": "Back to shop",
      // Sepet
      "cart.title": "Cart", "cart.empty": "Your cart is empty.", "cart.goShop": "Go to shop", "summary.title": "Order summary",
      "summary.sub": "Subtotal", "summary.ship": "Shipping", "summary.free": "Free", "summary.total": "Total",
      "cart.checkout": "Checkout", "cart.continue": "Continue shopping", "ship.free": "You get free shipping.",
      "ship.more": "Add {amount} more for free shipping.", "cart.sizeLine": "Size {size}",
      "qty.dec": "Decrease quantity", "qty.inc": "Increase quantity", "cart.remove": "Remove",
      // Toast
      "toast.added": "{name} ({size}) added to cart", "toast.wishAdd": "Saved to wishlist", "toast.wishRemove": "Removed from wishlist",
      "toast.selectSize": "Select a size first", "toast.checkoutDemo": "Demo store: checkout is disabled.",
      // Hakkımızda / iletişim
      "about.kicker": "About us", "about.h1": "Less<br>Noise",
      "about.p1": "SkyGuideline started in Izmir with one rule: if a piece does not earn its place in a wardrobe, it does not get made.",
      "about.p2": "We cut oversized and boxy, in heavyweight cotton and technical nylon, in black, white and anthracite. The silhouettes do the talking.",
      "about.p3": "Every drop is small. Every fabric is tested for weight, hand-feel and wash. We keep the labels quiet and the cuts sharp.",
      "about.p4": "Wear it loose, layer it dark, keep it for years.",
      "about.statement": "No logos to shout. Only shape, weight and shadow.",
      "contact.title": "Contact", "contact.info": "info@skyguideline.com<br>Izmir, Türkiye",
      "form.name": "Name", "form.email": "Email", "form.message": "Message", "form.send": "Send message",
      "form.success": "Message sent. We will reply within two working days.",
      // Doğrulama hataları
      "err.name": "Enter your name (at least 2 characters).", "err.nameShort": "Enter your name.",
      "err.email": "Enter a valid email, like name@mail.com.", "err.emailShort": "Enter a valid email.",
      "err.msg": "Message must be at least 10 characters.", "err.pass": "Password must be at least 6 characters.", "err.confirm": "Passwords do not match.",
      // Giriş / Hesap
      "account.heading": "Account", "tab.login": "Login", "tab.register": "Register", "form.password": "Password", "form.confirm": "Confirm password",
      "btn.login": "Log in", "btn.register": "Create account", "auth.or": "or", "btn.google": "Continue with Google", "btn.googleLoading": "Opening Google…",
      "account.loggedIn": "You are logged in", "account.signedWith": "Signed in with", "account.google": "Google", "account.local": "Email & password",
      // Auth hataları
      "auth.exists": "This email is already registered.", "auth.wrong": "Wrong email or password.",
      "g.notSetup": "Google sign-in is not set up yet. Paste your Firebase config into js/auth.js (see the comment above firebaseConfig).",
      "g.file": "Google sign-in does not work when the page is opened as a file. Use localhost or GitHub Pages.",
      "g.load": "Could not load Firebase. Check your internet connection and try again.",
      "g.closed": "The Google window was closed before signing in. Try again.",
      "g.cancelled": "Another sign-in window is already open. Close it and try again.",
      "g.blocked": "Your browser blocked the Google pop-up. Allow pop-ups for this site and try again.",
      "g.unauth": "\"{host}\" is not authorized in Firebase. Add it in Firebase Console → Authentication → Settings → Authorized domains.",
      "g.disabled": "Google sign-in is turned off. Enable it in Firebase Console → Authentication → Sign-in method → Google.",
      "g.apikey": "The Firebase apiKey in js/auth.js is invalid. Copy it again from Firebase Console.",
      "g.network": "Network error. Check your internet connection and try again.",
      "g.failed": "Google sign-in failed{code}. Try again.",
      // Kur bilgisi
      "rate.live": "Live rates", "rate.cache": "Cached rates", "rate.fallback": "Offline fallback rates"
    },

    tr: {
      "nav.home": "Ana Sayfa", "nav.shop": "Mağaza", "nav.about": "Hakkımızda", "nav.menu": "Menü",
      "aria.currency": "Para birimi", "aria.lang": "Dil", "aria.wishlist": "Favoriler", "aria.cart": "Sepet",
      "cart.link": "Sepet", "logo.aria": "SkyGuideline ana sayfa",
      "theme.toDark": "Karanlık moda geç", "theme.toLight": "Aydınlık moda geç", "theme.dark": "Karanlık mod", "theme.light": "Aydınlık mod",
      "account.login": "Giriş / Hesap", "welcome": "Hoş geldin, {name}!", "logout": "Çıkış Yap",
      "footer.tagline": "Soğuk, minimal, oversize. Türkiye'de tasarlandı.", "footer.shop": "Mağaza", "footer.brand": "SkyGuideline",
      "footer.contact": "İletişim", "footer.account": "Hesap", "footer.rates": "Kurlar yükleniyor…",
      "footer.copy": "© 2026 SkyGuideline — MIS326 öğrenci projesi, İzmir Bakırçay Üniversitesi",
      "cat.Hoodies": "Hoodie'ler", "cat.T-Shirts": "Tişörtler", "cat.Pants": "Pantolonlar", "cat.Outerwear": "Dış Giyim", "cat.Accessories": "Aksesuarlar",
      "filter.all": "Tümü",
      "tag.Drop 04": "Drop 04", "tag.Best Seller": "Çok Satan", "tag.Limited": "Sınırlı Seri", "tag.New": "Yeni",
      "title.home": "SkyGuideline — Ana Sayfa", "title.shop": "SkyGuideline — Mağaza", "title.product": "SkyGuideline — Ürün",
      "title.cart": "SkyGuideline — Sepet", "title.about": "SkyGuideline — Hakkımızda", "title.login": "SkyGuideline — Hesap",
      "hero.kicker": "Yeni Sezon // Drop 04", "hero.copy": "Ağır gramajlı pamuk, geniş kesimler, karşı kaldırımdan okunan logolar yok.", "hero.cta": "Alışverişe Başla",
      "featured.title": "Öne Çıkanlar", "featured.all": "Tümünü gör", "lookbook.title": "Lookbook", "lookbook.meta": "Koleksiyon 04 / Concrete Hours",
      "lb.1": "Örümcek Hoodie", "lb.2": "Uzun Kollu", "lb.3": "Geniş Pantolon", "lb.4": "Mavi Atkı",
      "lb.alt1": "Kırmızı örümcekli hoodie giyen model", "lb.alt2": "Kırık beyaz uzun kollu giyen model", "lb.alt3": "Siyah geniş pantolon giyen model", "lb.alt4": "Mavi-siyah atkı",
      "shop.heading": "Mağaza", "shop.filters": "Filtreler", "search.placeholder": "Ürün ara", "search.aria": "Ürün ara",
      "sort.aria": "Sırala", "sort.default": "Sırala: Öne Çıkanlar", "sort.asc": "Fiyat: Artan", "sort.desc": "Fiyat: Azalan",
      "filter.saved": "♥ Sadece favoriler", "range.label": "Maks. fiyat", "result.one": "{n} ürün", "result.many": "{n} ürün",
      "shop.empty": "Filtrelerinle eşleşen ürün yok.", "shop.clear": "Filtreleri temizle",
      "card.add": "Sepete Ekle", "card.wishAria": "{name} ürününü favorilere ekle", "card.rating": "Puan {r}",
      "detail.reviews": "({n} değerlendirme)", "detail.fabric": "Kumaş / Kalıp", "detail.size": "Beden", "size.os": "Tek beden",
      "detail.save": "♡ Favorilere ekle", "detail.saved": "♥ Favorilerde", "detail.thumb": "{n}. görseli göster",
      "suggested.title": "Önerilenler", "suggested.meta": "İlgili ürünler", "detail.notFound": "Ürün bulunamadı.", "detail.back": "Mağazaya dön",
      "cart.title": "Sepet", "cart.empty": "Sepetin boş.", "cart.goShop": "Mağazaya git", "summary.title": "Sipariş özeti",
      "summary.sub": "Ara toplam", "summary.ship": "Kargo", "summary.free": "Ücretsiz", "summary.total": "Toplam",
      "cart.checkout": "Ödemeye geç", "cart.continue": "Alışverişe devam et", "ship.free": "Kargo ücretsiz.",
      "ship.more": "Ücretsiz kargo için {amount} daha ekle.", "cart.sizeLine": "Beden {size}",
      "qty.dec": "Adedi azalt", "qty.inc": "Adedi artır", "cart.remove": "Kaldır",
      "toast.added": "{name} ({size}) sepete eklendi", "toast.wishAdd": "Favorilere eklendi", "toast.wishRemove": "Favorilerden çıkarıldı",
      "toast.selectSize": "Önce bir beden seç", "toast.checkoutDemo": "Demo mağaza: ödeme kapalı.",
      "about.kicker": "Hakkımızda", "about.h1": "Daha Az<br>Gürültü",
      "about.p1": "SkyGuideline İzmir'de tek bir kuralla başladı: bir parça gardıropta yerini hak etmiyorsa üretilmez.",
      "about.p2": "Oversize ve boxy kesiyoruz; ağır gramajlı pamuk ve teknik naylonla, siyah, beyaz ve antrasit tonlarında. Silüet kendi kendine konuşur.",
      "about.p3": "Her drop küçük. Her kumaş ağırlık, dokunuş ve yıkama için test edilir. Etiketleri sessiz, kesimleri keskin tutuyoruz.",
      "about.p4": "Bol giy, koyu katmanla, yıllarca sakla.",
      "about.statement": "Bağıran logolar yok. Sadece form, ağırlık ve gölge.",
      "contact.title": "İletişim", "contact.info": "info@skyguideline.com<br>İzmir, Türkiye",
      "form.name": "Ad", "form.email": "E-posta", "form.message": "Mesaj", "form.send": "Mesajı gönder",
      "form.success": "Mesajın gönderildi. İki iş günü içinde yanıtlayacağız.",
      "err.name": "Adını gir (en az 2 karakter).", "err.nameShort": "Adını gir.",
      "err.email": "Geçerli bir e-posta gir, örn. ad@mail.com.", "err.emailShort": "Geçerli bir e-posta gir.",
      "err.msg": "Mesaj en az 10 karakter olmalı.", "err.pass": "Şifre en az 6 karakter olmalı.", "err.confirm": "Şifreler eşleşmiyor.",
      "account.heading": "Hesap", "tab.login": "Giriş Yap", "tab.register": "Kayıt Ol", "form.password": "Şifre", "form.confirm": "Şifre (tekrar)",
      "btn.login": "Giriş yap", "btn.register": "Hesap oluştur", "auth.or": "veya", "btn.google": "Google ile devam et", "btn.googleLoading": "Google açılıyor…",
      "account.loggedIn": "Giriş yaptın", "account.signedWith": "Giriş yöntemi", "account.google": "Google", "account.local": "E-posta ve şifre",
      "auth.exists": "Bu e-posta zaten kayıtlı.", "auth.wrong": "E-posta veya şifre hatalı.",
      "g.notSetup": "Google ile giriş henüz ayarlanmadı. Firebase yapılandırmanı js/auth.js içine yapıştır (firebaseConfig üstündeki yoruma bak).",
      "g.file": "Sayfa dosya olarak açıldığında Google girişi çalışmaz. localhost veya GitHub Pages kullan.",
      "g.load": "Firebase yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.",
      "g.closed": "Giriş yapmadan Google penceresi kapatıldı. Tekrar dene.",
      "g.cancelled": "Başka bir giriş penceresi zaten açık. Kapatıp tekrar dene.",
      "g.blocked": "Tarayıcın Google açılır penceresini engelledi. Bu site için açılır pencerelere izin verip tekrar dene.",
      "g.unauth": "\"{host}\" Firebase'de yetkili değil. Firebase Console → Authentication → Settings → Authorized domains bölümüne ekle.",
      "g.disabled": "Google ile giriş kapalı. Firebase Console → Authentication → Sign-in method → Google'ı etkinleştir.",
      "g.apikey": "js/auth.js içindeki Firebase apiKey geçersiz. Firebase Console'dan tekrar kopyala.",
      "g.network": "Ağ hatası. İnternet bağlantını kontrol edip tekrar dene.",
      "g.failed": "Google ile giriş başarısız oldu{code}. Tekrar dene.",
      "rate.live": "Canlı kurlar", "rate.cache": "Önbellekteki kurlar", "rate.fallback": "Çevrimdışı yedek kurlar"
    }
  };

  /* ---------- Durum ---------- */
  // Kayıtlı dili oku; geçersizse veya erişilemezse "en"
  const read = () => { try { const v = localStorage.getItem(KEY); return SUPPORTED.includes(v) ? v : "en"; } catch (e) { return "en"; } };
  let lang = read();

  const has = (key) => key in dict[lang] || key in dict.en;

  // Anahtarı aktif dile çevirir; yoksa İngilizceye, o da yoksa anahtarın kendisine düşer.
  // {isim} biçimindeki yer tutucular vars nesnesindeki değerlerle doldurulur.
  function t(key, vars) {
    let s = dict[lang][key] ?? dict.en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }

  // {en: "...", tr: "..."} biçimindeki veriden aktif dili seçer (products.js için)
  const pick = (obj) => (obj && typeof obj === "object" ? (obj[lang] ?? obj.en ?? "") : (obj ?? ""));

  // Verilen alandaki (varsayılan: tüm sayfa) data-i18n* öznitelikleri uygular
  function apply(root = document) {
    document.documentElement.lang = lang;
    const vars = (el) => (el.dataset.i18nVars ? JSON.parse(el.dataset.i18nVars) : undefined);
    root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n, vars(el)); });
    root.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml, vars(el)); });
    [["placeholder", "placeholder"], ["aria", "aria-label"], ["alt", "alt"], ["title", "title"]].forEach(([name, attr]) => {
      root.querySelectorAll(`[data-i18n-${name}]`).forEach(el => el.setAttribute(attr, t(el.dataset["i18n" + name[0].toUpperCase() + name.slice(1)])));
    });
    // Dil butonlarının aktif görünümü
    root.querySelectorAll("[data-lang]").forEach(b => {
      const on = b.dataset.lang === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on);
    });
  }

  // Dili değiştirir, kaydeder, sayfayı çevirir ve "langchange" olayını yayınlar
  function set(next) {
    if (!SUPPORTED.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* özel gezinti modu: sessizce geç */ }
    apply();
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  // Başka sekmede dil değişirse bu sekme de güncellenir
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && SUPPORTED.includes(e.newValue) && e.newValue !== lang) {
      lang = e.newValue; apply();
      document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
    }
  });

  return { t, pick, has, apply, set, lang: () => lang, dict };
})();

// Script sayfanın sonunda yüklendiği için statik metinleri hemen çevir (varsayılan dil dışındaysa flash'ı azaltır)
I18n.apply();
