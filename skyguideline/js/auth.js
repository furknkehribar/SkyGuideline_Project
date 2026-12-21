/* =========================================================
   auth.js — Kullanıcı sistemi / User system
   1) Normal kayıt + giriş (localStorage)
   2) Google ile giriş (Firebase Authentication, signInWithPopup)
   Oturum bilgisi "sg_session" anahtarında saklanır; böylece
   tüm sayfalarda giriş durumu korunur.
   ========================================================= */
const Auth = (() => {
  const USERS_KEY = "sg_users", SESSION_KEY = "sg_session";

  /* ┌────────────────────────────────────────────────────────┐
     │  >>> FIREBASE CONFIG — KENDİ BİLGİLERİNİ BURAYA YAPIŞTIR <<<  │
     │  Firebase Console → Project settings → Your apps → Web app │
     └────────────────────────────────────────────────────────┘
     Authorized domain ekleme (GitHub Pages için):
     Firebase Console → Authentication → Settings → Authorized domains
     → "Add domain" → kullaniciadi.github.io  (repo adı OLMADAN yaz).
     Ayrıca Authentication → Sign-in method → Google'ı "Enable" yap. */
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  };

  // Çevrilebilir hata: mesaj aktif dilde, ama key/vars saklanır (arayüz dil değişince yeniden çevirebilsin)
  const fail = (key, vars) => Object.assign(new Error(I18n.t(key, vars)), { key, vars });

  const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  const getSession = () => JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  const setSession = (s) => localStorage.setItem(SESSION_KEY, JSON.stringify(s));

  // Şifreyi düz metin saklamamak için SHA-256 ile özetler (eğitim amaçlı basit koruma)
  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa(unescape(encodeURIComponent(text))); // crypto yoksa basit yedek
  }

  // Yeni kullanıcı kaydı; hata varsa Error fırlatır
  async function register(name, email, password) {
    const users = getUsers();
    email = email.trim().toLowerCase();
    if (users.some(u => u.email === email)) throw fail("auth.exists");
    users.push({ name: name.trim(), email, password: await hash(password) });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    setSession({ name: name.trim(), email, provider: "local" });
  }

  // E-posta + şifre ile giriş
  async function login(email, password) {
    email = email.trim().toLowerCase();
    const user = getUsers().find(u => u.email === email);
    if (!user || user.password !== await hash(password)) throw fail("auth.wrong");
    setSession({ name: user.name, email, provider: "local" });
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
