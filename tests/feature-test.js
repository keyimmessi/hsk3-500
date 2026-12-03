/* Test d'intégration des modules avancés (Chrome headless). */
(function () {
  "use strict";
  const results = [];
  function q(s) { return document.querySelector(s); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function until(fn, ms) {
    const end = Date.now() + (ms || 6000);
    while (Date.now() < end) {
      try { const v = fn(); if (v) return v; } catch (e) {}
      await wait(120);
    }
    return null;
  }
  function ok(name, cond, extra) {
    results.push((cond ? "PASS " : "FAIL ") + name + (extra ? " — " + extra : ""));
  }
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
      ok("page d'authentification", await until(function () { return q(".auth-card"); }, 5000));

      q('[data-act="auth-tab"][data-tab="signup"]').click();
      await wait(100);
      ok("formulaire d'inscription", !!q("#auth-name"));
      q("#auth-name").value = "Mei";
      q("#auth-email").value = "mei@test.local";
      q("#auth-pass").value = "motdepasse123";
      q("#auth-pass2").value = "motdepasse123";
      q("#auth-form").requestSubmit();

      const pending = await until(function () { return q(".demo-code strong"); }, 8000);
      ok("écran de vérification", !!pending, pending ? "" : "pas de code");
      if (pending) {
        q("#auth-code").value = pending.textContent.trim();
        q("#verify-form").requestSubmit();
      }

      ok("accès après vérification", await until(function () { return q(".hero"); }, 8000));

      location.hash = "#/grammar";
      await wait(200);
      ok("liste de grammaire", !!(await until(function () { return q(".grammar-grid"); }, 3000)));

      location.hash = "#/grammar/g6";
      await wait(200);
      ok("leçon 把", !!(await until(function () { return q(".lesson-rules"); }, 3000)));

      location.hash = "#/grammar/g1/ex";
      await wait(300);
      const option = await until(function () { return q('.quiz-card [data-act="g-answer"]'); }, 3000);
      ok("exercice de grammaire", !!option);
      if (option) {
        document.querySelectorAll('[data-act="g-answer"]').forEach(function (b) { if (b.dataset.ok === "true") b.click(); });
      }
      await wait(200);
      ok("correction grammaire", !!q("#gfb") && q("#gfb").classList.contains("ok"));

      location.hash = "#/reading/r1";
      await wait(300);
      ok("texte de lecture", !!(await until(function () { return q(".reading-text"); }, 3000)));
      q('[data-act="reading-fr"]').click();
      await wait(200);
      ok("traduction affichable", !!q(".reading-fr"));
      const rq = q('.question-card [data-act="rd-answer"][data-o="1"]');
      if (rq) rq.click();
      await wait(200);
      ok("question de lecture corrigée", !!q(".question-card .feedback"));

      location.hash = "#/teacher";
      await wait(300);
      ok("professeur", !!(await until(function () { return q(".chat-box"); }, 3000)));
      const chip = q('[data-act="prof-ask"]');
      if (chip) chip.click();
      await wait(700);
      ok("réponse du professeur", !!q(".chat-msg.prof"), (q(".chat-msg.prof") || {}).textContent ? "" : "vide");

      location.hash = "#/robot";
      await wait(300);
      ok("accueil robot", !!(await until(function () { return q('[data-act="robot-start"]'); }, 3000)));
      q('[data-act="robot-start"][data-mode="mots"]').click();
      await wait(500);
      ok("question du robot", !!(await until(function () { return q(".robot-game"); }, 3000)));
      const ro = q('[data-act="robot-answer"]');
      if (ro) ro.click();
      await wait(300);
      ok("correction du robot", !!q("#robot-fb"));

      location.hash = "#/fun";
      await wait(300);
      ok("page détente", !!(await until(function () { return q(".culture-grid"); }, 3000)));
      const rid = q('[data-act="riddle"]');
      if (rid) rid.click();
      await wait(200);
      ok("devinette révélée", !!q(".riddle-answer"));

      location.hash = "#/account";
      await wait(300);
      ok("page compte", !!(await until(function () { return q(".account-grid"); }, 3000)));

      location.hash = "#/stats";
      await wait(300);
      ok("page progrès", !!(await until(function () { return q(".stat-day-grid"); }, 3000)));
    } catch (e) {
      results.push("FAIL exception — " + e.message);
    }
    finish();
  })();
})();
