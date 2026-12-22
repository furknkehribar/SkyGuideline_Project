// Not: Eğitim amaçlıdır, gerçek projelerde şifreler sunucuda hashlenerek saklanır.
/* =========================================================
   auth.js — Kullanıcı sistemi / User system
   1) Normal kayıt + giriş (localStorage)
   2) Google ile giriş (Firebase Authentication, signInWithPopup)
   localStorage anahtarları:
     "users"       -> kayıtlı kullanıcılar dizisi: [{ name, email, pass }]
     "currentUser" -> aktif oturum: { name, email, provider }
   Oturum bilgisi localStorage'da durduğu için tüm sayfalarda korunur.
   ========================================================= */
const Auth = (() => {
  const USERS_KEY = "users", SESSION_KEY = "currentUser";

  /* ┌────────────────────────────────────────────────────────┐
     │  >>> FIREBASE CONFIG — KENDİ BİLGİLERİNİ BURAYA YAPIŞTIR <<<  │
     │  Firebase Console → Project settings → Your apps → Web app │
     └────────────────────────────────────────────────────────┘
     Authorized domain ekleme (GitHub Pages için):
     Firebase Console → Authentication → Settings → Authorized domains
     → "Add domain" → kullaniciadi.github.io  (repo adı OLMADAN yaz).
     Ayrıca Authentication → Sign-in method → Google'ı "Enable" yap. */
const firebaseConfig = {
    apiKey: "AIzaSyDPt7TXyK05T-jNHOANk0oYKbRMCv841As",
    authDomain: "skyguideline-1e50e.firebaseapp.com",
    projectId: "skyguideline-1e50e",
    storageBucket: "skyguideline-1e50e.firebasestorage.app",
    messagingSenderId: "596320376174",
    appId: "1:596320376174:web:a268493fcb2c7d73ee9d7f",
    measurementId: "G-GGV7DNEBT3"
  };

  // Çevrilebilir hata: mesaj aktif dilde, ama key/vars saklanır (arayüz dil değişince yeniden çevirebilsin)
  const fail = (key, vars) => Object.assign(new Error(I18n.t(key, vars)), { key, vars });

  // Kayıtlı kullanıcı dizisini okur (veri yoksa veya bozuksa boş dizi döner)
  const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; } };
  // Aktif oturumu okur / yazar: { name, email, provider } veya null
  const getSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; } };
  const setSession = (s) => localStorage.setItem(SESSION_KEY, JSON.stringify(s));

  // Yeni kullanıcı kaydı: aynı e-posta varsa çevrilebilir hata fırlatır
  function register(name, email, password) {
    const users = getUsers();
    email = email.trim().toLowerCase();
    name = name.trim();
    if (users.some(u => u.email === email)) throw fail("auth.exists");
    users.push({ name, email, pass: password });          // düz metin: sadece eğitim amaçlı
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    setSession({ name, email, provider: "local" });       // kayıttan sonra otomatik giriş
  }

  // E-posta + şifre ile giriş: eşleşme yoksa çevrilebilir hata fırlatır
  function login(email, password) {
    email = email.trim().toLowerCase();
    const user = getUsers().find(u => u.email === email && u.pass === password);
    if (!user) throw fail("auth.wrong");
    setSession({ name: user.name, email: user.email, provider: "local" });
  }

  // firebaseConfig hâlâ örnek (placeholder) değerlerde mi? (YOUR_ / BURAYA_ ile başlayanlar)
  function isFirebaseConfigured() {
    return ["apiKey", "projectId", "appId"].every(k => {
      const v = String(firebaseConfig[k] || "");
      return v && !/^(YOUR_|BURAYA_)/i.test(v);
    });
  }

  // Firebase hata kodlarını i18n anahtarına eşler; bilinmeyen kod "g.failed" olur
  const GOOGLE_ERRORS = {
    "auth/popup-closed-by-user": "g.closed",
    "auth/cancelled-popup-request": "g.cancelled",
    "auth/popup-blocked": "g.blocked",
    "auth/unauthorized-domain": "g.unauth",
    "auth/operation-not-allowed": "g.disabled",
    "auth/invalid-api-key": "g.apikey",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "g.apikey",
    "auth/network-request-failed": "g.network"
  };
  function friendlyGoogleError(err) {
    const key = GOOGLE_ERRORS[err && err.code];
    if (key) return fail(key, { host: location.hostname });
    return fail("g.failed", { code: err && err.code ? ` (${err.code})` : "" });
  }

  // Google ile giriş: Firebase modüllerini CDN'den sadece gerektiğinde yükler.
  // Tüm hatalar kullanıcıya gösterilebilecek çevrilebilir bir Error'a dönüştürülür.
  async function googleSignIn() {
    if (!isFirebaseConfigured()) throw fail("g.notSetup");
    if (location.protocol === "file:") throw fail("g.file");
    const V = "10.12.2";
    let appMod, authMod;
    try {
      [appMod, authMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`)
      ]);
    } catch (err) {
      throw fail("g.load");
    }
    try {
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(firebaseConfig);
      const result = await authMod.signInWithPopup(authMod.getAuth(app), new authMod.GoogleAuthProvider());
      const u = result.user;
      setSession({ name: u.displayName || u.email.split("@")[0], email: u.email, provider: "google" });
    } catch (err) {
      throw friendlyGoogleError(err);
    }
  }

  const logout = () => localStorage.removeItem(SESSION_KEY);

  return { register, login, googleSignIn, logout, getSession };
})();
window.Auth = Auth; // klasik script olduğu için zaten global; module'a geçilirse de erişim bozulmasın
