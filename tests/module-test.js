/* Tests des modules avancés avec session déjà connectée. */
(function () {
  "use strict";
  const results = [];
  function q(s) { return document.querySelector(s); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function until(fn, ms) {
    const end = Date.now() + (ms || 4000);
    while (Date.now() < end) {
      try { const v = fn(); if (v) return v; } catch (e) {}
      await wait(100);
    }
    return null;
  }
  function ok(name, cond, extra) { results.push((cond ? "PASS " : "FAIL ") + name + (extra ? " — " + extra : "")); }
  function finish() {
    const passed = results.filter(function (r) { return r.indexOf("PASS") === 0; }).length;
    const box = document.createElement("div");
    box.id = "test-log";
    box.style.whiteSpace = "pre-wrap";
    box.style.padding = "12px";
    box.textContent = results.join("\n");
    document.body.appendChild(box);
    document.title = "TEST " + passed + "/" + results.length;
  }

  (async function () {
    try {
      ok("accueil professionnel", await until(function () { return q(".hero"); }, 5000));
      ok("modules présents", !!q(".module-grid") && document.querySelectorAll(".module-card").length === 6);

      location.hash = "#/grammar";
      await wait(150);
      ok("liste de grammaire", !!(await until(function () { return q(".grammar-grid"); })));
      ok("12 leçons", document.querySelectorAll(".grammar-card").length === 12, String(document.querySelectorAll(".grammar-card").length));

      location.hash = "#/grammar/g6";
      await wait(150);
      ok("leçon 把", !!(await until(function () { return q(".lesson-rules"); })));
      ok("exemples audio", document.querySelectorAll(".example-card").length >= 4);

      location.hash = "#/grammar/g1/ex";
      await wait(150);
      ok("exercice de grammaire", !!(await until(function () { return q('.quiz-card [data-act="g-answer"]'); })));
      document.querySelectorAll('[data-act="g-answer"]').forEach(function (b) { if (b.dataset.ok === "true") b.click(); });
      await wait(150);
      ok("correction grammaire", !!q("#gfb") && q("#gfb").classList.contains("ok"));

      location.hash = "#/grammar/g3/ex";
      await wait(150);
      ok("exercice à trous", !!(await until(function () { return q('.quiz-card [data-act="g-answer"]'); })));
      document.querySelectorAll('[data-act="g-answer"]').forEach(function (b) { if (b.dataset.ok === "true") b.click(); });
      await wait(150);
      ok("correction du trou", !!q("#gfb"));

      location.hash = "#/grammar/g6/ex";
      await wait(150);
      ok("exercice d'ordre", !!(await until(function () { return q('.quiz-card [data-act="g-token"]'); })));
      const seq = ["我", "把", "书", "放", "在", "桌子", "上", "了"];
      for (let s = 0; s < seq.length; s++) {
        const tile = Array.prototype.filter.call(document.querySelectorAll('[data-act="g-token"]'), function (b) { return b.textContent === seq[s] && !b.disabled; })[0];
        if (tile) tile.click();
        await wait(60);
      }
      await wait(150);
      ok("correction de l'ordre", !!q("#gfb") && q("#gfb").classList.contains("ok"));

      location.hash = "#/reading";
      await wait(150);
      ok("liste de lectures", !!(await until(function () { return q(".reading-list"); })));
      ok("6 lectures", document.querySelectorAll(".reading-card").length === 6);

      location.hash = "#/reading/r1";
      await wait(150);
      ok("texte de lecture", !!(await until(function () { return q(".reading-text"); })));
      q('[data-act="reading-fr"]').click();
      await wait(150);
      ok("traduction affichable", !!q(".reading-fr"));
      const rq = q('[data-act="rd-answer"][data-q="0"][data-o="1"]');
      if (rq) rq.click();
      await wait(150);
      ok("question de lecture corrigée", !!q(".question-card .feedback"));

      location.hash = "#/teacher";
      await wait(150);
      ok("professeur", !!(await until(function () { return q(".chat-box"); })));
      const chip = document.querySelector('[data-act="prof-ask"]');
      if (chip) chip.click();
      await wait(300);
      ok("réponse du professeur", !!q(".chat-msg.prof"), q(".chat-msg.prof") ? "" : "vide");

      location.hash = "#/robot";
      await wait(150);
      ok("accueil robot", !!(await until(function () { return q('[data-act="robot-start"]'); })));
      q('[data-act="robot-start"][data-mode="mots"]').click();
      await wait(300);
      ok("question du robot", !!(await until(function () { return q(".robot-game"); })));
      const ro = q('[data-act="robot-answer"]');
      if (ro) ro.click();
      await wait(150);
      ok("correction du robot", !!q("#robot-fb"));

      location.hash = "#/fun";
      await wait(150);
      ok("page détente", !!(await until(function () { return q(".culture-grid"); })));
      const rid = q('[data-act="riddle"]');
      if (rid) rid.click();
      await wait(150);
      ok("devinette révélée", !!q(".riddle-answer"));

      location.hash = "#/account";
      await wait(150);
      ok("page compte", !!(await until(function () { return q(".account-grid"); })));
      ok("réglages IA", !!q("#ai-form"));

      location.hash = "#/stats";
      await wait(150);
      ok("page progrès", !!(await until(function () { return q(".stat-day-grid"); })));

      location.hash = "#/day/1/list";
      await wait(150);
      ok("liste des 20 mots", document.querySelectorAll(".word-row").length === 20);
    } catch (e) {
      results.push("FAIL exception — " + e.message);
    }
    finish();
  })();
})();
