/* =========================================================
   Configuration
   ---------------------------------------------------------
   1) Pour un vrai compte avec vérification par e-mail :
      créez un projet gratuit sur https://supabase.com
      → Authentication → Providers → Email : activez
        « Confirm email ».
      Puis collez ci-dessous l'URL du projet et la clé
      « anon public ». Cette clé est publique par nature :
      ne mettez JAMAIS la clé « service_role » ici.
   2) L'IA est optionnelle. Vous pouvez saisir votre clé
      depuis la page Réglages de l'application : elle reste
      dans le navigateur et n'est pas publiée sur GitHub.
   ========================================================= */

window.HSK_CONFIG = {
  supabaseUrl: "",        // ex. "https://xxxxx.supabase.co"
  supabaseAnonKey: "",    // clé anon public (pas service_role)

  aiEndpoint: "https://api.openai.com/v1/chat/completions",
  aiModel: "gpt-4o-mini",
  aiKey: "",              // laissez vide : à saisir dans Réglages
};
