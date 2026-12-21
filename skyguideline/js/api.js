/* =========================================================
   api.js — Canlı döviz kuru / Live exchange-rate module
   API: https://open.er-api.com/v6/latest/TRY (anahtar gerektirmez)
   Fiyatlar TL olarak tutulur; seçilen para birimine kur ile çevrilir.
   ========================================================= */
const Currency = (() => {
  const API_URL = "https://open.er-api.com/v6/latest/TRY";
  const SYMBOLS = { TRY: "₺", USD: "$", EUR: "€" };
  // Yedek (fallback) kurlar: API ulaşılamazsa bunlar kullanılır (yaklaşık değerler)
  const FALLBACK = { TRY: 1, USD: 0.022, EUR: 0.019 };
  const CACHE_KEY = "sg_rates", CURRENCY_KEY = "sg_currency";
  const CACHE_MS = 6 * 60 * 60 * 1000; // 6 saat önbellek

  let rates = { ...FALLBACK };
  let source = "fallback";   // "live" | "cache" | "fallback"
  let updated = null;

  // Kullanıcının seçtiği para birimi (localStorage'da saklanır)
  const current = () => localStorage.getItem(CURRENCY_KEY) || "TRY";

  // Sayfa açılışında: önce önbelleğe, olmazsa API'ye bak
  async function load() {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.time < CACHE_MS) {
        rates = cached.rates; updated = new Date(cached.time); source = "cache";
        return;
      }
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data.result !== "success") throw new Error("API error");
      rates = { TRY: 1, USD: data.rates.USD, EUR: data.rates.EUR };
      updated = new Date(); source = "live";
      localStorage.setItem(CACHE_KEY, JSON.stringify({ rates, time: Date.now() }));
    } catch (err) {
      // Hata durumunda yedek kurlar devreye girer
      console.warn("Currency API failed, using fallback rates:", err);
      rates = { ...FALLBACK }; source = "fallback"; updated = null;
    }
  }

  // TL tutarı seçili para birimine çevirip biçimlendirir
  function format(amountTRY, code = current()) {
    const value = amountTRY * rates[code];
    const decimals = code === "TRY" ? 0 : 2;
    return SYMBOLS[code] + value.toLocaleString(code === "TRY" ? "tr-TR" : "en-US",
      { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  // Sayfadaki tüm data-try="..." öğelerini ve alt bilgideki kur metnini günceller
  function apply() {
    document.querySelectorAll("[data-try]").forEach(el => {
      el.textContent = format(Number(el.dataset.try));
    });
    const info = document.getElementById("rate-info");
    if (info) {
      // Metin ve tarih biçimi aktif dile göre (i18n.js)
      const label = I18n.t(source === "fallback" ? "rate.fallback" : (source === "live" ? "rate.live" : "rate.cache"));
      const time = updated ? " · " + updated.toLocaleString(I18n.lang() === "tr" ? "tr-TR" : "en-GB") : "";
      info.textContent = `${label}: 1 TRY = ${rates.USD.toFixed(4)} USD / ${rates.EUR.toFixed(4)} EUR${time}`;
    }
  }

  function set(code) {
    localStorage.setItem(CURRENCY_KEY, code);
    apply(); // sayfa yenilenmeden tüm fiyatlar güncellenir
  }

  return { load, format, apply, set, current };
})();
