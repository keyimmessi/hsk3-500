/* =========================================================
   HSK 3 · Authentification
   Deux modes :
   - "supabase" : vraie inscription + e-mail de vérification
     (si js/config.js contient l'URL et la clé anon).
   - "local"   : mode démonstration hors ligne, clairement
     signalé, avec code de vérification affiché à l'écran.
   ========================================================= */

(function () {
  "use strict";

  const CFG = window.HSK_CONFIG || {};
  const USERS_KEY = "hsk3_local_users_v1";
  const SESSION_KEY = "hsk3_local_session_v1";
  const PENDING_KEY = "hsk3_local_pending_v1";

  const state = {
    mode: CFG.supabaseUrl && CFG.supabaseAnonKey ? "supabase" : "local",
    sb: null,
    user: null,       // { email, name, demo }
    ready: false,
    error: "",
  };

  const listeners = [];

  function notify() {
    listeners.forEach(function (fn) { try { fn(state.user); } catch (e) {} });
  }

  function onChange(fn) { listeners.push(fn); }

  function readJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function emailOK(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email || "");
  }

  function nameFrom(email) {
    return (email || "").split("@")[0];
  }

  function bytesToHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function randomHex(n) {
    const a = new Uint8Array(n);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
    else for (let i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
    return bytesToHex(a);
  }

  /* ---------- Hachage local (démo). PBKDF2 si disponible. ---------- */

  async function hashPassword(password, salt) {
    const fast = /test-fast/.test(location.search); // accélère uniquement les tests automatisés
    if (!fast && window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const enc = new TextEncoder();
        const key = await window.crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
        const bits = await window.crypto.subtle.deriveBits(
          { name: "PBKDF2", salt: enc.encode(salt), iterations: 120000, hash: "SHA-256" },
          key,
          256
        );
        return "pbkdf2:" + bytesToHex(bits);
      } catch (e) { /* file:// sans subtle */ }
    }
    // Repli non cryptographique, uniquement pour la démo hors ligne.
    let h = 2166136261;
    const s = salt + "|" + password;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "demo:" + (h >>> 0).toString(16);
  }

  /* ---------- Supabase ---------- */

  async function initSupabase() {
    const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    state.sb = mod.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
    const { data } = await state.sb.auth.getSession();
    setUser(data && data.session ? data.session.user : null);
    state.sb.auth.onAuthStateChange(function (_evt, session) {
      setUser(session ? session.user : null);
    });
  }

  function setUser(u) {
    if (!u) {
      state.user = null;
    } else {
      state.user = { email: u.email || "", name: (u.user_metadata && u.user_metadata.name) || nameFrom(u.email), demo: false, id: u.id };
    }
    notify();
  }

  async function init() {
    if (state.mode === "supabase") {
      try {
        await initSupabase();
      } catch (e) {
        state.error = "Connexion au service de comptes impossible. Vérifiez votre réseau ou la configuration.";
        state.mode = "local-fallback";
      }
    }
    if (state.mode !== "supabase") {
      const s = readJSON(SESSION_KEY, null);
      if (s && s.email && s.exp > Date.now()) {
        state.user = { email: s.email, name: s.name || nameFrom(s.email), demo: true };
      } else {
        state.user = null;
      }
    }
    state.ready = true;
    notify();
    return state;
  }

  /* ---------- Inscription / connexion ---------- */

  async function signUp(email, password, name) {
    email = (email || "").trim().toLowerCase();
    if (!emailOK(email)) return { error: "Adresse e-mail invalide." };
    if (!password || password.length < 8) return { error: "Le mot de passe doit contenir au moins 8 caractères." };

    if (state.mode === "supabase") {
      const { data, error } = await state.sb.auth.signUp({
        email: email,
        password: password,
        options: {
          data: { name: name || nameFrom(email) },
          emailRedirectTo: location.origin + location.pathname,
        },
      });
      if (error) {
        if (/already registered|already exists/i.test(error.message)) return { error: "Ce compte existe déjà. Connectez-vous." };
        return { error: "Inscription impossible : " + error.message };
      }
      // Compte déjà existant mais confirmation désactivée côté Supabase.
      if (data && data.user && data.user.identities && data.user.identities.length === 0) {
        return { error: "Ce compte existe déjà. Connectez-vous." };
      }
      return { pending: true, email: email };
    }

    // Mode démo local
    const users = readJSON(USERS_KEY, {});
    if (users[email]) return { error: "Ce compte existe déjà sur cet appareil. Connectez-vous." };
    const salt = randomHex(8);
    const hash = await hashPassword(password, salt);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    users[email] = { salt: salt, hash: hash, name: name || nameFrom(email), created: Date.now(), verified: false, code: code };
    writeJSON(USERS_KEY, users);
    writeJSON(PENDING_KEY, { email: email, code: code });
    return { pending: true, email: email, demo: true, code: code };
  }

  async function verifyLocal(email, code) {
    email = (email || "").trim().toLowerCase();
    const users = readJSON(USERS_KEY, {});
    const u = users[email];
    if (!u) return { error: "Compte introuvable." };
    if (String(code).trim() !== String(u.code)) return { error: "Code incorrect. Vérifiez le code affiché." };
    u.verified = true;
    delete u.code;
    writeJSON(USERS_KEY, users);
    const token = randomHex(16);
    writeJSON(SESSION_KEY, { email: email, name: u.name, token: token, exp: Date.now() + 30 * 24 * 3600 * 1000 });
    localStorage.removeItem(PENDING_KEY);
    state.user = { email: email, name: u.name, demo: true };
    notify();
    return { ok: true };
  }

  async function signIn(email, password) {
    email = (email || "").trim().toLowerCase();
    if (!emailOK(email)) return { error: "Adresse e-mail invalide." };

    if (state.mode === "supabase") {
      const { data, error } = await state.sb.auth.signInWithPassword({ email: email, password: password });
      if (error) {
        if (/email not confirmed/i.test(error.message)) return { pending: true, email: email, message: "Votre e-mail n'est pas encore confirmé." };
        if (/invalid login credentials/i.test(error.message)) return { error: "E-mail ou mot de passe incorrect." };
        return { error: error.message };
      }
      setUser(data.user);
      return { ok: true };
    }

    const users = readJSON(USERS_KEY, {});
    const u = users[email];
    if (!u) return { error: "Aucun compte avec cet e-mail sur cet appareil. Inscrivez-vous." };
    const h = await hashPassword(password || "", u.salt);
    if (h !== u.hash) return { error: "Mot de passe incorrect." };
    if (!u.verified) {
      writeJSON(PENDING_KEY, { email: email, code: u.code });
      return { pending: true, email: email, demo: true, code: u.code };
    }
    const token = randomHex(16);
    writeJSON(SESSION_KEY, { email: email, name: u.name, token: token, exp: Date.now() + 30 * 24 * 3600 * 1000 });
    state.user = { email: email, name: u.name, demo: true };
    notify();
    return { ok: true };
  }

  async function resend(email) {
    if (state.mode === "supabase") {
      const { error } = await state.sb.auth.resend({
        type: "signup",
        email: email,
        options: { emailRedirectTo: location.origin + location.pathname },
      });
      if (error) return { error: error.message };
      return { ok: true };
    }
    const users = readJSON(USERS_KEY, {});
    const u = users[(email || "").toLowerCase()];
    if (!u) return { error: "Compte introuvable." };
    u.code = String(Math.floor(100000 + Math.random() * 900000));
    writeJSON(USERS_KEY, users);
    writeJSON(PENDING_KEY, { email: email.toLowerCase(), code: u.code });
    return { ok: true, demo: true, code: u.code };
  }

  async function resetPassword(email) {
    if (state.mode !== "supabase") return { error: "Réinitialisation disponible uniquement avec un compte en ligne (Supabase)." };
    const { error } = await state.sb.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + location.pathname,
    });
    if (error) return { error: error.message };
    return { ok: true };
  }

  async function signOut() {
    if (state.mode === "supabase" && state.sb) await state.sb.auth.signOut();
    localStorage.removeItem(SESSION_KEY);
    state.user = null;
    notify();
  }

  function user() { return state.user; }
  function mode() { return state.mode; }
  function ready() { return state.ready; }
  function error() { return state.error; }
  function pendingLocal() { return readJSON(PENDING_KEY, null); }

  window.HSK_AUTH = {
    init: init,
    signUp: signUp,
    signIn: signIn,
    verifyLocal: verifyLocal,
    resend: resend,
    resetPassword: resetPassword,
    signOut: signOut,
    user: user,
    mode: mode,
    ready: ready,
    error: error,
    pendingLocal: pendingLocal,
    onChange: onChange,
  };
})();
