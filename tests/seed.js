/* Session locale pré-remplie pour les tests de modules (chrome headless). */
localStorage.setItem("hsk3_local_session_v1", JSON.stringify({
  email: "mei@test.local",
  name: "Mei",
  token: "test-token",
  exp: Date.now() + 86400000,
}));
