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

    const parts = (location.hash || "#/").replace(/^#\//, "").split("/");
    const name = parts[0] || "home";

    document.querySelectorAll(".nav-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.route === "#/" + name);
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

    let cards = "";
    for (let d = 1; d <= DAY_COUNT; d++) {
      const p = dayProgress(d);
      const ws = wordsOfDay(d);
      const cls = p.learned === PER_DAY ? "done" : (d === next ? "current" : "");
      cards +=
        '<button class="day-card ' + cls + '" data-act="open-day" data-day="' + d + '">' +
        '<span class="day-pct">' + p.pct + '%</span>' +
        '<div class="day-num">JOUR ' + d + '</div>' +
        '<div class="day-theme">mots ' + ((d - 1) * PER_DAY + 1) + "–" + (d * PER_DAY) + "</div>" +
        '<div class="day-words">' + ws.slice(0, 3).map(function (w) { return w.zh; }).join(" ") + " …</div>" +
        "</button>";
    }

    app.innerHTML =
      '<h2 class="page-title">Ton programme en 25 jours</h2>' +
      '<p class="page-sub">20 mots par jour, du mot n°1 au mot n°500. Chaque jour : liste, mémorisation, exercices, écriture.</p>' +

      '<div class="stats-row">' +
      '<div class="stat"><div class="stat-value">' + learned + '</div><div class="stat-label">mots rencontrés / 500</div></div>' +
      '<div class="stat"><div class="stat-value">' + doneDays.length + '</div><div class="stat-label">jours terminés / 25</div></div>' +
      '<div class="stat"><div class="stat-value">' + due + '</div><div class="stat-label">mots à réviser</div></div>' +
      '<div class="stat"><div class="stat-value">' + state.streak.count + '</div><div class="stat-label">jours d\'affilée</div></div>' +
      "</div>" +

      '<div class="card" style="margin-top:14px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
      "<strong>Progression globale</strong><span style=\"font-size:13px;color:var(--ink-soft)\">" + learned + " / " + TOTAL + " mots</span>" +
      "</div>" +
      bar(pct) +
      '<div class="progress-meta"><span>' + pct + " %</span><span>objectif : 20 mots / jour</span></div>" +
      '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn" data-act="open-day" data-day="' + next + '">Continuer · jour ' + next + "</button>" +
      '<button class="btn btn-ghost" data-act="go" data-href="#/review">Réviser (' + due + ")</button>" +
      '<button class="btn btn-ghost" data-act="go" data-href="#/method">Comment mémoriser ?</button>' +
      '<button class="btn btn-ghost" data-act="go" data-href="#/print">Fiche à imprimer</button>' +
      "</div></div>" +

      '<p class="section-title">Les 25 jours</p>' +
      '<div class="days-grid">' + cards + "</div>" +
      '<p class="footer-note">Données enregistrées dans ce navigateur · export possible depuis « Progrès ».</p>';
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
      '<div class="card"><textarea class="writer" id="writer" placeholder="Exemple : 我今天搬家，朋友们来帮助我。">' + text + "</textarea>" +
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

  /* ---------- 18. Actions globales ---------- */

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
  if (reviewBtn) reviewBtn.addEventListener("click", function () { go("#/review"); });

  const methodBtn = document.getElementById("btn-method-top");
  if (methodBtn) methodBtn.addEventListener("click", function () { go("#/method"); });

  document.querySelectorAll(".nav-btn").forEach(function (b) {
    b.addEventListener("click", function () { go(b.dataset.route); });
  });

  /* ---------- 21. Démarrage ---------- */

  function refreshBadge() {
    const badge = document.getElementById("due-count");
    if (badge) badge.textContent = String(dueWords().length);
  }

  if (!location.hash) location.hash = "#/";
  render();
})();

