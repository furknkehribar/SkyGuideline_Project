/* =========================================================
   products.js — Ürün verisi / Product data
   desc ve fabric alanları {en, tr} nesnesidir; metni I18n.pick() ile seçilir.
   category ve tag değerleri sabit İngilizce anahtardır (filtreler için); görünen adları i18n.js sözlüğündedir.
   Fiyatlar TL (TRY) cinsindendir; diğer para birimleri api.js
   içindeki canlı kur ile çevrilir.
   NOT: Görsel linkleri Unsplash'tendir. Açılmayan bir görsel
   olursa app.js otomatik olarak yedek (placeholder) görsel gösterir;
   dilersen "images" alanına kendi linkini yazabilirsin.
   ========================================================= */

// Unsplash linkini tek yerden üreten yardımcı fonksiyon
const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const PRODUCTS = [
  { id: 1,  name: "Heavy Oversize Hoodie", category: "Hoodies", price: 2490, rating: 4.8, reviews: 126, tag: "Drop 04",
    images: ["./img/1.1.jpg", "./img/1.2.jpg", "./img/1.3.jpg", "./img/1.4.jpg", "./img/1.5.jpg"],
    desc: { en: "Drop-shoulder oversize hoodie. Brushed inside, thick and heavy. Tonal SkyGuideline embroidery on black.",
           tr: "Düşük omuzlu, bol kesim kapüşonlu sweatshirt. İçi fırçalı, kalın ve ağır. Siyah üzerine tonal SkyGuideline nakışı." },
    fabric: { en: "100% Heavyweight 480gsm Cotton, Oversize Fit",
              tr: "%100 Ağır Gramajlı 480gsm Pamuk, Oversize Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: true },
  { id: 2,  name: "Boxy Tee 'Static'", category: "T-Shirts", price: 890, rating: 4.6, reviews: 214, tag: "Best Seller",
    images: ["./img/2.1.jpg", "./img/2.2.jpg", "./img/2.3.jpg", "./img/2.4.jpg", "./img/2.5.jpg"],
    desc: { en: "Short, square-cut tee. Wide ribbed collar, matte print on the back.",
           tr: "Kısa ve kare kesim tişört. Geniş yaka ribanası, sırtta mat baskı." },
    fabric: { en: "100% Combed 260gsm Cotton, Boxy Fit",
              tr: "%100 Penye 260gsm Pamuk, Boxy Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: true },
  { id: 3,  name: "Utility Cargo Pants", category: "Pants", price: 1990, rating: 4.7, reviews: 98, tag: "",
    images: ["./img/3.1.jpg", "./img/3.2.jpg", "./img/3.3.jpg"],
    desc: { en: "Wide-leg technical cargo pants with six pockets. Adjustable drawcord at waist and hem.",
           tr: "Geniş paça, altı cepli teknik cargo pantolon. Bel ve paçada ayarlanabilir bağcık." },
    fabric: { en: "65% Cotton 35% Nylon Ripstop, Relaxed Fit",
              tr: "%65 Pamuk %35 Naylon Ripstop, Rahat Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: true },
  { id: 4,  name: "Matte Bomber Jacket", category: "Outerwear", price: 3490, rating: 4.9, reviews: 64, tag: "Limited",
    images: ["./img/4.1.jpg", "./img/4.2.jpg", "./img/4.3.jpg"],
    desc: { en: "Matte, lightly padded bomber jacket. Hidden zip pocket and ribbed collar.",
           tr: "Mat yüzeyli, hafif dolgulu bomber ceket. Gizli fermuarlı cep ve ribanalı yaka." },
    fabric: { en: "Polyamide shell, polyester fill, Oversize Fit",
              tr: "Poliamid dış yüzey, polyester dolgu, Oversize Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: true },
  { id: 5,  name: "Rib Knit Beanie", category: "Accessories", price: 590, rating: 4.5, reviews: 77, tag: "",
    images: ["./img/5.1.jpg", "./img/5.2.jpg", "./img/5.3.jpg"],
    desc: { en: "Double-layer stretch rib beanie. Small metal SkyGuideline plate on the front.",
           tr: "Çift katlı, esnek ribana bere. Önde küçük metal SkyGuideline plakası." },
    fabric: { en: "Merino-blend knit, One Size",
              tr: "Merino karışımı örgü, Tek Beden" }, sizes: ["OS"], featured: false },
  { id: 6,  name: "Zip Hoodie 'Concrete'", category: "Hoodies", price: 2690, rating: 4.7, reviews: 88, tag: "New",
    images: ["./img/6.1.jpg", "./img/6.2.jpg", "./img/6.3.jpg"],
    desc: { en: "Anthracite full-zip heavyweight hoodie. Kangaroo pocket and two-way zip.",
           tr: "Antrasit rengi, tam fermuarlı ağır kapüşonlu. Kanguru cep ve çift yönlü fermuar." },
    fabric: { en: "100% Heavyweight 450gsm Cotton, Boxy Fit",
              tr: "%100 Ağır Gramajlı 450gsm Pamuk, Boxy Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: true },
  { id: 7,  name: "Graphic Tee 'Signal'", category: "T-Shirts", price: 790, rating: 4.4, reviews: 152, tag: "",
    images: ["./img/7.1.jpg", "./img/7.2.jpg", "./img/7.3.jpg"],
    desc: { en: "Oversize tee with a minimal front print and a large-scale graphic on the back.",
           tr: "Önde minimal, arkada büyük ölçekli grafik baskılı oversize tişört." },
    fabric: { en: "100% Cotton 240gsm, Oversize Fit",
              tr: "%100 Pamuk 240gsm, Oversize Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: false },
  { id: 8,  name: "Parachute Wide Pants", category: "Pants", price: 2190, rating: 4.6, reviews: 59, tag: "",
    images: ["./img/8.1.jpg", "./img/8.2.jpg", "./img/8.3.jpg"],
    desc: { en: "Light, crisp parachute fabric. Very wide leg, elastic waist.",
           tr: "Hafif, hışırtılı parasüt kumaş. Çok geniş paça, elastik bel." },
    fabric: { en: "100% Nylon Parachute, Wide Fit",
              tr: "%100 Naylon Parasüt, Geniş Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: true },
  { id: 9,  name: "Coach Jacket 'Night Shift'", category: "Outerwear", price: 2990, rating: 4.8, reviews: 41, tag: "New",
    images: ["./img/9.1.jpg", "./img/9.2.jpg", "./img/9.3.jpg"],
    desc: { en: "Lined coach jacket with snap buttons. One-colour SkyGuideline embroidery on the back.",
           tr: "Çıt çıtlı, astarlı coach ceket. Sırtta tek renk SkyGuideline işlemesi." },
    fabric: { en: "Cotton-nylon blend, Boxy Fit",
              tr: "Pamuk-naylon karışımı, Boxy Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: false },
  { id: 10, name: "Crossbody Utility Bag", category: "Accessories", price: 1290, rating: 4.5, reviews: 73, tag: "",
    images: ["./img/10.1.jpg", "./img/10.2.jpg", "./img/10.3.jpg"],
    desc: { en: "Water-repellent crossbody bag with an inner pocket and an adjustable strap.",
           tr: "Su itici kumaştan çapraz askılı çanta. İç cepli, ayarlanabilir kemerli." },
    fabric: { en: "1000D Cordura Nylon, 3 L",
              tr: "1000D Cordura Naylon, 3 L" }, sizes: ["OS"], featured: false },
  { id: 11, name: "Long Sleeve 'Fracture'", category: "T-Shirts", price: 1190, rating: 4.5, reviews: 67, tag: "",
    images: ["./img/11.1.jpg", "./img/11.2.jpg", "./img/11.3.jpg"],
    desc: { en: "Oversize long-sleeve tee with a printed sleeve. Loose, easy fit all day.",
           tr: "Uzun kollu, kolda baskılı oversize tişört. Gün boyu rahat bol kalıp." },
    fabric: { en: "100% Cotton 280gsm, Oversize Fit",
              tr: "%100 Pamuk 280gsm, Oversize Kalıp" }, sizes: ["S", "M", "L", "XL"], featured: false },
  { id: 12, name: "SkyGuideline 6-Panel Cap", category: "Accessories", price: 690, rating: 4.3, reviews: 102, tag: "",
    images: ["./img/12.1.jpg", "./img/12.2.jpg", "./img/12.3.jpg"],
    desc: { en: "Unstructured 6-panel cap with a short brim and an adjustable metal buckle.",
           tr: "Yapısız, 6 panelli şapka. Kısa siperlik, ayarlanabilir metal tokalı." },
    fabric: { en: "100% Washed Cotton Twill, One Size",
              tr: "%100 Yıkanmış Pamuk Twill, Tek Beden" }, sizes: ["OS"], featured: false }
];
