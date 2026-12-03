/* =========================================================
   HSK 3 · 500 mots — logique de l'application
   Aucune dépendance externe : ouvrez simplement index.html.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- 1. Données et constantes ---------- */

  const RAW = window.HSK_WORDS || [];
  const PER_DAY = 20;
  const TOTAL = RAW.length;                 // 500
  const DAY_COUNT = Math.ceil(TOTAL / PER_DAY); // 25
  const STORE_KEY = "hsk3_500_state_v1";

  const CONTENT = window.HSK_CONTENT || { GRAMMAR: [], READINGS: [], CULTURE: [], TONGUE: [], RIDDLES: [] };
  const GRAMMAR = CONTENT.GRAMMAR || [];
  const READINGS = CONTENT.READINGS || [];
  const AUTH = window.HSK_AUTH || null;

  const WORDS = RAW.map(function (w, i) {
    return { id: i, zh: w[0], py: w[1], fr: w[2], day: Math.floor(i / PER_DAY) + 1 };
  });

  const SRS_DAYS = [0, 1, 2, 4, 7, 15, 30]; // niveau 0..6

  /* ---------- 2. État persistant ---------- */

  const state = load();

  function load() {
    const base = {
      items: {},          // id -> { lvl, due, right, wrong }
      texts: {},          // jour -> texte écrit
      streak: { last: "", count: 0 },
      settings: { hideAnswers: false },
      grammar: {},        // leçon -> { best, attempts }
      readings: {},       // texte -> true
      fun: {},            // éléments de détente déjà vus
    };
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return Object.assign(base, saved, {
        items: saved.items || {},
        texts: saved.texts || {},
        streak: saved.streak || base.streak,
        settings: Object.assign(base.settings, saved.settings || {}),
        grammar: saved.grammar || {},
        readings: saved.readings || {},
        fun: saved.fun || {},
      });
    } catch (e) {
      return base;
    }
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* stockage plein */ }
  }

  /* ---------- 3. Dates ---------- */

  function iso(d) {
    const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return x.toISOString().slice(0, 10);
  }

  const TODAY = iso(new Date());

  function addDays(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return iso(d);
  }

  /* ---------- 4. Utilitaires ---------- */

  const $ = function (sel) { return document.querySelector(sel); };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function sample(arr, n) { return shuffle(arr).slice(0, n); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripPunct(s) {
    return String(s || "").replace(/[。！？，、,.!?\s]/g, "");
  }

  function userName() {
    const u = AUTH && AUTH.user ? AUTH.user() : null;
    return u ? (u.name || u.email.split("@")[0]) : "";
  }

  function wordsOfDay(d) { return WORDS.slice((d - 1) * PER_DAY, d * PER_DAY); }

  function status(id) {
    const it = state.items[id];
    if (!it) return { lvl: 0, due: "", right: 0, wrong: 0 };
    return it;
  }

  function grade(id, ok) {
    const it = state.items[id] || { lvl: 0, due: "", right: 0, wrong: 0 };
    if (ok) {
      it.lvl = Math.min(6, it.lvl + 1);
      it.right += 1;
    } else {
      it.lvl = Math.max(0, Math.min(it.lvl, 3) - 2);
      it.wrong += 1;
    }
    it.due = addDays(SRS_DAYS[it.lvl] || 1);
    state.items[id] = it;
    touch();
    save();
  }

  function touch() {
    if (state.streak.last === TODAY) return;
    const yesterday = iso(new Date(Date.now() - 86400000));
    state.streak.count = state.streak.last === yesterday ? state.streak.count + 1 : 1;
    state.streak.last = TODAY;
    save();
  }

  function learnedCount() {
    return WORDS.filter(function (w) { return status(w.id).lvl >= 1; }).length;
  }

  function dayProgress(d) {
    const ws = wordsOfDay(d);
    const learned = ws.filter(function (w) { return status(w.id).lvl >= 1; }).length;
    return { learned: learned, total: ws.length, pct: Math.round(learned / ws.length * 100) };
  }

  function dueWords() {
    return WORDS.filter(function (w) {
      const s = status(w.id);
      return s.lvl > 0 && s.due <= TODAY;
    });
  }

  function nextDay() {
    for (let d = 1; d <= DAY_COUNT; d++) {
      if (dayProgress(d).learned < PER_DAY) return d;
    }
    return DAY_COUNT;
  }

  /* ---------- 5. Audio (synthèse vocale) ---------- */

  let zhVoice = null;

  function pickVoice() {
    if (!window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    zhVoice = voices.find(function (v) { return /zh[-_]/i.test(v.lang) || /Chinese|Mandarin|Yaoyao|Huihui|Tingting/i.test(v.name); }) || null;
  }

  if (window.speechSynthesis) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  function speak(text) {
    if (!window.speechSynthesis) {
      toast("Synthèse vocale non disponible dans ce navigateur.");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = 0.82;
    if (zhVoice) u.voice = zhVoice;
    window.speechSynthesis.speak(u);
  }

  /* ---------- 6. Pinyin coloré par ton ---------- */

  const TONES = {
    1: "āēīōūǖ",
    2: "áéíóúǘ",
    3: "ǎěǐǒǔǚ",
    4: "àèìòùǜ",
  };

  function toneOf(syl) {
    for (const t in TONES) {
      if (Array.from(syl).some(function (c) { return TONES[t].indexOf(c) !== -1; })) return t;
    }
    return 0;
  }

  function py(p) {
    return p.split(" ").map(function (s) {
      return '<span class="py-tone' + toneOf(s) + '">' + s + "</span>";
    }).join(" ");
  }

  /* ---------- 7. Petites aides d'interface ---------- */

  let toastTimer = null;

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  const timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers.length = 0; }

  function el(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }

  function bar(pct) {
    return '<div class="progress"><i style="width:' + pct + '%"></i></div>';
  }

  /* ---------- 8. Routeur ---------- */

  const app = $("#app");
  const routes = {};

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  window.addEventListener("hashchange", render);

  function render() {
    clearTimers();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    window.__flashAnswer = null;
    window.__sprintAnswer = null;

    if (!AUTH || !AUTH.ready()) {
      app.innerHTML = '<div class="auth-loading"><span class="spinner"></span>Chargement…</div>';
      return;
    }

    updateChrome();

    if (!AUTH.user()) {
      return renderAuthGate();
    }

    const parts = (location.hash || "#/").replace(/^#\//, "").split("/");
    let name = parts[0] || "home";
    if (name === "auth") name = "home";

    document.querySelectorAll(".nav-btn").forEach(function (b) {
      const r = b.dataset.route.replace(/^#\//, "") || "home";
      b.classList.toggle("active", r === name || (r === "games" && name === "games"));
    });

    let view = routes[name] || routes.home;
    view(parts);
    refreshBadge();
  }

  /* ---------- 9. Accueil ---------- */

  routes.home = function () {
    const learned = learnedCount();
    const doneDays = [];
    for (let d = 1; d <= DAY_COUNT; d++) if (dayProgress(d).learned === PER_DAY) doneDays.push(d);
    const due = dueWords().length;
    const next = nextDay();
    const pct = Math.round(learned / TOTAL * 100);
    const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    const grammarDone = Object.keys(state.grammar || {}).filter(function (k) { return state.grammar[k] && state.grammar[k].best >= 60; }).length;
    const readingsDone = Object.keys(state.readings || {}).length;

    let chips = "";
    for (let d = 1; d <= DAY_COUNT; d++) {
      const p = dayProgress(d);
      const cls = p.learned === PER_DAY ? "done" : (d === next ? "current" : "");
      chips += '<button class="day-chip ' + cls + '" data-act="open-day" data-day="' + d + '" title="Jour ' + d + ' · ' + p.pct + '%">' + d + "</button>";
    }

    const plan = [
      { icon: "📋", title: "Les 20 mots", sub: dayProgress(next).learned + "/20 vus", href: "#/day/" + next + "/list", done: dayProgress(next).learned > 0 },
      { icon: "🧠", title: "Mémoriser", sub: "Méthode en 25 min", href: "#/day/" + next + "/learn", done: false },
      { icon: "🏋️", title: "S'exercer", sub: "6 types d'exercices", href: "#/day/" + next + "/ex", done: false },
      { icon: "✍️", title: "Écrire", sub: "Produire ses phrases", href: "#/day/" + next + "/write", done: false },
    ];

    app.innerHTML =
      '<section class="hero">' +
      '<div class="hero-main">' +
      '<p class="hero-kicker">' + esc(today) + " · Jour " + next + " / 25</p>" +
      "<h2>Bonjour " + esc(userName()) + " 👋</h2>" +
      '<p class="hero-lead">Votre professeur de chinois personnel : 500 mots, 12 leçons de grammaire, 6 lectures et des exercices adaptés à vos erreurs.</p>' +
      '<div class="hero-actions">' +
      '<button class="btn" data-act="open-day" data-day="' + next + '">Continuer · jour ' + next + "</button>" +
      '<button class="btn btn-ghost" data-act="go" data-href="#/teacher">Parler au professeur</button>' +
      "</div></div>" +
      '<div class="hero-ring" style="--pct:' + pct + '"><div class="ring-inner"><strong>' + pct + '%</strong><span>' + learned + " / " + TOTAL + " mots</span></div></div>" +
      "</section>" +

      '<div class="plan-strip">' +
      plan.map(function (p) {
        return '<button class="plan-card' + (p.done ? " done" : "") + '" data-act="go" data-href="' + p.href + '">' +
          '<span class="plan-icon">' + p.icon + "</span><div><strong>" + p.title + "</strong><small>" + p.sub + "</small></div>" +
          '<span class="plan-check">' + (p.done ? "✓" : "→") + "</span></button>";
      }).join("") +
      "</div>" +

      '<div class="stats-row compact">' +
      '<div class="stat"><div class="stat-value">' + learned + '</div><div class="stat-label">mots rencontrés</div></div>' +
      '<div class="stat"><div class="stat-value">' + due + '</div><div class="stat-label">à réviser</div></div>' +
      '<div class="stat"><div class="stat-value">' + grammarDone + '/12</div><div class="stat-label">leçons réussies</div></div>' +
      '<div class="stat"><div class="stat-value">' + state.streak.count + '</div><div class="stat-label">jours d\'affilée</div></div>' +
      "</div>" +

      '<p class="section-title">Vos outils</p>' +
      '<div class="module-grid">' +
      '<button class="module-card" data-act="go" data-href="#/grammar"><span class="module-icon">📐</span><h3>Grammaire</h3><p>12 leçons expliquées + exercices interactifs.</p><em>' + grammarDone + "/12 terminées</em></button>" +
      '<button class="module-card" data-act="go" data-href="#/reading"><span class="module-icon">📖</span><h3>Lecture</h3><p>6 textes construits avec les 500 mots, questions et étude.</p><em>' + readingsDone + "/" + READINGS.length + " étudiés</em></button>" +
      '<button class="module-card" data-act="go" data-href="#/teacher"><span class="module-icon">🎓</span><h3>Professeur</h3><p>Posez vos questions, obtenez un plan et des mini-tests.</p><em>hors ligne + IA optionnelle</em></button>' +
      '<button class="module-card" data-act="go" data-href="#/robot"><span class="module-icon">🤖</span><h3>Robot</h3><p>Il prononce, vous choisissez le bon caractère ou le bon ton.</p><em>écoute active</em></button>' +
      '<button class="module-card" data-act="go" data-href="#/games"><span class="module-icon">🎮</span><h3>Jeux</h3><p>Memory, Flash et Sprint pour ancrer sans effort.</p><em>3 jeux</em></button>' +
      '<button class="module-card" data-act="go" data-href="#/fun"><span class="module-icon">🏮</span><h3>Détente</h3><p>Culture, virelangues et devinettes chinoises.</p><em>pause culturelle</em></button>' +
      "</div>" +

      '<p class="section-title">Programme des 25 jours</p>' +
      '<p class="page-sub" style="margin-bottom:10px">20 mots par jour, du mot n°1 au mot n°500. Cliquez sur un jour pour reprendre.</p>' +
      '<div class="day-strip">' + chips + "</div>" +
      '<p class="footer-note">Progression enregistrée dans ce navigateur · export depuis « Progrès » · compte ' + esc(AUTH && AUTH.mode && AUTH.mode() === "supabase" ? "en ligne" : "local (démo)") + ".</p>";
  };

  /* ---------- 10. Page méthode ---------- */

  routes.method = function () {
    app.innerHTML =
      '<h2 class="page-title">Comment mémoriser 20 mots par jour</h2>' +
      '<p class="page-sub">La méthode tient en 25 minutes par jour. Elle marche parce qu\'elle combine quatre choses : écouter, se tester, écrire, réviser au bon moment.</p>' +

      '<div class="guide-grid">' +
      '<div class="guide-step"><span class="n">1</span><h3>Écouter et répéter (5 min)</h3>' +
      '<p>Clique sur 🔊 pour chaque mot. Répète à voix haute <strong>trois fois</strong> en exagérant les tons : le ton fait partie du mot, pas de la décoration.</p></div>' +

      '<div class="guide-step"><span class="n">2</span><h3>Faire des indices (5 min)</h3>' +
      '<p>Pour chaque mot, fabrique une image mentale ou une histoire avec le français. Exemple : 搬家 (déménager) = « ban (déménageur) + jia (maison) : le camion quitte la maison ».</p></div>' +

      '<div class="guide-step"><span class="n">3</span><h3>Se tester sans regarder (5 min)</h3>' +
      '<p>Dans la liste, active « Masquer les réponses » : tu vois le caractère, tu dois retrouver le pinyin et le sens. Si tu bloques plus de 2 secondes, ce n\'est pas su.</p></div>' +

      '<div class="guide-step"><span class="n">4</span><h3>Écrire (5 min)</h3>' +
      '<p>Recopie chaque mot trois fois sur papier, puis utilise l\'atelier d\'écriture : compose 3 phrases avec au moins 5 mots du jour. Écrire force le cerveau à récupérer le mot, pas seulement à le reconnaître.</p></div>' +

      '<div class="guide-step"><span class="n">5</span><h3>Réviser au bon moment (5 min)</h3>' +
      '<p>Reviens sur les mots <strong>le lendemain</strong>, puis à J+3, J+7, J+15. L\'onglet « Révision » te propose automatiquement les mots dus : c\'est la répétition espacée.</p></div>' +

      '<div class="guide-step"><span class="n">6</span><h3>Jouer pour ancrer</h3>' +
      '<p>Les jeux (Memory, Sprint, Flash) ne servent pas à « s\'amuser » : ils créent des rappels rapides et fréquents, exactement ce qui fixe la mémoire à long terme.</p></div>' +
      "</div>" +

      '<div class="card" style="margin-top:18px"><h3 style="font-size:16px;margin-bottom:10px">Les tons, une fois pour toutes</h3>' +
      '<p style="font-size:14px;color:var(--ink-soft)">Le pinyin est coloré dans toute l\'application :</p>' +
      '<ul class="rule-list">' +
      '<li><span class="py-tone1">mā</span> ton 1 — voix haute et plate (comme une note tenue)</li>' +
      '<li><span class="py-tone2">má</span> ton 2 — la voix monte (comme une question)</li>' +
      '<li><span class="py-tone3">mǎ</span> ton 3 — descend puis remonte (le plus long)</li>' +
      '<li><span class="py-tone4">mà</span> ton 4 — tombe net, comme un ordre</li>' +
      '<li><span class="py-tone0">ma</span> ton neutre — court et léger</li>' +
      "</ul>" +
      '<p style="font-size:13.5px;color:var(--ink-soft);margin-top:10px">Astuce : le ton 3 est celui qui prend le plus de temps. Si tu prononces 买 (mǎi, acheter) trop vite, un Chinois entend 卖 (mài, vendre).</p></div>' +

      '<div class="card"><h3 style="font-size:16px;margin-bottom:10px">Trois règles qui font gagner du temps</h3>' +
      '<ol class="rule-list">' +
      "<li><strong>Un mot = une phrase.</strong> N\'apprends jamais un mot seul : apprends 搬家 avec « 我要搬家了 » (je vais déménager).</li>" +
      "<li><strong>Reconnaître ≠ savoir.</strong> Si tu ne peux pas produire le mot sans regarder, tu ne le sais pas encore.</li>" +
      "<li><strong>Peu mais tous les jours.</strong> 20 mots par jour pendant 25 jours bat 200 mots un seul dimanche.</li>" +
      "</ol></div>" +

      '<div style="margin-top:18px"><button class="btn" data-act="go" data-href="#/">Retour au programme</button></div>';
  };

  /* ---------- 10b. Fiche imprimable / export CSV ---------- */

  routes.print = function () {
    let html = "";
    for (let d = 1; d <= DAY_COUNT; d++) {
      const ws = wordsOfDay(d);
      html += '<section class="print-day"><h3>Jour ' + d + " · mots " + ((d - 1) * PER_DAY + 1) + "–" + (d * PER_DAY) + "</h3>" +
        '<table class="print-table"><thead><tr><th>N°</th><th>Caractères</th><th>Pinyin</th><th>Français</th></tr></thead><tbody>' +
        ws.map(function (w, k) {
          return "<tr><td>" + ((d - 1) * PER_DAY + k + 1) + "</td><td class=\"pt-zh\">" + w.zh + "</td><td>" + w.py + "</td><td>" + w.fr + "</td></tr>";
        }).join("") + "</tbody></table></section>";
    }

    app.innerHTML = '<div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">' +
      '<button class="btn" data-act="print">Imprimer / enregistrer en PDF</button>' +
      '<button class="btn btn-ghost" data-act="csv">Télécharger la liste (.csv)</button>' +
      '<button class="btn btn-ghost" data-act="go" data-href="#/">Retour</button></div>' +
      '<h2 class="page-title">Fiche des 500 mots</h2>' +
      '<p class="page-sub">Les 500 mots du programme, dans l\'ordre des 25 jours. Imprimez la page (ou « Enregistrer en PDF ») pour réviser sans écran.</p>' +
      '<div class="print-wrap">' + html + "</div>";
  };

  /* ---------- 11. Vue d'un jour ---------- */

  routes.day = function (parts) {
    const d = Math.max(1, Math.min(DAY_COUNT, parseInt(parts[1], 10) || 1));
    const tab = parts[2] || "list";
    const p = dayProgress(d);
    const ws = wordsOfDay(d);

    let body = "";

    if (tab === "list") {
      body +=
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">' +
        '<button class="btn btn-ghost btn-sm" data-act="toggle-hide">' + (state.settings.hideAnswers ? "Afficher les réponses" : "Masquer les réponses") + "</button>" +
        '<span class="reveal-hint">Astuce : masque, devine, puis clique 🔊 pour vérifier.</span>' +
        "</div>" +
        '<div class="word-list' + (state.settings.hideAnswers ? " hidden-answer" : "") + '">' +
        ws.map(function (w) {
          const s = status(w.id);
          return '<div class="word-row' + (s.lvl >= 1 ? " known" : "") + '">' +
            '<div class="word-zh">' + w.zh + "</div>" +
            '<div class="word-py">' + py(w.py) + "</div>" +
            '<div class="word-fr">' + w.fr + "</div>" +
            '<div class="word-actions">' +
            '<button class="audio-btn" data-act="speak" data-text="' + w.zh + '" title="Écouter">🔊</button>' +
            '<button class="audio-btn" data-act="known" data-id="' + w.id + '" title="Je le sais">✓</button>' +
            "</div></div>";
        }).join("") +
        "</div>" +
        '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">' +
        '<button class="btn" data-act="go" data-href="#/day/' + d + '/ex/qcm-py">Passer aux exercices</button>' +
        '<button class="btn btn-ghost" data-act="go" data-href="#/day/' + d + '/write">Atelier d\'écriture</button>' +
        "</div>";
    }

    if (tab === "learn") {
      body +=
        '<div class="card"><h3 style="font-size:16px;margin-bottom:8px">Séance de mémorisation · 25 minutes</h3>' +
        '<ol class="rule-list">' +
        "<li><strong>5 min — écoute :</strong> clique sur 🔊 pour les 20 mots, répète trois fois chaque mot.</li>" +
        "<li><strong>5 min — images :</strong> invente un lien entre le son et le sens (voir la page Méthode).</li>" +
        "<li><strong>5 min — test :</strong> retourne à la liste, masque les réponses, retrouve pinyin + sens.</li>" +
        "<li><strong>5 min — écriture :</strong> recopie 3 fois chaque mot, puis compose 3 phrases dans l'atelier.</li>" +
        "<li><strong>5 min — ancrage :</strong> termine par un jeu (Memory ou Sprint) pour récupérer les mots sous pression.</li>" +
        "</ol></div>" +
        '<div class="word-list" style="margin-top:14px">' + ws.map(function (w) {
          return '<div class="word-row"><div class="word-zh">' + w.zh + "</div>" +
            '<div class="word-py">' + py(w.py) + "</div>" +
            '<div class="word-fr">' + w.fr + "</div>" +
            '<div class="word-actions"><button class="audio-btn" data-act="speak" data-text="' + w.zh + '">🔊</button></div></div>';
        }).join("") + "</div>";
    }

    if (tab === "ex") {
      const mode = parts[3] || "";
      if (mode) return startExercise(mode, d);
      body +=
        '<div class="exercise-grid">' +
        exerciseCard("match-py", "🔗", "Paires caractère ↔ pinyin", "Associe chaque caractère à sa prononciation.") +
        exerciseCard("match-fr", "🔗", "Paires caractère ↔ français", "Associe chaque caractère à sa traduction.") +
        exerciseCard("qcm-py", "❓", "QCM : quel pinyin ?", "Un mot, quatre pinyins, une seule bonne réponse.") +
        exerciseCard("qcm-fr", "❓", "QCM : quel sens ?", "Un mot, quatre traductions françaises.") +
        exerciseCard("build", "🧩", "Construire le mot", "Des caractères en désordre : remets le mot dans l'ordre.") +
        exerciseCard("listen", "👂", "Écouter et choisir", "L'application prononce un mot, choisis les bons caractères.") +
        "</div>" +
        '<div style="margin-top:18px"><button class="btn btn-ghost" data-act="go" data-href="#/day/' + d + '/write">Atelier d\'écriture →</button></div>';
    }

    if (tab === "write") {
      return renderWrite(d);
    }

    app.innerHTML =
      '<div class="day-header"><div><h2>Jour ' + d + "</h2><p>" + p.learned + " / " + PER_DAY + " mots vus · " + p.pct + " % du jour</p></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-ghost btn-sm" data-act="day-prev" data-day="' + d + '">← Jour précédent</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="day-next" data-day="' + d + '">Jour suivant →</button>' +
      "</div></div>" +
      bar(p.pct) +
      '<div class="tabs">' +
      tabBtn(d, "list", "📋 Liste des 20 mots") +
      tabBtn(d, "learn", "🧠 Mémoriser") +
      tabBtn(d, "ex", "🏋️ Exercices") +
      tabBtn(d, "write", "✍️ Écrire") +
      "</div>" + body;
  };

  function tabBtn(d, key, label) {
    const cur = location.hash.split("/")[2] || "list";
    const active = cur === key ? " active" : "";
    return '<button class="tab' + active + '" data-act="go" data-href="#/day/' + d + "/" + key + '">' + label + "</button>";
  }

  function exerciseCard(mode, icon, title, desc) {
    const d = parseInt(location.hash.split("/")[2], 10) || 1;
    return '<button class="exercise-card" data-act="go" data-href="#/day/' + d + '/ex/' + mode + '">' +
      '<span class="ex-icon">' + icon + "</span><h3>" + title + "</h3><p>" + desc + "</p></button>";
  }

  /* ---------- 12. Moteur d'exercices ---------- */

  let quiz = null;

  function startExercise(mode, d) {
    const ws = wordsOfDay(d);
    if (mode.indexOf("match") === 0) return startMatch(mode === "match-py" ? "py" : "fr", d);
    if (mode === "qcm-py" || mode === "qcm-fr") return startQcm(mode, sample(ws, 12), d);
    if (mode === "build") return startQcm("build", sample(ws, 8), d);
    if (mode === "listen") return startQcm("listen", sample(ws, 8), d);
    routes.day(["day", String(d), "ex"]);
  }

  function startQcm(mode, items, d, back) {
    quiz = { mode: mode, items: items, i: 0, correct: 0, wrong: [], d: d, answered: false, pool: wordsOfDay(d), back: back || ("#/day/" + d) };
    renderQuiz();
  }

  function optionsFor(mode, target) {
    const field = mode === "qcm-py" ? "py" : "fr";
    const pool = mode === "qcm-fr"
      ? quizPool()
      : quiz.pool;
    const others = sample(pool.filter(function (w) { return w[field] !== target[field]; }), 3);
    return shuffle([target].concat(others));
  }

  function quizPool() {
    // pour les traductions, piocher dans tout le programme pour éviter les doublons trop proches
    return WORDS;
  }

  function renderQuiz() {
    const q = quiz.items[quiz.i];
    const total = quiz.items.length;
    let prompt = "";
    let question = "";
    let body = "";

    if (quiz.mode === "qcm-py") {
      prompt = '<div class="quiz-prompt-zh">' + q.zh + "</div>";
      question = "Quel est le pinyin correct ?";
      const opts = optionsFor("qcm-py", q);
      body = opts.map(function (o) { return '<button class="option" data-act="answer" data-ok="' + (o.id === q.id) + '" data-id="' + o.id + '">' + py(o.py) + "</button>"; }).join("");
    }

    if (quiz.mode === "qcm-fr") {
      prompt = '<div class="quiz-prompt-zh">' + q.zh + '</div><div class="quiz-prompt-py">' + py(q.py) + "</div>";
      question = "Quelle est la traduction ?";
      const opts = optionsFor("qcm-fr", q);
      body = opts.map(function (o) { return '<button class="option" data-act="answer" data-ok="' + (o.id === q.id) + '" data-id="' + o.id + '">' + o.fr + "</button>"; }).join("");
    }

    if (quiz.mode === "build") {
      quiz.slots = q.zh.split("").map(function () { return ""; });
      quiz.bank = buildBank(q);
      prompt = '<div class="quiz-prompt-py">' + py(q.py) + '</div><div class="quiz-question">' + q.fr + "</div>";
      question = "Remets les caractères dans l'ordre :";
      body = buildMarkup();
    }

    if (quiz.mode === "listen") {
      prompt = '<div style="font-size:44px">🔊</div>';
      question = "Écoute, puis choisis le mot prononcé.";
      const opts = shuffle([q].concat(sample(quiz.pool.filter(function (w) { return w.id !== q.id; }), 3)));
      body = opts.map(function (o) { return '<button class="option" data-act="answer" data-ok="' + (o.id === q.id) + '" data-id="' + o.id + '"><span style="font-family:\'Noto Sans SC\',\'Microsoft YaHei\',sans-serif;font-size:22px">' + o.zh + "</span></button>"; }).join("");
      later(function () { speak(q.zh); }, 250);
    }

    app.innerHTML =
      '<div class="quiz-card">' +
      '<div class="quiz-progress">' + (quiz.i + 1) + " / " + total + " · score " + quiz.correct + "</div>" +
      bar(Math.round(quiz.i / total * 100)) +
      prompt +
      '<div class="quiz-question">' + question + "</div>" +
      (quiz.mode === "build" ? body : '<div class="options">' + body + "</div>") +
      '<div class="feedback" id="fb"></div>' +
      '<div class="quiz-footer">' +
      (quiz.mode === "listen" ? '<button class="btn btn-ghost btn-sm" data-act="speak" data-text="' + q.zh + '">Réécouter 🔊</button>' : "") +
      '<button class="btn btn-ghost btn-sm" data-act="go" data-href="' + (quiz.back || ("#/day/" + quiz.d)) + '">Quitter</button>' +
      "</div></div>";
  }

  function buildBank(q) {
    const chars = q.zh.split("");
    const distract = new Set();
    while (distract.size < 4) {
      const w = quiz.pool[Math.floor(Math.random() * quiz.pool.length)];
      const c = w.zh.split("")[Math.floor(Math.random() * w.zh.length)];
      if (chars.indexOf(c) === -1) distract.add(c);
    }
    return shuffle(chars.concat(Array.from(distract)));
  }

  function buildMarkup() {
    const q = quiz.items[quiz.i];
    const slots = q.zh.split("").map(function (_, k) {
      return '<div class="slot' + (quiz.slots[k] ? " filled" : "") + '">' + (quiz.slots[k] || "") + "</div>";
    }).join("");

    const tiles = quiz.bank.map(function (c, idx) {
      return '<button class="char-tile" data-act="tile" data-idx="' + idx + '" data-char="' + c + '">' + c + "</button>";
    }).join("");

    return '<div class="build-slots">' + slots + "</div>" +
      '<div style="font-size:12.5px;color:var(--ink-soft)">Clique sur les caractères, dans l\'ordre.</div>' +
      '<div class="char-bank">' + tiles + "</div>" +
      '<div style="margin-top:14px"><button class="btn btn-ghost btn-sm" data-act="undo">Effacer le dernier</button></div>';
  }

  function afterAnswer(ok, q) {
    quiz.answered = true;
    grade(q.id, ok);
    const fb = $("#fb");
    if (ok) {
      quiz.correct += 1;
      fb.className = "feedback ok";
      fb.textContent = "Correct ! " + q.zh + " · " + q.py + " · " + q.fr;
    } else {
      quiz.wrong.push(q);
      fb.className = "feedback no";
      fb.textContent = "La bonne réponse était : " + q.zh + " · " + q.py + " · " + q.fr;
    }
    later(function () {
      quiz.i += 1;
      quiz.answered = false;
      if (quiz.i >= quiz.items.length) return summary();
      renderQuiz();
    }, ok ? 800 : 1600);
  }

  function summary() {
    const total = quiz.items.length;
    const pct = Math.round(quiz.correct / total * 100);
    app.innerHTML =
      '<div class="quiz-card">' +
      '<div style="font-size:40px">' + (pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪") + "</div>" +
      '<h2 style="font-size:22px;margin:8px 0">' + quiz.correct + " / " + total + " (" + pct + " %)</h2>" +
      '<p style="color:var(--ink-soft);font-size:14px">' + (pct >= 80 ? "Très bon rythme : ces mots passent en révision à J+1." : "Refais la série : les erreurs reviennent demain automatiquement.") + "</p>" +
      (quiz.wrong.length ?
        '<div style="text-align:left;max-width:520px;margin:18px auto 0"><strong style="font-size:14px">À revoir :</strong>' +
        '<div class="word-list" style="margin-top:10px">' + quiz.wrong.map(function (w) {
          return '<div class="word-row"><div class="word-zh">' + w.zh + "</div>" +
            '<div class="word-py">' + py(w.py) + "</div><div class=\"word-fr\">" + w.fr + "</div>" +
            '<div class="word-actions"><button class="audio-btn" data-act="speak" data-text="' + w.zh + '">🔊</button></div></div>';
        }).join("") + "</div></div>" : "") +
      '<div class="quiz-footer" style="margin-top:22px">' +
      '<button class="btn" data-act="go" data-href="' + (quiz.back || ("#/day/" + quiz.d)) + '">Terminer</button>' +
      "</div></div>";
  }

  /* ---------- 13. Jeu des paires ---------- */

  let match = null;

  function startMatch(kind, d) {
    const ws = sample(wordsOfDay(d), 5);
    match = { kind: kind, d: d, left: ws, right: shuffle(ws), sel: null, done: 0, errors: 0, total: ws.length, locked: false, solvedLeft: {}, solvedRight: {} };
    renderMatch();
  }

  function renderMatch() {
    const left = match.left.map(function (w) {
      return '<button class="match-item zh' + (match.solvedLeft[w.id] ? " matched" : "") + (match.sel && match.sel.side === "L" && match.sel.id === w.id ? " selected" : "") + '"' +
        (match.solvedLeft[w.id] ? " disabled" : "") + ' data-act="pick" data-side="L" data-id="' + w.id + '">' + w.zh + "</button>";
    }).join("");

    const right = match.right.map(function (w) {
      const label = match.kind === "py" ? py(w.py) : w.fr;
      return '<button class="match-item' + (match.solvedRight[w.id] ? " matched" : "") + (match.sel && match.sel.side === "R" && match.sel.id === w.id ? " selected" : "") + '"' +
        (match.solvedRight[w.id] ? " disabled" : "") + ' data-act="pick" data-side="R" data-id="' + w.id + '">' + label + "</button>";
    }).join("");

    app.innerHTML =
      '<div class="day-header"><div><h2>Paires · jour ' + match.d + "</h2><p>" +
      (match.kind === "py" ? "Caractère ↔ pinyin" : "Caractère ↔ français") +
      " · " + match.done + " / " + match.total + " paires · " + match.errors + " erreur(s)</p></div>" +
      '<button class="btn btn-ghost btn-sm" data-act="go" data-href="#/day/' + match.d + '/ex">Autres exercices</button></div>' +
      '<div class="match-board"><div class="match-col">' + left + '</div><div class="match-col">' + right + "</div></div>" +
      '<div style="margin-top:20px;text-align:center"><button class="btn btn-ghost btn-sm" data-act="go" data-href="#/day/' + match.d + '">Retour au jour</button></div>';
  }

  function pick(side, id) {
    if (match.locked) return;
    if (side === "L" && match.solvedLeft[id]) return;
    if (side === "R" && match.solvedRight[id]) return;

    if (!match.sel) { match.sel = { side: side, id: id }; return renderMatch(); }
    if (match.sel.side === side && match.sel.id === id) { match.sel = null; return renderMatch(); }

    if (match.sel.side === side) { match.sel = { side: side, id: id }; return renderMatch(); }

    const a = match.sel;
    const b = { side: side, id: id };
    if (a.id === b.id) {
      match.solvedLeft[a.id] = true; match.solvedRight[a.id] = true;
      match.done += 1;
      match.sel = null;
      grade(a.id, true);
      if (match.done === match.total) {
        renderMatch();
        later(function () { toast("Série terminée · " + match.errors + " erreur(s)"); }, 300);
        return;
      }
      return renderMatch();
    }

    match.errors += 1;
    match.locked = true;
    match.sel = null;
    renderMatch();
    const badL = a.side === "L" ? a.id : b.id;
    const badR = a.side === "R" ? a.id : b.id;
    document.querySelectorAll('[data-id="' + badL + '"]').forEach(function (n) { n.classList.add("error"); });
    document.querySelectorAll('[data-id="' + badR + '"]').forEach(function (n) { n.classList.add("error"); });
    later(function () { match.locked = false; renderMatch(); }, 700);
  }

  /* ---------- 14. Atelier d'écriture ---------- */

  let writeTimer = null;

  function renderWrite(d) {
    const ws = wordsOfDay(d);
    const text = state.texts[d] || "";

    app.innerHTML =
      '<div class="day-header"><div><h2>Atelier d\'écriture · jour ' + d + "</h2>" +
      "<p>Écris 3 phrases (80 caractères minimum) en utilisant au moins 5 mots du jour.</p></div>" +
      '<button class="btn btn-ghost btn-sm" data-act="go" data-href="#/day/' + d + '">Retour</button></div>' +
      '<div class="card"><textarea class="writer" id="writer" placeholder="Exemple : 我今天搬家，朋友们来帮助我。">' + esc(text) + "</textarea>" +
      '<div class="counter"><span id="wcount">0 caractère</span><span id="wused">0 / 20 mots utilisés</span></div>' +
      '<div class="chips" id="chips">' + ws.map(function (w) {
        return '<span class="chip" data-word="' + w.zh + '">' + w.zh + "</span>";
      }).join("") + "</div>" +
      '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn btn-ghost btn-sm" data-act="speak" data-text="' + ws.slice(0, 3).map(function (w) { return w.zh; }).join("。") + '">🔊 Écouter un modèle</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="write-sample">Voir une phrase modèle</button>' +
      "</div>" +
      '<p id="wsample" style="margin-top:12px;font-size:14px;color:var(--jade-dark);display:none"></p></div>' +
      '<div class="card"><h3 style="font-size:15px;margin-bottom:8px">Trois patrons de phrases à réutiliser</h3>' +
      '<ol class="rule-list">' +
      '<li>我 + verbe + 了 + objet — « j\'ai … » : 我买了三个苹果。</li>' +
      '<li>因为 … 所以 … — « parce que …, donc … » : 因为下雨，所以我没去。</li>' +
      '<li>虽然 … 但是 … — « bien que …, mais … » : 虽然很难，但是很有意思。</li>' +
      "</ol></div>";

    const ta = $("#writer");
    const update = function () {
      const v = ta.value;
      let chars = (v.match(/[\u4e00-\u9fa5]/g) || []).length;
      $("#wcount").textContent = chars + " caractères chinois · " + v.length + " signes";
      let used = 0;
      document.querySelectorAll(".chip").forEach(function (c) {
        const on = v.indexOf(c.dataset.word) !== -1;
        c.classList.toggle("used", on);
        if (on) used += 1;
      });
      $("#wused").textContent = used + " / " + ws.length + " mots utilisés";
      clearTimeout(writeTimer);
      writeTimer = setTimeout(function () {
        state.texts[d] = ta.value;
        save();
      }, 400);
    };
    ta.addEventListener("input", update);
    update();
  }

  /* ---------- 15. Révision espacée ---------- */

  routes.review = function () {
    const due = dueWords();
    if (!due.length) {
      app.innerHTML =
        '<h2 class="page-title">Révision</h2>' +
        '<p class="page-sub">Aucun mot dû pour aujourd\'hui. Continue le programme, les révisions apparaîtront demain.</p>' +
        '<div class="empty">Rien à réviser · reviens demain 🌱</div>' +
        '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">' +
        '<button class="btn" data-act="go" data-href="#/day/' + nextDay() + '">Continuer le jour ' + nextDay() + "</button>" +
        '<button class="btn btn-ghost" data-act="go" data-href="#/games">Jouer plutôt</button></div>';
      return;
    }

    app.innerHTML =
      '<h2 class="page-title">Révision espacée</h2>' +
      '<p class="page-sub">' + due.length + " mot(s) arrivé(s) à échéance. Un sans-faute fait passer le mot à l\'intervalle suivant." +
      "</p>" +
      '<div class="word-list">' + due.slice(0, 40).map(function (w) {
        return '<div class="word-row"><div class="word-zh">' + w.zh + "</div>" +
          '<div class="word-py">' + py(w.py) + "</div>" +
          '<div class="word-fr">' + w.fr + "</div>" +
          '<div class="word-actions"><button class="audio-btn" data-act="speak" data-text="' + w.zh + '">🔊</button></div></div>';
      }).join("") + "</div>" +
      '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn" data-act="review-start">Réviser en QCM</button>' +
      '<button class="btn btn-ghost" data-act="go" data-href="#/">Accueil</button></div>';
  };

  /* ---------- 16. Jeux ---------- */

  routes.games = function (parts) {
    const sub = parts && parts[1];
    if (sub === "memory") return routes.memory();
    if (sub === "flash") return routes.flash();
    if (sub === "sprint") return routes.sprint();

    app.innerHTML =
      '<h2 class="page-title">Jeux</h2>' +
      '<p class="page-sub">Trois jeux courts pour récupérer les mots sans effort apparent. Idéal en fin de séance ou dans les transports.</p>' +
      '<div class="exercise-grid">' +
      '<button class="exercise-card" data-act="go" data-href="#/games/memory"><span class="ex-icon">🃏</span><h3>Memory</h3><p>Retourne les cartes et associe caractère et pinyin. 8 paires.</p></button>' +
      '<button class="exercise-card" data-act="go" data-href="#/games/flash"><span class="ex-icon">⚡</span><h3>Flash</h3><p>Le mot apparaît 2 secondes, puis disparaît : retrouve le sens.</p></button>' +
      '<button class="exercise-card" data-act="go" data-href="#/games/sprint"><span class="ex-icon">⏱️</span><h3>Sprint 60 s</h3><p>Un maximum de QCM en une minute. Score et meilleur record.</p></button>' +
      "</div>";
  };

  routes.memory = function () {
    const pool = learnedCount() >= 40 ? WORDS.filter(function (w) { return status(w.id).lvl >= 1; }) : wordsOfDay(nextDay());
    const pairs = sample(pool, 8);
    const deck = shuffle(pairs.map(function (w) {
      return [{ key: w.id, kind: "zh", word: w }, { key: w.id, kind: "py", word: w }];
    }).reduce(function (a, b) { return a.concat(b); }, []));

    let open = [];
    let solved = 0;
    let tries = 0;
    let lock = false;
    const myHash = location.hash;

    function draw() {
      if (location.hash !== myHash) return;
      app.innerHTML =
        '<div class="day-header"><div><h2>Memory</h2><p>8 paires · ' + solved + " / 8 trouvées · " + tries + " essais</p></div>" +
        '<button class="btn btn-ghost btn-sm" data-act="go" data-href="#/games">Autres jeux</button></div>' +
        '<div class="memory-grid">' + deck.map(function (c, i) {
          const shown = open.indexOf(i) !== -1 || c.done;
          const content = shown ? (c.kind === "zh" ? '<span style="font-size:28px;font-family:\'Noto Sans SC\',\'Microsoft YaHei\',sans-serif">' + c.word.zh + "</span>" : py(c.word.py)) : "?";
          return '<button class="memory-card' + (shown ? " open" : " hidden") + (c.done ? " done" : "") + '" data-act="flip" data-i="' + i + '">' + content + "</button>";
        }).join("") + "</div>" +
        (solved === 8 ? '<div style="text-align:center;margin-top:22px"><div style="font-size:36px">🎉</div><p>Terminé en ' + tries + " essais.</p></div>" : "");

      document.querySelectorAll(".memory-card").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const i = parseInt(btn.dataset.i, 10);
          if (lock || deck[i].done || open.indexOf(i) !== -1) return;
          open.push(i);
          if (open.length === 2) {
            tries += 1;
            const a = deck[open[0]], b = deck[open[1]];
            if (a.key === b.key) {
              a.done = b.done = true;
              solved += 1;
              grade(a.key, true);
              open = [];
              draw();
            } else {
              lock = true;
              draw();
              setTimeout(function () { open = []; lock = false; draw(); }, 900);
            }
          } else {
            draw();
          }
        });
      });
    }
    draw();
  };

  routes.flash = function () {
    const pool = learnedCount() >= 40 ? WORDS.filter(function (w) { return status(w.id).lvl >= 1; }) : wordsOfDay(nextDay());
    let items = sample(pool, 10);
    let i = 0, score = 0, phase = "show", answered = false;

    function draw() {
      const q = items[i];
      if (!q) return end();
      if (phase === "show") {
        app.innerHTML =
          '<div class="quiz-card"><div class="quiz-progress">' + (i + 1) + " / " + items.length + " · score " + score + "</div>" +
          '<div class="quiz-prompt-zh" style="font-size:64px">' + q.zh + "</div>" +
          '<div class="quiz-prompt-py">' + py(q.py) + "</div>" +
          '<p style="margin-top:14px;color:var(--ink-soft);font-size:13px">Mémorise…</p></div>';
        later(function () { phase = "ask"; draw(); }, 2000);
      } else {
        const opts = shuffle([q].concat(sample(pool.filter(function (w) { return w.id !== q.id; }), 3)));
        app.innerHTML =
          '<div class="quiz-card"><div class="quiz-progress">' + (i + 1) + " / " + items.length + " · score " + score + "</div>" +
          '<div class="quiz-prompt-zh" style="font-size:26px;color:var(--ink-soft)">?</div>' +
          '<div class="quiz-question">Quel était le sens du mot ?</div>' +
          '<div class="options">' + opts.map(function (o) {
            return '<button class="option" data-act="flash-answer" data-ok="' + (o.id === q.id) + '" data-id="' + o.id + '">' + o.fr + "</button>";
          }).join("") + "</div>" +
          '<div class="feedback" id="fb"></div>' +
          '<div class="quiz-footer"><button class="btn btn-ghost btn-sm" data-act="go" data-href="#/games">Arrêter</button></div></div>';
        flashQ = q;
      }
    }

    let flashQ = null;

    function answer(ok) {
      if (answered) return;
      answered = true;
      if (ok) score += 1;
      grade(flashQ.id, ok);
      const fb = $("#fb");
      fb.className = "feedback " + (ok ? "ok" : "no");
      fb.textContent = (ok ? "Oui ! " : "C'était : ") + flashQ.zh + " · " + flashQ.py + " · " + flashQ.fr;
      later(function () { i += 1; phase = "show"; answered = false; draw(); }, ok ? 700 : 1400);
    }

    function end() {
      app.innerHTML =
        '<div class="quiz-card"><div style="font-size:38px">⚡</div>' +
        '<h2 style="font-size:22px;margin:8px 0">' + score + " / " + items.length + "</h2>" +
        '<p style="color:var(--ink-soft);font-size:14px">Le Flash entraîne la reconnaissance rapide. Refais-le quand tu montes à 8/10.</p>' +
        '<div class="quiz-footer"><button class="btn" data-act="go" data-href="#/games">Autres jeux</button>' +
        '<button class="btn btn-ghost" data-act="go" data-href="#/games/flash">Rejouer</button></div></div>';
    }

    window.__flashAnswer = answer;
    draw();
  };

  routes.sprint = function () {
    const pool = WORDS;
    let score = 0, errors = 0, left = 60, running = true;
    let q = null, answered = false;

    function nextQ() {
      if (!running || !$("#sprint-question")) return;
      q = pool[Math.floor(Math.random() * pool.length)];
      const opts = shuffle([q].concat(sample(pool.filter(function (w) { return w.id !== q.id; }), 3)));
      answered = false;
      $("#sprint-question").innerHTML =
        '<div class="quiz-prompt-zh" style="font-size:44px">' + q.zh + "</div>" +
        '<div class="quiz-question">Choisis le pinyin</div>' +
        '<div class="options">' + opts.map(function (o) {
          return '<button class="option" data-act="sprint-answer" data-ok="' + (o.id === q.id) + '" data-id="' + o.id + '">' + py(o.py) + "</button>";
        }).join("") + "</div>";
    }

    function tick() {
      const t = $("#sprint-time");
      if (!running || !t) return;
      left -= 1;
      t.textContent = left + " s";
      if (left <= 0) return finish();
      later(tick, 1000);
    }

    function finish() {
      running = false;
      const best = Math.max(score, Number(localStorage.getItem("hsk3_sprint_best") || 0));
      localStorage.setItem("hsk3_sprint_best", String(best));
      app.innerHTML =
        '<div class="quiz-card"><div style="font-size:38px">⏱️</div>' +
        '<h2 style="font-size:22px;margin:8px 0">' + score + " points</h2>" +
        '<p style="color:var(--ink-soft);font-size:14px">' + errors + " erreur(s) · record : " + best + " points</p>" +
        '<div class="quiz-footer"><button class="btn" data-act="go" data-href="#/games/sprint">Rejouer</button>' +
        '<button class="btn btn-ghost" data-act="go" data-href="#/games">Autres jeux</button></div></div>';
    }

    app.innerHTML =
      '<div class="quiz-card"><div style="display:flex;justify-content:space-between;font-size:13px;color:var(--ink-soft)">' +
      "<span>Score : <strong id=\"sprint-score\">0</strong></span><span id=\"sprint-time\">" + left + " s</span></div>" +
      '<div id="sprint-question" style="margin-top:10px"></div>' +
      '<div class="feedback" id="fb"></div></div>';

    nextQ();
    later(tick, 1000);

    window.__sprintAnswer = function (ok, id) {
      if (!running || answered || !q) return;
      const scoreEl = $("#sprint-score");
      const fb = $("#fb");
      if (!scoreEl || !fb) return;
      answered = true;
      if (ok) { score += 1; grade(q.id, true); }
      else { errors += 1; grade(q.id, false); }
      scoreEl.textContent = score;
      fb.className = "feedback " + (ok ? "ok" : "no");
      fb.textContent = ok ? "✓" : "✗ " + q.zh + " · " + q.py;
      later(nextQ, ok ? 350 : 800);
    };
  };

  /* ---------- 17. Progrès ---------- */

  routes.stats = function () {
    const learned = learnedCount();
    const weak = WORDS.filter(function (w) { return status(w.id).wrong >= 2; })
      .sort(function (a, b) { return status(b.id).wrong - status(a.id).wrong; }).slice(0, 10);

    let perDay = "";
    for (let d = 1; d <= DAY_COUNT; d++) {
      const p = dayProgress(d);
      perDay += '<div class="stat-day"><div class="stat-day-top"><span>Jour ' + d + "</span><span>" + p.learned + "/20</span></div>" + bar(p.pct) + "</div>";
    }

    app.innerHTML =
      '<h2 class="page-title">Progrès</h2>' +
      '<p class="page-sub">' + learned + " mots rencontrés sur " + TOTAL + " · série actuelle : " + state.streak.count + " jour(s).</p>" +
      '<div class="stats-row">' +
      '<div class="stat"><div class="stat-value">' + learned + '</div><div class="stat-label">mots vus</div></div>' +
      '<div class="stat"><div class="stat-value">' + Math.round(learned / TOTAL * 100) + '%</div><div class="stat-label">du programme</div></div>' +
      '<div class="stat"><div class="stat-value">' + dueWords().length + '</div><div class="stat-label">à réviser</div></div>' +
      "</div>" +
      '<div class="card" style="margin-top:14px"><h3 style="font-size:15px;margin-bottom:12px">Jour par jour</h3><div class="stat-day-grid">' + perDay + "</div></div>" +
      (weak.length ? '<div class="card"><h3 style="font-size:15px;margin-bottom:10px">Les 10 mots les plus fragiles</h3>' +
        '<div class="word-list">' + weak.map(function (w) {
          return '<div class="word-row"><div class="word-zh">' + w.zh + "</div>" +
            '<div class="word-py">' + py(w.py) + "</div><div class=\"word-fr\">" + w.fr + '</div><div class="word-actions">' +
            '<button class="audio-btn" data-act="speak" data-text="' + w.zh + '">🔊</button></div></div>';
        }).join("") + "</div></div>" : "") +
      '<div class="card"><h3 style="font-size:15px;margin-bottom:10px">Sauvegarde</h3>' +
      '<p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 12px">Les progrès restent dans ce navigateur. Exporte un fichier pour les transférer ailleurs.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn btn-ghost btn-sm" data-act="export">Exporter (.json)</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="import">Importer</button>' +
      '<button class="btn btn-danger btn-sm" data-act="reset">Réinitialiser</button>' +
      "</div></div>";
  };

  /* ---------- 17b. Compte, authentification, sécurité ---------- */

  const authUI = { tab: "login", err: "", info: "", pending: null, busy: false };

  function updateChrome() {
    const chip = $("#user-chip");
    const av = $("#user-avatar");
    const u = AUTH && AUTH.user ? AUTH.user() : null;
    if (chip) chip.textContent = u ? (u.name || u.email.split("@")[0]) : "Se connecter";
    if (av) av.textContent = u ? (u.name || u.email || "?").charAt(0).toUpperCase() : "?";
  }

  function authNotice() {
    if (!AUTH) return "Service de comptes indisponible.";
    if (AUTH.mode() === "supabase") return "Compte en ligne : vérification par e-mail activée.";
    return "Mode démonstration local : aucun e-mail réel n'est envoyé. Configurez Supabase dans js/config.js pour activer la vérification par e-mail.";
  }

  function renderAuthGate() {
    let body = "";

    if (authUI.pending) {
      body =
        '<div class="auth-pending">' +
        '<div class="auth-big">📧</div>' +
        "<h2>Vérifiez votre adresse</h2>" +
        "<p>Un message de confirmation a été préparé pour <strong>" + esc(authUI.pending.email) + "</strong>.</p>" +
        (authUI.pending.demo
          ? '<div class="demo-code"><span>Mode démo — code de vérification</span><strong>' + esc(authUI.pending.code) + "</strong><small>Aucun e-mail n'est envoyé hors ligne. Ce code simule le lien de confirmation.</small></div>" +
            '<form id="verify-form" class="auth-form"><label>Code reçu<input id="auth-code" inputmode="numeric" autocomplete="one-time-code" placeholder="6 chiffres" required></label>' +
            '<button class="btn auth-submit" type="submit">Confirmer mon compte</button></form>'
          : '<p class="auth-hint">Ouvrez le lien dans l\'e-mail, puis revenez ici : votre session sera reconnue automatiquement.</p>' +
            '<button class="btn auth-submit" data-act="auth-check">J\'ai confirmé, actualiser</button>') +
        '<div class="auth-links"><button class="linklike" data-act="auth-resend">Renvoyer le message</button>' +
        '<button class="linklike" data-act="auth-back">Changer d\'adresse</button></div>' +
        (authUI.info ? '<p class="auth-ok">' + esc(authUI.info) + "</p>" : "") +
        (authUI.err ? '<p class="auth-error">' + esc(authUI.err) + "</p>" : "") +
        "</div>";
    } else {
      const login = authUI.tab === "login";
      body =
        '<div class="auth-tabs"><button class="' + (login ? "active" : "") + '" data-act="auth-tab" data-tab="login">Connexion</button>' +
        '<button class="' + (!login ? "active" : "") + '" data-act="auth-tab" data-tab="signup">Inscription</button></div>' +
        "<h2>" + (login ? "Bon retour parmi nous" : "Créer votre compte") + "</h2>" +
        '<p class="auth-sub">' + (login ? "Retrouvez votre session et vos cours." : "L'accès à l'application est réservé aux personnes inscrites.") + "</p>" +
        '<form id="auth-form" class="auth-form" data-kind="' + authUI.tab + '">' +
        (!login ? '<label>Prénom ou pseudo<input id="auth-name" maxlength="40" autocomplete="nickname" placeholder="Ex. Mei" required></label>' : "") +
        '<label>Adresse e-mail<input id="auth-email" type="email" maxlength="254" autocomplete="email" placeholder="vous@exemple.com" required></label>' +
        '<label>Mot de passe<input id="auth-pass" type="password" maxlength="128" autocomplete="' + (login ? "current-password" : "new-password") + '" placeholder="8 caractères minimum" minlength="8" required></label>' +
        (!login ? '<label>Confirmer le mot de passe<input id="auth-pass2" type="password" maxlength="128" autocomplete="new-password" placeholder="Retapez le mot de passe" minlength="8" required></label>' : "") +
        '<button class="btn auth-submit" type="submit"' + (authUI.busy ? " disabled" : "") + ">" + (authUI.busy ? "Patientez…" : login ? "Se connecter" : "Créer mon compte") + "</button>" +
        "</form>" +
        (authUI.err ? '<p class="auth-error">' + esc(authUI.err) + "</p>" : "") +
        '<div class="auth-links">' + (login ? '<button class="linklike" data-act="auth-reset">Mot de passe oublié ?</button>' : "") +
        '<span class="auth-secure">🔒 Connexion chiffrée · données locales protégées</span></div>';
    }

    app.innerHTML =
      '<div class="auth-wrap">' +
      '<div class="auth-card"><div class="auth-brand"><span class="brand-hanzi">汉</span><div><strong>HSK 3 · 500 mots</strong><small>Votre professeur de chinois</small></div></div>' + body + "</div>" +
      '<aside class="auth-side">' +
      '<h3>Un programme complet, pas une simple liste</h3>' +
      '<ul><li>500 mots · 25 jours · 20 mots par jour</li><li>12 leçons de grammaire avec exercices</li><li>6 textes de lecture et leur étude détaillée</li><li>Robot d\'écoute, jeux et révisions espacées</li><li>Professeur qui explique et génère des tests</li><li>Progression enregistrée et reprise sur cet appareil</li></ul>' +
      '<p class="auth-note">' + esc(authNotice()) + "</p>" +
      "</aside></div>";

    const form = $("#auth-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        submitAuth(form.dataset.kind);
      });
    }
    const vf = $("#verify-form");
    if (vf) {
      vf.addEventListener("submit", function (e) {
        e.preventDefault();
        const code = $("#auth-code").value;
        AUTH.verifyLocal(authUI.pending.email, code).then(function (r) {
          if (r.error) { authUI.err = r.error; renderAuthGate(); return; }
          authUI.pending = null;
          go("#/");
          render();
          toast("Compte vérifié. Bienvenue !");
        });
      });
    }
  }

  async function submitAuth(kind) {
    const email = $("#auth-email").value;
    const pass = $("#auth-pass").value;
    const name = kind === "signup" ? $("#auth-name").value : "";
    authUI.err = "";
    authUI.info = "";

    if (kind === "signup") {
      const pass2 = $("#auth-pass2").value;
      if (pass !== pass2) { authUI.err = "Les deux mots de passe ne correspondent pas."; return renderAuthGate(); }
      authUI.busy = true;
      renderAuthGate();
      const r = await AUTH.signUp(email, pass, name);
      authUI.busy = false;
      if (r.error) { authUI.err = r.error; return renderAuthGate(); }
      authUI.pending = { email: r.email, demo: !!r.demo, code: r.code || "" };
      return renderAuthGate();
    }

    authUI.busy = true;
    renderAuthGate();
    const r = await AUTH.signIn(email, pass);
    authUI.busy = false;
    if (r.error) { authUI.err = r.error; return renderAuthGate(); }
    if (r.pending) {
      authUI.pending = { email: r.email, demo: !!r.demo, code: r.code || "" };
      authUI.info = r.message || "Compte non encore vérifié.";
      return renderAuthGate();
    }
    go("#/");
    render();
    toast("Connecté. Bon apprentissage !");
  }

  routes.account = function () {
    const u = AUTH.user();
    if (!u) return renderAuthGate();
    const cfg = window.HSK_PROF ? window.HSK_PROF.aiConfig() : {};
    const modeLabel = AUTH.mode() === "supabase" ? "Compte en ligne (Supabase)" : "Compte local (démonstration)";

    app.innerHTML =
      '<h2 class="page-title">Mon compte</h2>' +
      '<p class="page-sub">Identité, sécurité et réglages du professeur intelligent.</p>' +
      '<div class="account-grid">' +
      '<div class="card"><h3>Profil</h3>' +
      '<p><strong>' + esc(u.name || u.email.split("@")[0]) + "</strong><br><span class=\"muted\">" + esc(u.email) + "</span></p>" +
      '<p class="pill">' + esc(modeLabel) + "</p>" +
      '<p class="muted" style="font-size:13px">Les progrès sont stockés dans ce navigateur. Un compte en ligne permet de retrouver votre session sur cet appareil ; la synchronisation multi-appareils demande une base de données Supabase.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="export">Exporter mes progrès</button><button class="btn btn-danger btn-sm" data-act="auth-logout">Se déconnecter</button></div></div>' +

      '<div class="card"><h3>Professeur IA (optionnel)</h3>' +
      '<p class="muted" style="font-size:13px">Sans clé, le professeur fonctionne hors ligne avec les 12 leçons et les 500 mots. Avec une clé, il répond à des questions ouvertes. La clé reste dans ce navigateur et n\'est jamais publiée.</p>' +
      '<form id="ai-form" class="auth-form compact-form">' +
      '<label>Point d\'accès API<input id="ai-endpoint" value="' + esc(cfg.endpoint || "") + '" placeholder="https://api.openai.com/v1/chat/completions"></label>' +
      '<label>Modèle<input id="ai-model" value="' + esc(cfg.model || "gpt-4o-mini") + '"></label>' +
      '<label>Clé API<input id="ai-key" type="password" autocomplete="off" placeholder="' + (cfg.key ? "clé enregistrée — laisser vide pour conserver" : "sk-…") + '"></label>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-sm" type="submit">Enregistrer</button><button class="btn btn-ghost btn-sm" type="button" data-act="ai-clear">Effacer la clé</button></div>' +
      "</form>" +
      '<p class="muted" style="font-size:12.5px">Sécurité : n\'utilisez jamais une clé « service_role » ou administrateur dans une application front-end. Une clé API exposée dans un navigateur peut être lue par son propriétaire.</p></div>' +

      '<div class="card"><h3>Sécurité du compte</h3>' +
      '<ul class="rule-list"><li>Mot de passe : 8 caractères minimum, unique.</li><li>En ligne : confirmation par e-mail obligatoire avant l\'accès.</li><li>Local : code de vérification affiché à l\'écran (démo).</li><li>Ne partagez jamais votre code de vérification.</li><li>Les contenus tiers (IA) sont affichés comme du texte, jamais exécutés.</li></ul></div>' +
      "</div>";

    const f = $("#ai-form");
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      const endpoint = $("#ai-endpoint").value.trim();
      const model = $("#ai-model").value.trim();
      const key = $("#ai-key").value.trim();
      let cur = {};
      try { cur = JSON.parse(localStorage.getItem("hsk3_ai_cfg") || "{}"); } catch (err) { cur = {}; }
      cur.endpoint = endpoint;
      cur.model = model;
      if (key) cur.key = key;
      localStorage.setItem("hsk3_ai_cfg", JSON.stringify(cur));
      toast("Réglages IA enregistrés.");
      render();
    });
  };

  /* ---------- 17c. Grammaire ---------- */

  routes.grammar = function (parts) {
    const id = parts[1];
    const lesson = id ? GRAMMAR.filter(function (l) { return l.id === id; })[0] : null;
    if (!lesson) return renderGrammarList();

    if (parts[2] === "ex") return startGrammarQuiz(lesson);

    const g = state.grammar[lesson.id] || { best: 0, attempts: 0 };
    const idx = GRAMMAR.indexOf(lesson);
    const nextL = GRAMMAR[idx + 1];

    app.innerHTML =
      '<div class="lesson-head"><div><p class="kicker">Leçon ' + lesson.num + " / " + GRAMMAR.length + "</p><h2>" + esc(lesson.title) + "</h2><p>" + esc(lesson.goal) + "</p></div>" +
      '<div class="lesson-score"><strong>' + (g.best || 0) + '%</strong><span>meilleur score</span></div></div>' +

      '<div class="lesson-rules card"><h3>À retenir</h3><ul class="rule-list">' +
      lesson.rules.map(function (r) {
        if (r.zh) return "<li><b class=\"zh\">" + esc(r.zh) + "</b> <span class=\"py\">" + esc(r.py || "") + "</span> — " + esc(r.fr) + (r.note ? " <em>(" + esc(r.note) + ")</em>" : "") + "</li>";
        return "<li><b>" + esc(r.difference || "") + "</b> — " + esc(r.fr) + " <em>(" + esc(r.note || "") + ")</em></li>";
      }).join("") + "</ul></div>" +

      '<p class="section-title">Exemples</p>' +
      '<div class="example-grid">' + lesson.examples.map(function (e, i) {
        return '<div class="example-card"><div class="ex-zh">' + esc(e.zh) + "</div><div class=\"ex-py\">" + py(e.py) + "</div><div class=\"ex-fr\">" + esc(e.fr) + "</div>" +
          '<button class="audio-btn" data-act="speak" data-text="' + esc(e.zh) + '">🔊</button></div>';
      }).join("") + "</div>" +

      (lesson.tip ? '<p class="prof-tip card">💡 ' + esc(lesson.tip) + "</p>" : "") +
      '<div class="lesson-actions"><a class="btn" href="#/grammar/' + lesson.id + '/ex">Faire les ' + lesson.exercises.length + " exercices</a>" +
      (nextL ? '<a class="btn btn-ghost" href="#/grammar/' + nextL.id + '">Leçon suivante →</a>' : '<a class="btn btn-ghost" href="#/grammar">Toutes les leçons</a>') +
      '<a class="btn btn-ghost" href="#/teacher">Demander au professeur</a></div>';
  };

  function renderGrammarList() {
    let cards = "";
    GRAMMAR.forEach(function (l) {
      const g = state.grammar[l.id] || { best: 0 };
      cards += '<button class="grammar-card" data-act="go" data-href="#/grammar/' + l.id + '">' +
        '<span class="g-num">' + l.num + "</span>" +
        "<div><h3>" + esc(l.title) + "</h3><p>" + esc(l.goal) + "</p><small>" + l.exercises.length + " exercices · meilleur score " + (g.best || 0) + "%</small></div>" +
        '<span class="g-arrow">→</span></button>';
    });
    app.innerHTML =
      '<h2 class="page-title">Grammaire HSK 3</h2>' +
      '<p class="page-sub">12 leçons progressives, expliquées en français, avec exemples audio et exercices corrigés. Chaque leçon dure 10 à 15 minutes.</p>' +
      '<div class="grammar-grid">' + cards + "</div>" +
      '<div class="card"><h3>Ordre conseillé</h3><p class="muted">Suivez les numéros : les classificateurs et les particules 的/地/得 d\'abord, puis 了/过/着, les constructions 把/被, la comparaison et les connecteurs. Revenez sur une leçon dès qu\'une erreur apparaît dans vos exercices.</p></div>';
  }

  let gquiz = null;

  function startGrammarQuiz(lesson) {
    gquiz = { lesson: lesson, items: lesson.exercises, i: 0, correct: 0, wrong: [], answered: false, order: null };
    renderGrammarQ();
  }

  function renderGrammarQ() {
    if (!gquiz) return;
    const q = gquiz.items[gquiz.i];
    if (!q) return finishGrammar();
    let prompt = "";
    let body = "";

    if (q.type === "qcm") {
      prompt = '<div class="quiz-question">' + esc(q.q) + "</div>";
      body = '<div class="options">' + q.options.map(function (o, k) {
        return '<button class="option" data-act="g-answer" data-ok="' + (k === q.answer) + '">' + esc(o) + "</button>";
      }).join("") + "</div>";
    } else if (q.type === "fill") {
      prompt = '<div class="quiz-sentence">' + esc(q.before) + '<span class="blank">…</span>' + esc(q.after) + "</div>";
      body = '<div class="options">' + q.options.map(function (o) {
        return '<button class="option" data-act="g-answer" data-ok="' + (o === q.answer) + '">' + esc(o) + "</button>";
      }).join("") + "</div>";
    } else {
      const tokens = q.tokens.slice();
      if (!gquiz.order || gquiz.order.i !== gquiz.i) {
        gquiz.order = { bank: shuffle(tokens), picked: [], i: gquiz.i };
      }
      const o = gquiz.order;
      prompt = '<div class="quiz-question">Remets les éléments dans l\'ordre :</div>';
      body = '<div class="build-slots order-slots">' + tokens.map(function (_, k) {
        return '<div class="slot' + (o.picked[k] != null ? " filled" : "") + '">' + (o.picked[k] != null ? esc(o.bank[o.picked[k]]) : "") + "</div>";
      }).join("") + "</div>" +
        '<div class="char-bank">' + o.bank.map(function (tok, k) {
          const used = o.picked.indexOf(k) !== -1;
          return '<button class="char-tile word-tile" data-act="g-token" data-idx="' + k + '"' + (used ? " disabled" : "") + ">" + esc(tok) + "</button>";
        }).join("") + "</div>" +
        '<div style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-act="g-undo">Effacer</button></div>';
    }

    app.innerHTML =
      '<div class="quiz-card"><div class="quiz-progress">Leçon ' + gquiz.lesson.num + " · " + (gquiz.i + 1) + " / " + gquiz.items.length + " · score " + gquiz.correct + "</div>" +
      bar(Math.round(gquiz.i / gquiz.items.length * 100)) + prompt + body +
      '<div class="feedback" id="gfb"></div>' +
      '<div class="quiz-footer"><a class="btn btn-ghost btn-sm" href="#/grammar/' + gquiz.lesson.id + '">Quitter</a></div></div>';
  }

  function gAnswer(ok) {
    if (!gquiz || gquiz.answered) return;
    gquiz.answered = true;
    const q = gquiz.items[gquiz.i];
    const fb = $("#gfb");
    if (ok) { gquiz.correct += 1; fb.className = "feedback ok"; fb.textContent = "Correct ! " + (q.why || ""); }
    else { gquiz.wrong.push(q); fb.className = "feedback no"; fb.textContent = "À revoir : " + (q.why || ""); }
    document.querySelectorAll(".option").forEach(function (b) {
      b.disabled = true;
      if (b.dataset.ok === "true") b.classList.add("right");
    });
    later(function () {
      gquiz.i += 1;
      gquiz.answered = false;
      if (gquiz.i >= gquiz.items.length) finishGrammar();
      else renderGrammarQ();
    }, ok ? 1000 : 1900);
  }

  function gToken(idx) {
    if (!gquiz || gquiz.answered || !gquiz.order) return;
    const o = gquiz.order;
    if (o.picked.indexOf(idx) !== -1) return;
    o.picked.push(idx);
    const q = gquiz.items[gquiz.i];
    if (o.picked.length === q.tokens.length) {
      const built = o.picked.map(function (k) { return o.bank[k]; }).join("");
      const ok = stripPunct(built) === stripPunct(q.answer);
      gAnswer(ok);
      if (!ok) {
        const fb = $("#gfb");
        if (fb) fb.textContent = "La phrase correcte : " + q.answer + " — " + (q.why || "");
      }
      return;
    }
    renderGrammarQ();
  }

  function finishGrammar() {
    const total = gquiz.items.length;
    const pct = Math.round(gquiz.correct / total * 100);
    const l = gquiz.lesson;
    const prev = state.grammar[l.id] || { best: 0, attempts: 0 };
    state.grammar[l.id] = { best: Math.max(prev.best || 0, pct), attempts: (prev.attempts || 0) + 1 };
    save();

    app.innerHTML =
      '<div class="quiz-card"><div style="font-size:40px">' + (pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪") + "</div>" +
      '<h2 style="font-size:22px;margin:8px 0">' + gquiz.correct + " / " + total + " (" + pct + " %)</h2>" +
      '<p class="muted">' + (pct >= 80 ? "Leçon maîtrisée. Continuez vers la suivante." : "Relisez les règles, puis refaites la série : les erreurs doivent devenir des automatismes.") + "</p>" +
      (gquiz.wrong.length ? '<div class="wrong-list">' + gquiz.wrong.map(function (q) { return "<p>• " + esc(q.why || q.q || "") + "</p>"; }).join("") + "</div>" : "") +
      '<div class="quiz-footer"><a class="btn" href="#/grammar/' + l.id + '">Relire la leçon</a><a class="btn btn-ghost" href="#/grammar/' + l.id + '/ex">Refaire</a><a class="btn btn-ghost" href="#/grammar">Toutes les leçons</a></div></div>';
  }

  /* ---------- 17d. Lectures ---------- */

  let readingShowFr = false;
  let readingState = null;

  routes.reading = function (parts) {
    const id = parts[1];
    const r = id ? READINGS.filter(function (x) { return x.id === id; })[0] : null;
    if (!r) return renderReadingList();

    if (!readingState || readingState.id !== r.id) readingState = { id: r.id, answers: {}, showFr: false };

    const done = !!state.readings[r.id];
    const answered = Object.keys(readingState.answers).length;
    const correct = r.questions.filter(function (q, i) { return readingState.answers[i] === q.answer; }).length;

    app.innerHTML =
      '<div class="reading-head"><div><p class="kicker">Lecture ' + r.num + " / " + READINGS.length + "</p><h2>" + esc(r.title) + "</h2></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="reading-fr">' + (readingState.showFr ? "Masquer le français" : "Afficher le français") + "</button>" +
      '<button class="btn btn-ghost btn-sm" data-act="speak" data-text="' + esc(r.text) + '">🔊 Écouter</button>' +
      '<a class="btn btn-ghost btn-sm" href="#/reading">Autres textes</a></div></div>' +

      '<div class="reading-text card"><p class="zh">' + esc(r.text) + "</p>" +
      (readingState.showFr ? '<p class="reading-fr">' + esc(r.fr) + "</p>" : '<p class="muted small">Lisez d\'abord sans traduire. Cliquez sur « Afficher le français » pour vérifier.</p>') +
      "</div>" +

      '<div class="reading-grid">' +
      '<div class="card"><h3>Vocabulaire clé</h3><div class="glossary">' + r.glossary.map(function (g) {
        return '<button class="gloss" data-act="speak" data-text="' + esc(g[0]) + '"><b class="zh">' + esc(g[0]) + "</b><span class=\"py\">" + py(g[1]) + "</span><span class=\"fr\">" + esc(g[2]) + "</span></button>";
      }).join("") + "</div></div>" +
      '<div class="card"><h3>Point de grammaire</h3><p>' + esc(r.note) + "</p><p class=\"muted small\">Retrouvez la leçon correspondante dans l\'onglet Grammaire.</p></div>" +
      "</div>" +

      '<p class="section-title">Étude du texte</p>' +
      '<p class="page-sub" style="margin-bottom:12px">Répondez sans relire la traduction. Chaque réponse est expliquée.</p>' +
      '<div class="reading-questions">' + r.questions.map(function (q, qi) {
        const picked = readingState.answers[qi];
        return '<div class="card question-card"><h3>' + (qi + 1) + ". " + esc(q.q) + "</h3><div class=\"options\">" +
          q.options.map(function (o, oi) {
            let cls = "option";
            if (picked != null) {
              if (oi === q.answer) cls += " right";
              else if (oi === picked) cls += " wrong";
            }
            return '<button class="' + cls + '" data-act="rd-answer" data-q="' + qi + '" data-o="' + oi + '"' + (picked != null ? " disabled" : "") + ">" + esc(o) + "</button>";
          }).join("") + "</div>" +
          (picked != null ? '<p class="feedback ' + (picked === q.answer ? "ok" : "no") + '">' + esc(q.why) + "</p>" : "") +
          "</div>";
      }).join("") + "</div>" +

      '<div class="reading-summary card"><div><strong>' + correct + " / " + r.questions.length + "</strong><p class=\"muted\">bonnes réponses" + (answered < r.questions.length ? " · " + (r.questions.length - answered) + " question(s) restante(s)" : "") + "</p></div>" +
      (done ? '<p class="pill">Texte étudié ✓</p>' : '<button class="btn" data-act="reading-done">Marquer comme étudié</button>') +
      "</div>" +

      '<div class="card"><h3>Pour aller plus loin</h3><ul class="rule-list">' + r.open.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul>" +
      '<p class="muted small">Répondez à l\'oral ou dans l\'atelier d\'écriture. Production = mémorisation.</p></div>';
  };

  function renderReadingList() {
    let cards = "";
    READINGS.forEach(function (r) {
      const done = !!state.readings[r.id];
      cards += '<button class="reading-card' + (done ? " done" : "") + '" data-act="go" data-href="#/reading/' + r.id + '">' +
        '<span class="reading-num">' + r.num + "</span><div><h3>" + esc(r.title) + "</h3><p class=\"zh small\">" + esc(r.text.slice(0, 30)) + "…</p><small>" + r.questions.length + " questions · " + (done ? "étudié ✓" : "à étudier") + "</small></div></button>";
    });
    app.innerHTML =
      '<h2 class="page-title">Lectures HSK 3</h2>' +
      '<p class="page-sub">Six textes construits avec les 500 mots du programme. Lisez sans traduire, puis vérifiez le sens, le vocabulaire et les questions.</p>' +
      '<div class="reading-list">' + cards + "</div>" +
      '<div class="card"><h3>Comment travailler un texte</h3><ol class="rule-list"><li>Lisez une première fois sans dictionnaire, même si tout n\'est pas clair.</li><li>Repérez les mots connus et devinez le reste par le contexte.</li><li>Vérifiez avec la traduction, puis relisez à voix haute.</li><li>Répondez aux questions sans regarder le texte.</li><li>Réutilisez 5 mots du texte dans vos propres phrases.</li></ol></div>';
  }

  /* ---------- 17e. Professeur ---------- */

  let chat = [];
  let chatBusy = false;

  function teacherCtx() {
    const weak = WORDS.filter(function (w) { return status(w.id).wrong > 0; })
      .sort(function (a, b) { return status(b.id).wrong - status(a.id).wrong; }).slice(0, 6)
      .map(function (w) { return w.zh + " (" + w.fr + ")"; });
    return { due: dueWords().length, day: nextDay(), weak: weak };
  }

  function renderTeacher() {
    const ai = window.HSK_PROF ? window.HSK_PROF.aiConfig() : {};
    const connected = !!ai.key;
    let log = "";
    if (!chat.length) {
      log = '<div class="chat-empty"><div class="chat-avatar">🎓</div><h3>Votre professeur</h3>' +
        "<p>Je connais les 500 mots, les 12 leçons de grammaire et les 6 lectures. Posez une question ou choisissez une suggestion.</p>" +
        '<p class="muted small">' + (connected ? "Mode IA connectée : questions ouvertes possibles." : "Mode hors ligne : réponses issues du programme. Activez une clé dans Compte pour l\'IA générative.") + "</p></div>";
    } else {
      log = chat.map(function (m) {
        return '<div class="chat-msg ' + m.role + '">' + (m.role === "user" ? esc(m.text) : m.html) + "</div>";
      }).join("");
    }

    app.innerHTML =
      '<div class="teacher-head"><div><p class="kicker">Professeur de chinois</p><h2>Une question ? Un plan ? Un test ?</h2><p class="muted">Explications, exemples audio et exercices ciblés sur vos erreurs.</p></div>' +
      '<span class="pill ' + (connected ? "online" : "") + '">' + (connected ? "IA connectée" : "Hors ligne") + "</span></div>" +
      '<div class="chat-box" id="chat-box">' + log + "</div>" +
      '<div class="chat-chips">' + (window.HSK_PROF ? window.HSK_PROF.suggestions : []).map(function (s) {
        return '<button class="chip" data-act="prof-ask" data-q="' + esc(s) + '">' + esc(s) + "</button>";
      }).join("") + "</div>" +
      '<form id="prof-form" class="chat-form"><input id="prof-input" maxlength="600" placeholder="Ex. Explique-moi la différence entre 了 et 过…" autocomplete="off"' + (chatBusy ? " disabled" : "") + '>' +
      '<button class="btn" type="submit"' + (chatBusy ? " disabled" : "") + ">" + (chatBusy ? "…" : "Envoyer") + "</button></form>" +
      '<p class="muted small">Le professeur peut se tromper. Vérifiez toujours avec une source ou demandez une reformulation.</p>';

    const box = $("#chat-box");
    if (box) box.scrollTop = box.scrollHeight;

    const f = $("#prof-form");
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      const v = $("#prof-input").value.trim();
      if (v) askTeacher(v);
    });
  }

  async function askTeacher(text) {
    if (chatBusy) return;
    chat.push({ role: "user", text: text });
    chatBusy = true;
    renderTeacher();

    const prof = window.HSK_PROF;
    let html = "";
    const ai = prof ? prof.aiConfig() : {};
    if (prof && ai.key) {
      try {
        const history = chat.slice(-6).map(function (m) {
          return { role: m.role === "user" ? "user" : "assistant", content: m.role === "user" ? m.text : (m.plain || "") };
        });
        const out = await prof.askAI(history, teacherCtx());
        html = "<div class='prof-block ai-answer'><p>" + esc(out).replace(/\n/g, "<br>") + "</p></div>";
        chat.push({ role: "prof", html: html, plain: out });
        chatBusy = false;
        return renderTeacher();
      } catch (err) {
        html = "<div class='prof-block'><p class='auth-error'>L'IA n'a pas répondu (" + esc(err.message) + "). Voici la réponse hors ligne :</p></div>";
      }
    }

    const ans = prof ? prof.answer(text, teacherCtx()) : { html: "<p>Professeur indisponible.</p>" };
    chat.push({ role: "prof", html: html + ans.html });
    chatBusy = false;
    renderTeacher();
  }

  routes.teacher = function () { renderTeacher(); };

  /* ---------- 17f. Robot d'écoute ---------- */

  const TONE_ITEMS = [
    { zh: "妈", py: "mā", options: ["mā", "má", "mǎ", "mà"], answer: 0 },
    { zh: "十", py: "shí", options: ["shī", "shí", "shǐ", "shì"], answer: 1 },
    { zh: "马", py: "mǎ", options: ["mā", "má", "mǎ", "mà"], answer: 2 },
    { zh: "树", py: "shù", options: ["shū", "shú", "shǔ", "shù"], answer: 3 },
    { zh: "问", py: "wèn", options: ["wēn", "wén", "wěn", "wèn"], answer: 3 },
    { zh: "医", py: "yī", options: ["yī", "yí", "yǐ", "yì"], answer: 0 },
    { zh: "钱", py: "qián", options: ["qiān", "qián", "qiǎn", "qiàn"], answer: 1 },
    { zh: "父", py: "fù", options: ["fū", "fú", "fǔ", "fù"], answer: 3 },
    { zh: "书", py: "shū", options: ["shū", "shú", "shǔ", "shù"], answer: 0 },
    { zh: "卖", py: "mài", options: ["māi", "mái", "mǎi", "mài"], answer: 3 },
  ];

  let robot = null;

  routes.robot = function () {
    if (!robot || !robot.active) {
      app.innerHTML =
        '<h2 class="page-title">Le robot d\'écoute</h2>' +
        '<p class="page-sub">Le robot prononce un mot ou une syllabe. À vous de choisir le bon caractère ou le bon ton. 10 questions, 3 vies.</p>' +
        '<div class="robot-intro"><div class="robot-face">🤖</div><div><h3>Deux modes</h3><p>« Mots » : il dit un mot, choisissez les bons caractères. « Tons » : il dit une syllabe, choisissez le pinyin avec le bon ton.</p></div></div>' +
        '<div class="exercise-grid">' +
        '<button class="exercise-card" data-act="robot-start" data-mode="mots"><span class="ex-icon">🤖</span><h3>Mots</h3><p>Écouter le mot et choisir les caractères parmi quatre propositions.</p></button>' +
        '<button class="exercise-card" data-act="robot-start" data-mode="tons"><span class="ex-icon">🎵</span><h3>Tons</h3><p>Écouter une syllabe et distinguer le ton : mā, má, mǎ ou mà ?</p></button>' +
        "</div>";
      return;
    }

    if (robot.finished) return renderRobotEnd();

    const q = robot.items[robot.i];
    const opts = robot.options;
    app.innerHTML =
      '<div class="robot-game"><div class="robot-panel"><div class="robot-face" id="robot-face">' + (robot.mood === "bad" ? "😵" : robot.mood === "good" ? "😊" : "🤖") + "</div>" +
      '<div class="robot-bubble">' + (robot.mode === "tons" ? "Quel est le ton de ce que je prononce ?" : "Quel mot ai-je prononcé ?") + "</div></div>" +
      '<div class="robot-hud"><span>Question ' + (robot.i + 1) + " / " + robot.total + "</span><span>Score " + robot.score + "</span><span>" + "❤️".repeat(Math.max(0, robot.lives)) + "</span></div>" +
      '<div class="options">' + opts.map(function (o, k) {
        const label = robot.mode === "tons" ? '<span class="py">' + o.py + "</span>" : '<span class="zh" style="font-size:24px">' + o.zh + "</span>";
        return '<button class="option robot-option" data-act="robot-answer" data-k="' + k + '">' + label + "</button>";
      }).join("") + "</div>" +
      '<div class="feedback" id="robot-fb"></div>' +
      '<div class="quiz-footer"><button class="btn btn-ghost btn-sm" data-act="robot-replay">🔊 Réécouter</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="go" data-href="#/robot">Changer de mode</button></div></div>';

    later(function () { speak(q.zh || q.py); }, 300);
  };

  function startRobot(mode) {
    const pool = mode === "mots" ? wordsOfDay(nextDay()).concat(wordsOfDay(Math.max(1, nextDay() - 1))) : TONE_ITEMS;
    const items = mode === "tons" ? sample(TONE_ITEMS, 10) : sample(pool, 10);
    robot = { active: true, mode: mode, items: items, i: 0, total: items.length, score: 0, lives: 3, answered: false, mood: "idle", finished: false, options: [], current: null, prevDay: nextDay() };
    nextRobotQ();
  }

  function nextRobotQ() {
    if (!robot) return;
    if (robot.i >= robot.items.length || robot.lives <= 0) { robot.finished = true; return renderRobotEnd(); }
    const q = robot.items[robot.i];
    robot.answered = false;
    robot.mood = "idle";
    if (robot.mode === "tons") {
      robot.options = q.options.map(function (p) { return { py: p }; });
    } else {
      const others = sample(robot.items.filter(function (w) { return w.id !== q.id; }), 3);
      robot.options = shuffle([q].concat(others));
    }
    routes.robot();
  }

  function robotAnswer(k) {
    if (!robot || robot.answered) return;
    const q = robot.items[robot.i];
    let ok = false;
    if (robot.mode === "tons") ok = k === q.answer;
    else ok = robot.options[k] && robot.options[k].id === q.id;
    robot.answered = true;
    if (ok) { robot.score += 1; robot.mood = "good"; if (q.id != null) grade(q.id, true); }
    else { robot.lives -= 1; robot.mood = "bad"; if (q.id != null) grade(q.id, false); }
    const fb = $("#robot-fb");
    const face = $("#robot-face");
    if (face) face.textContent = robot.mood === "good" ? "😊" : "😵";
    if (fb) {
      fb.className = "feedback " + (ok ? "ok" : "no");
      fb.textContent = ok ? "Oui ! " + q.zh + " · " + q.py : "C'était " + q.zh + " · " + q.py + (q.fr ? " — " + q.fr : "");
    }
    later(function () {
      robot.i += 1;
      if (robot.i >= robot.items.length || robot.lives <= 0) { robot.finished = true; renderRobotEnd(); }
      else nextRobotQ();
    }, ok ? 900 : 1700);
  }

  function renderRobotEnd() {
    const pct = Math.round(robot.score / robot.total * 100);
    app.innerHTML =
      '<div class="quiz-card"><div class="robot-face big">' + (pct >= 70 ? "🤖🎉" : "🤖💪") + "</div>" +
      '<h2 style="font-size:22px;margin:8px 0">' + robot.score + " / " + robot.total + "</h2>" +
      '<p class="muted">' + (pct >= 70 ? "Votre oreille progresse. Essayez le mode Tons pour affiner." : "Réécoutez chaque mot, puis revenez : la discrimination auditive se construit par répétition.") + "</p>" +
      '<div class="quiz-footer"><button class="btn" data-act="robot-start" data-mode="' + robot.mode + '">Rejouer</button>' +
      '<button class="btn btn-ghost" data-act="robot-start" data-mode="' + (robot.mode === "tons" ? "mots" : "tons") + '">' + (robot.mode === "tons" ? "Mode Mots" : "Mode Tons") + "</button>" +
      '<button class="btn btn-ghost" data-act="go" data-href="#/day/' + robot.prevDay + '">Retour au jour</button></div></div>';
  }

  /* ---------- 17g. Détente ---------- */

  routes.fun = function () {
    const CULTURE = CONTENT.CULTURE || [];
    const TONGUE = CONTENT.TONGUE || [];
    const RIDDLES = CONTENT.RIDDLES || [];

    app.innerHTML =
      '<h2 class="page-title">Détente culturelle</h2>' +
      '<p class="page-sub">Une pause de cinq minutes pour rencontrer la Chine autrement : culture, virelangues et devinettes de caractères.</p>' +

      '<p class="section-title">Cartes culture</p>' +
      '<div class="culture-grid">' + CULTURE.map(function (c, i) {
        return '<div class="culture-card"><span class="culture-num">' + (i + 1) + "</span><h3 class=\"zh\">" + esc(c.title) + '</h3><p class="py">' + esc(c.py) + "</p><p>" + esc(c.fr) + "</p></div>";
      }).join("") + "</div>" +

      '<p class="section-title">Virelangues</p>' +
      '<div class="tongue-grid">' + TONGUE.map(function (t) {
        return '<div class="card tongue-card"><p class="zh">' + esc(t.text) + '</p><p class="py">' + py(t.py) + "</p><p class=\"muted small\">" + esc(t.tip) + "</p>" +
          '<button class="btn btn-ghost btn-sm" data-act="speak" data-text="' + esc(t.text) + '">🔊 Écouter</button></div>';
      }).join("") + "</div>" +

      '<p class="section-title">Devinettes de caractères</p>' +
      '<div class="riddle-list">' + RIDDLES.map(function (r, i) {
        const shown = !!state.fun["r" + i];
        return '<div class="riddle-card"><p class="zh">' + esc(r.q) + "</p>" +
          (shown ? '<p class="riddle-answer">Réponse : <b class="zh">' + esc(r.a) + "</b> — " + esc(r.why) + "</p>" : '<button class="btn btn-ghost btn-sm" data-act="riddle" data-i="' + i + '">Voir la réponse</button>') +
          "</div>";
      }).join("") + "</div>" +

      '<div class="card"><h3>Envie de jouer ?</h3><p class="muted">Memory, Flash et Sprint sont dans l\'onglet Jeux.</p><a class="btn btn-ghost" href="#/games">Ouvrir les jeux</a></div>';
  };

  /* ---------- 17h. Réglages rapides ---------- */

  routes.settings = function () { go("#/account"); };


  let lastFlash = null;

  document.addEventListener("click", function (e) {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const act = t.dataset.act;

    if (act === "go") { go(t.dataset.href); return; }
    if (act === "speak") { speak(t.dataset.text); return; }

    if (act === "open-day") { go("#/day/" + t.dataset.day); return; }

    if (act === "day-prev" || act === "day-next") {
      const d = Number(t.dataset.day) + (act === "day-prev" ? -1 : 1);
      if (d < 1 || d > DAY_COUNT) return toast("Fin du programme.");
      go("#/day/" + d);
      return;
    }

    if (act === "toggle-hide") {
      state.settings.hideAnswers = !state.settings.hideAnswers;
      save();
      render();
      return;
    }

    if (act === "known") {
      const id = Number(t.dataset.id);
      const it = state.items[id] || { lvl: 0, due: "", right: 0, wrong: 0 };
      it.lvl = Math.max(it.lvl, 1);
      if (!it.due) it.due = addDays(1);
      it.right += 1;
      state.items[id] = it;
      touch();
      save();
      render();
      toast("Mot marqué comme vu.");
      return;
    }

    if (act === "answer") {
      if (!quiz || quiz.answered) return;
      const ok = t.dataset.ok === "true";
      document.querySelectorAll(".option").forEach(function (b) {
        b.disabled = true;
        if (b.dataset.ok === "true") b.classList.add("right");
      });
      if (!ok) t.classList.add("wrong");
      afterAnswer(ok, quiz.items[quiz.i]);
      return;
    }

    if (act === "tile" && quiz && !quiz.answered) {
      const q = quiz.items[quiz.i];
      const free = quiz.slots.findIndex(function (s) { return s === ""; });
      if (free === -1) return;
      quiz.slots[free] = t.dataset.char;
      t.disabled = true;
      if (quiz.slots.every(function (s) { return s !== ""; })) {
        const built = quiz.slots.join("");
        const ok = built === q.zh;
        document.querySelectorAll(".char-tile").forEach(function (b) { b.disabled = true; });
        afterAnswer(ok, q);
      } else {
        // redessine seulement la zone de construction
        const wrap = document.querySelector(".build-slots");
        const q2 = quiz.items[quiz.i];
        const slots = q2.zh.split("").map(function (_, k) {
          return '<div class="slot' + (quiz.slots[k] ? " filled" : "") + '">' + (quiz.slots[k] || "") + "</div>";
        }).join("");
        wrap.innerHTML = slots;
      }
      return;
    }

    if (act === "undo" && quiz && !quiz.answered) {
      const filled = quiz.slots.map(function (s, i) { return s ? i : -1; }).filter(function (i) { return i >= 0; });
      if (!filled.length) return;
      const last = filled[filled.length - 1];
      quiz.slots[last] = "";
      document.querySelectorAll(".char-tile").forEach(function (b) { b.disabled = false; });
      const q2 = quiz.items[quiz.i];
      document.querySelector(".build-slots").innerHTML = q2.zh.split("").map(function (_, k) {
        return '<div class="slot' + (quiz.slots[k] ? " filled" : "") + '">' + (quiz.slots[k] || "") + "</div>";
      }).join("");
      return;
    }

    if (act === "quit") { go("#/day/" + t.dataset.day); return; }

    if (act === "pick") { pick(t.dataset.side, Number(t.dataset.id)); return; }

    if (act === "review-start") {
      const due = dueWords();
      quiz = { mode: "qcm-py", items: sample(due, Math.min(15, due.length)), i: 0, correct: 0, wrong: [], d: 1, pool: WORDS, back: "#/review" };
      return renderQuiz();
    }

    if (act === "flash-answer") {
      if (window.__flashAnswer) window.__flashAnswer(t.dataset.ok === "true");
      return;
    }

    if (act === "sprint-answer") {
      if (window.__sprintAnswer) window.__sprintAnswer(t.dataset.ok === "true", Number(t.dataset.id));
      return;
    }

    if (act === "write-sample") {
      const d = parseInt(location.hash.split("/")[2], 10) || 1;
      const ws = wordsOfDay(d).slice(0, 3);
      const sampleEl = $("#wsample");
      sampleEl.style.display = "block";
      sampleEl.textContent = "我 觉得 " + ws[0].zh + " 很有意思，因为 " + ws[1].zh + " 和 " + ws[2].zh + " 每天都用到。";
      return;
    }

    if (act === "print") {
      window.print();
      return;
    }

    if (act === "csv") {
      const rows = [["jour", "numero", "caracteres", "pinyin", "francais"]];
      for (let d = 1; d <= DAY_COUNT; d++) {
        wordsOfDay(d).forEach(function (w, k) {
          rows.push([d, (d - 1) * PER_DAY + k + 1, w.zh, w.py, w.fr]);
        });
      }
      const csv = rows.map(function (r) {
        return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(";");
      }).join("\r\n");
      const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "hsk3-500-mots.csv";
      a.click();
      URL.revokeObjectURL(a.href);
      return;
    }

    if (act === "auth-tab") {
      authUI.tab = t.dataset.tab;
      authUI.err = "";
      renderAuthGate();
      return;
    }

    if (act === "auth-back") {
      authUI.pending = null;
      authUI.err = "";
      renderAuthGate();
      return;
    }

    if (act === "auth-resend" && authUI.pending) {
      AUTH.resend(authUI.pending.email).then(function (r) {
        if (r.error) { authUI.err = r.error; return renderAuthGate(); }
        if (r.demo && r.code) authUI.pending.code = r.code;
        authUI.info = "Message renvoyé" + (r.demo ? " (code démo : " + r.code + ")" : "") + ".";
        authUI.err = "";
        renderAuthGate();
      });
      return;
    }

    if (act === "auth-check") {
      location.reload();
      return;
    }

    if (act === "auth-reset") {
      const email = window.prompt("Adresse e-mail du compte :", $("#auth-email") ? $("#auth-email").value : "");
      if (!email) return;
      AUTH.resetPassword(email).then(function (r) {
        if (r.error) { authUI.err = r.error; renderAuthGate(); }
        else { authUI.info = "Si un compte existe, un e-mail de réinitialisation a été envoyé."; renderAuthGate(); }
      });
      return;
    }

    if (act === "auth-logout") {
      AUTH.signOut().then(function () {
        chat = [];
        go("#/");
        render();
        toast("Déconnecté.");
      });
      return;
    }

    if (act === "ai-clear") {
      try {
        const cur = JSON.parse(localStorage.getItem("hsk3_ai_cfg") || "{}");
        delete cur.key;
        localStorage.setItem("hsk3_ai_cfg", JSON.stringify(cur));
      } catch (e) { /* ignore */ }
      toast("Clé IA effacée.");
      render();
      return;
    }

    if (act === "g-answer") { gAnswer(t.dataset.ok === "true"); return; }
    if (act === "g-token") { gToken(Number(t.dataset.idx)); return; }
    if (act === "g-undo" && gquiz && gquiz.order && !gquiz.answered) {
      gquiz.order.picked.pop();
      renderGrammarQ();
      return;
    }

    if (act === "rd-answer" && readingState) {
      const qi = Number(t.dataset.q);
      const oi = Number(t.dataset.o);
      if (readingState.answers[qi] != null) return;
      readingState.answers[qi] = oi;
      const id = readingState.id;
      routes.reading(["reading", id]);
      return;
    }

    if (act === "reading-fr" && readingState) {
      readingState.showFr = !readingState.showFr;
      routes.reading(["reading", readingState.id]);
      return;
    }

    if (act === "reading-done" && readingState) {
      state.readings[readingState.id] = true;
      save();
      routes.reading(["reading", readingState.id]);
      toast("Texte marqué comme étudié.");
      return;
    }

    if (act === "prof-ask") { askTeacher(t.dataset.q); return; }

    if (act === "robot-start") { startRobot(t.dataset.mode); return; }

    if (act === "robot-answer") { robotAnswer(Number(t.dataset.k)); return; }

    if (act === "robot-replay" && robot && robot.items[robot.i]) {
      const q = robot.items[robot.i];
      speak(q.zh || q.py);
      return;
    }

    if (act === "riddle") {
      state.fun["r" + t.dataset.i] = true;
      save();
      render();
      return;
    }

    if (act === "export") {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "hsk3-500-progres.json";
      a.click();
      URL.revokeObjectURL(a.href);
      return;
    }

    if (act === "import") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json";
      input.onchange = function () {
        const f = input.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = function () {
          try {
            const data = JSON.parse(r.result);
            state.items = data.items || {};
            state.texts = data.texts || {};
            state.streak = data.streak || state.streak;
            save();
            render();
            toast("Progrès importés.");
          } catch (err) { toast("Fichier invalide."); }
        };
        r.readAsText(f);
      };
      input.click();
      return;
    }

    if (act === "reset") {
      if (!confirm("Effacer tous les progrès enregistrés ?")) return;
      localStorage.removeItem(STORE_KEY);
      state.items = {}; state.texts = {}; state.streak = { last: "", count: 0 };
      state.grammar = {}; state.readings = {}; state.fun = {};
      save();
      render();
      toast("Progrès réinitialisés.");
      return;
    }
  });

  /* ---------- 19. Raccourcis clavier ---------- */

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (location.hash.indexOf("/ex/") !== -1) go("#/day/" + (location.hash.split("/")[2] || 1));
    }
  });

  /* ---------- 20. Boutons d'en-tête ---------- */

  const reviewBtn = document.getElementById("btn-review-top");
  if (reviewBtn) reviewBtn.addEventListener("click", function () {
    if (!AUTH || !AUTH.user()) { renderAuthGate(); return; }
    go("#/review");
  });

  const methodBtn = document.getElementById("btn-method-top");
  if (methodBtn) methodBtn.addEventListener("click", function () { go("#/method"); });

  const accountBtn = document.getElementById("btn-account");
  if (accountBtn) accountBtn.addEventListener("click", function () {
    if (!AUTH || !AUTH.user()) { renderAuthGate(); return; }
    go("#/account");
  });

  document.querySelectorAll(".nav-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!AUTH || !AUTH.user()) { renderAuthGate(); return; }
      go(b.dataset.route);
    });
  });

  /* ---------- 21. Démarrage ---------- */

  function refreshBadge() {
    const badge = document.getElementById("due-count");
    if (badge) badge.textContent = String(dueWords().length);
  }

  if (!location.hash) location.hash = "#/";

  if (AUTH) {
    AUTH.onChange(function () {
      updateChrome();
      if (AUTH.ready()) render();
    });
    AUTH.init().then(function () {
      updateChrome();
      render();
    });
  } else {
    app.innerHTML = '<div class="auth-loading">Service de comptes indisponible.</div>';
  }
})();

