/* =========================================================
   HSK 3 · Professeur
   - Mode hors ligne : réponses pédagogiques déterministes
     construites à partir des leçons et des 500 mots.
   - Mode IA (optionnel) : appelle une API compatible OpenAI
     avec une clé stockée localement (jamais dans le dépôt).
   ========================================================= */

(function () {
  "use strict";

  const C = window.HSK_CONTENT || {};
  const GRAMMAR = C.GRAMMAR || [];
  const READINGS = C.READINGS || [];
  const TOPICS = C.TEACHER_TOPICS || [];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalize(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function findWord(q) {
    const words = window.HSK_WORDS || [];
    for (let i = 0; i < words.length; i++) {
      if (q.indexOf(words[i][0]) >= 0) return { id: i, zh: words[i][0], py: words[i][1], fr: words[i][2] };
    }
    return null;
  }

  function lessonById(id) {
    for (let i = 0; i < GRAMMAR.length; i++) if (GRAMMAR[i].id === id) return GRAMMAR[i];
    return null;
  }

  function lessonHTML(l) {
    let h = '<div class="prof-block">';
    h += "<h3>" + esc(l.title) + "</h3>";
    h += "<p>" + esc(l.goal) + "</p><ul class='prof-rules'>";
    l.rules.forEach(function (r) {
      if (r.zh) h += "<li><b>" + esc(r.zh) + "</b> <span class='py'>" + esc(r.py || "") + "</span> — " + esc(r.fr) + (r.note ? " <em>(" + esc(r.note) + ")</em>" : "") + "</li>";
      else if (r.difference) h += "<li><b>" + esc(r.difference) + "</b> — " + esc(r.fr) + " <em>(" + esc(r.note || "") + ")</em></li>";
    });
    h += "</ul>";
    if (l.examples && l.examples.length) {
      h += "<div class='prof-ex'><h4>Exemples</h4>";
      l.examples.slice(0, 3).forEach(function (e) {
        h += "<p><span class='zh'>" + esc(e.zh) + "</span> <span class='py'>" + esc(e.py) + "</span><br><span class='fr'>" + esc(e.fr) + "</span></p>";
      });
      h += "</div>";
    }
    if (l.tip) h += "<p class='prof-tip'>💡 " + esc(l.tip) + "</p>";
    h += "<p><a class='btn small' href='#/grammar/" + l.id + "'>Ouvrir la leçon</a> <a class='btn small ghost' href='#/grammar/" + l.id + "/ex'>Faire les exercices</a></p>";
    h += "</div>";
    return h;
  }

  function wordHTML(w) {
    return (
      "<div class='prof-block'><h3>" + esc(w.zh) + " <span class='py'>" + esc(w.py) + "</span></h3>" +
      "<p><b>" + esc(w.fr) + "</b></p>" +
      "<p>Ce mot fait partie du programme (Jour " + (Math.floor(w.id / 20) + 1) + "). Écoutez-le, écrivez-le trois fois, puis employez-le dans une phrase personnelle.</p>" +
      "<p><a class='btn small' href='#/day/" + (Math.floor(w.id / 20) + 1) + "/list'>Voir dans le Jour " + (Math.floor(w.id / 20) + 1) + "</a></p></div>"
    );
  }

  function readingHTML(r) {
    return (
      "<div class='prof-block'><h3>Lecture : " + esc(r.title) + "</h3>" +
      "<p class='zh prof-text'>" + esc(r.text) + "</p>" +
      "<p>" + esc(r.fr) + "</p>" +
      "<p class='prof-tip'>💡 " + esc(r.note) + "</p>" +
      "<p><a class='btn small' href='#/reading/" + r.id + "'>Étudier ce texte</a></p></div>"
    );
  }

  function detectTopic(text) {
    const t = normalize(text);
    for (let i = 0; i < TOPICS.length; i++) {
      for (let k = 0; k < TOPICS[i].keys.length; k++) {
        if (t.indexOf(normalize(TOPICS[i].keys[k])) >= 0) return TOPICS[i].lesson;
      }
    }
    return null;
  }

  function planHTML() {
    return (
      "<div class='prof-block'><h3>Votre plan d'étude</h3>" +
      "<ol class='prof-plan'>" +
      "<li><b>20 nouveaux mots</b> (15 min) : Jour en cours, liste + audio, puis cachez les réponses.</li>" +
      "<li><b>Mémoire active</b> (10 min) : associez caractère ↔ pinyin ↔ français sans regarder.</li>" +
      "<li><b>Production</b> (10 min) : écrivez 5 phrases avec les mots du jour.</li>" +
      "<li><b>Révision SRS</b> (10 min) : les mots dus aujourd'hui seulement.</li>" +
      "<li><b>Une leçon de grammaire</b> (10 min) + ses exercices.</li>" +
      "<li><b>Une lecture</b> (10 min) : lisez, puis répondez aux questions sans traduction.</li>" +
      "</ol>" +
      "<p>Total : environ 65 minutes. Si vous n'avez que 20 minutes : 20 mots + révision SRS + une lecture courte.</p>" +
      "<p><a class='btn small' href='#/grammar'>Commencer par la grammaire</a></p></div>"
    );
  }

  function methodHTML() {
    return (
      "<div class='prof-block'><h3>La méthode qui fonctionne</h3>" +
      "<p><b>1. Reconnaissance avant production.</b> D'abord comprendre à l'oreille et à la lecture, ensuite écrire.</p>" +
      "<p><b>2. Répétition espacée.</b> Revoir à J+1, J+2, J+4, J+7, J+15, J+30. C'est le rôle de l'onglet Révision.</p>" +
      "<p><b>3. Récupération active.</b> Ne relisez pas passivement : cachez la réponse et essayez de la retrouver.</p>" +
      "<p><b>4. Production personnelle.</b> Un mot retenu est un mot utilisé dans une phrase qui vous concerne.</p>" +
      "<p><b>5. Varier les canaux.</b> Écouter, lire, écrire, parler. Chaque canal renforce les autres.</p>" +
      "<p><b>6. Erreurs = informations.</b> Notez ce qui vous trompe (tons, classificateurs) et transformez-le en exercice.</p></div>"
    );
  }

  function tonesHTML() {
    return (
      "<div class='prof-block'><h3>Les tons, mode d'emploi</h3>" +
      "<p><b>1er ton</b> : haut et plat (mā). <b>2e</b> : montant (má). <b>3e</b> : bas puis remontant (mǎ). <b>4e</b> : descendant sec (mà). <b>Neutre</b> : léger et court (ma).</p>" +
      "<p>Le ton change le sens : 妈 (mère), 麻 (chanvre), 马 (cheval), 骂 (gronder).</p>" +
      "<p>Astuce : frappez le rythme avec la main. Le 3e ton est le plus long, le 4e le plus bref.</p>" +
      "<p><a class='btn small' href='#/robot'>S'entraîner avec le robot</a></p></div>"
    );
  }

  function quizHTML(ctx) {
    const due = ctx && ctx.due ? ctx.due : 0;
    return (
      "<div class='prof-block'><h3>Mini-test généré</h3>" +
      "<p>Je vous propose un test de 10 questions sur " + (due > 0 ? "les mots dus aujourd'hui" : "les mots du jour") + ", avec pinyin, caractères et traduction.</p>" +
      "<p><a class='btn small' href='#/day/" + (ctx && ctx.day ? ctx.day : 1) + "/ex'>Lancer les exercices</a> " +
      "<a class='btn small ghost' href='#/review'>Réviser les mots dus</a></p></div>"
    );
  }

  const SUGGESTIONS = [
    "Explique-moi 把",
    "Comment utiliser 了 ?",
    "Quelle est la différence entre 的, 地 et 得 ?",
    "Donne-moi un plan d'étude",
    "Comment apprendre les tons ?",
    "Génère-moi un test",
    "Explique le mot 安排",
    "Conseille-moi une lecture",
  ];

  function answer(input, ctx) {
    const q = normalize(input);
    const w = findWord(input);

    if (!input || !input.trim()) {
      return { html: "<div class='prof-block'><p>Posez-moi une question de grammaire, un mot à expliquer, ou demandez un plan de travail.</p></div>", chips: SUGGESTIONS };
    }

    if (q.indexOf("plan") >= 0 || q.indexOf("programme") >= 0 || q.indexOf("etudier") >= 0 || q.indexOf("organisation") >= 0) {
      return { html: planHTML(), chips: ["Comment apprendre les tons ?", "Explique-moi 把", "Génère-moi un test"] };
    }
    if (q.indexOf("methode") >= 0 || q.indexOf("memoriser") >= 0 || q.indexOf("retenir") >= 0 || q.indexOf("apprendre") >= 0) {
      return { html: methodHTML(), chips: ["Donne-moi un plan d'étude", "Comment apprendre les tons ?", "Conseille-moi une lecture"] };
    }
    if (q.indexOf("ton") >= 0 || q.indexOf("prononciation") >= 0 || q.indexOf("pinyin") >= 0) {
      return { html: tonesHTML(), chips: ["Comment entraîner mon oreille ?", "Explique-moi 了", "Génère-moi un test"] };
    }
    if (q.indexOf("oreille") >= 0 || q.indexOf("ecouter") >= 0 || q.indexOf("robot") >= 0) {
      return {
        html:
          "<div class='prof-block'><h3>Entraîner l'oreille</h3>" +
          "<p>La discrimination auditive se travaille par paires minimales : même syllabe, tons différents (mā / má / mǎ / mà), ou consonnes proches (z / c / s, zh / ch / sh).</p>" +
          "<p>Commencez par le mode <b>Tons</b> du robot, puis le mode <b>Mots</b>. Trois séries de 10 questions par jour suffisent.</p>" +
          "<p><a class='btn small' href='#/robot'>Ouvrir le robot</a></p></div>",
        chips: ["Comment apprendre les tons ?", "Génère-moi un test", "Conseille-moi une lecture"],
      };
    }
    if (q.indexOf("test") >= 0 || q.indexOf("exercice") >= 0 || q.indexOf("quiz") >= 0) {
      return { html: quizHTML(ctx), chips: ["Explique-moi 把", "Donne-moi un plan d'étude"] };
    }
    if (q.indexOf("lecture") >= 0 || q.indexOf("texte") >= 0 || q.indexOf("lire") >= 0) {
      let h = "<div class='prof-block'><h3>Choisir une lecture</h3><p>Commencez par un texte court, lisez sans traduire, puis vérifiez avec la traduction.</p><ul>";
      READINGS.forEach(function (r) {
        h += "<li><a href='#/reading/" + r.id + "'>" + esc(r.title) + "</a> — " + esc(r.text.slice(0, 22)) + "…</li>";
      });
      h += "</ul></div>";
      return { html: h, chips: ["Explique-moi 了", "Donne-moi un plan d'étude"] };
    }

    const topicId = detectTopic(input);
    if (topicId) {
      const l = lessonById(topicId);
      if (l) return { html: lessonHTML(l), chips: ["Génère-moi un test", "Conseille-moi une lecture", "Donne-moi un plan d'étude"] };
    }

    if (w) {
      return { html: wordHTML(w), chips: ["Génère-moi un test", "Explique-moi 了", "Conseille-moi une lecture"] };
    }

    return {
      html:
        "<div class='prof-block'><h3>Je n'ai pas trouvé de réponse exacte</h3>" +
        "<p>Je suis un professeur hors ligne : je connais les 12 leçons de grammaire, les 500 mots et les 6 lectures. Essayez :</p>" +
        "<ul><li>« Explique-moi 把 »</li><li>« Différence entre 的 et 得 »</li><li>« Explique le mot 安排 »</li><li>« Donne-moi un plan d'étude »</li></ul>" +
        "<p>Pour des questions ouvertes, activez l'IA dans Réglages (clé API personnelle).</p></div>",
      chips: SUGGESTIONS,
    };
  }

  /* ---------- Mode IA optionnel (API compatible OpenAI) ---------- */

  function aiConfig() {
    const cfg = window.HSK_CONFIG || {};
    let local = {};
    try { local = JSON.parse(localStorage.getItem("hsk3_ai_cfg") || "{}"); } catch (e) { local = {}; }
    return {
      endpoint: local.endpoint || cfg.aiEndpoint || "https://api.openai.com/v1/chat/completions",
      key: local.key || cfg.aiKey || "",
      model: local.model || cfg.aiModel || "gpt-4o-mini",
    };
  }

  async function askAI(messages, ctx) {
    const c = aiConfig();
    if (!c.key) throw new Error("no-key");
    const system =
      "Tu es un professeur de chinois HSK3, bienveillant et précis. Réponds en français, avec des exemples en chinois, pinyin et traduction. " +
      "Tu connais les 500 mots HSK3 et la grammaire de niveau 3. Sois concis (max 180 mots), structuré, et propose toujours un mini-exercice. " +
      (ctx && ctx.weak ? "Points faibles de l'élève : " + ctx.weak.join(", ") + ". " : "");
    const body = {
      model: c.model,
      temperature: 0.4,
      max_tokens: 500,
      messages: [{ role: "system", content: system }].concat(messages),
    };
    const res = await fetch(c.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + c.key },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("api-" + res.status);
    const data = await res.json();
    return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "";
  }

  window.HSK_PROF = {
    answer: answer,
    askAI: askAI,
    aiConfig: aiConfig,
    suggestions: SUGGESTIONS,
    esc: esc,
  };
})();
