# HSK 3 — 500 mots en 25 jours

Application web complète pour apprendre les 500 mots HSK 3, conçue comme un véritable parcours guidé : 20 mots par jour, mémorisation active, exercices variés, 12 leçons de grammaire, 6 textes de lecture, robot de prononciation, professeur intégré, jeux et suivi de progression.

**Technologies : HTML + CSS + JavaScript uniquement.** Aucun `npm install`, aucun build, aucune dépendance obligatoire. Le projet s’ouvre directement dans VS Code et se lance dans un navigateur.

---

## 1. Ouvrir le projet dans VS Code

1. Téléchargez ou décompressez le dossier `hsk3-500`.
2. Dans VS Code : **Fichier ▸ Ouvrir le dossier…**, puis sélectionnez `hsk3-500`.
3. Pour lancer l’application :
   - le plus simple : double-cliquez sur `index.html` ;
   - recommandé pour développer : installez l’extension **Live Server**, puis clic droit sur `index.html` → **Open with Live Server**.

Aucune installation de Node.js n’est nécessaire pour utiliser l’application. Node.js sert uniquement aux tests automatiques facultatifs.

---

## 2. Structure du projet

```text
hsk3-500/
├── index.html                # page principale et chargement des scripts
├── README.md                 # ce document
├── Fiche_500_mots_HSK3.pdf   # fiche imprimable des 500 mots
├── css/
│   ├── style.css             # styles de base (couleurs, typographie, composants)
│   └── extra.css             # styles des modules avancés (grammaire, lecture, robot…)
├── js/
│   ├── config.js             # configuration Supabase et IA (facultatif)
│   ├── data.js               # les 500 mots : [caractère, pinyin, traduction]
│   ├── content.js            # 12 leçons de grammaire, culture, virelangues, devinettes
│   ├── readings.js           # 6 textes de lecture + questions + étude de texte
│   ├── teacher.js            # professeur hors ligne + connecteur IA optionnel
│   ├── auth.js               # inscription, vérification, session, sécurité
│   └── app.js                # navigation, vues, exercices, jeux, suivi
├── captures/                 # captures d’écran de présentation
└── tests/
    ├── smoke-test.html       # test rapide des exercices historiques
    ├── feature-test.html     # test inscription + accès + modules
    └── module-test.html      # test complet des 28 modules
```

**Ordre de chargement important** dans `index.html` : `config.js`, `data.js`, `content.js`, `readings.js`, `teacher.js`, `auth.js`, puis `app.js`.

---

## 3. Le programme des 25 jours

Les 500 mots de `js/data.js` sont regroupés par jour :

- **20 mots par jour**, pendant **25 jours** ;
- chaque journée propose quatre espaces : **Liste**, **Mémoriser**, **Exercices**, **Écrire** ;
- la liste affiche pour chaque mot : **caractères**, **pinyin** (couleurs par ton), **traduction française**, bouton de prononciation et bouton « vu » ;
- la progression est enregistrée dans le navigateur et reprise à la prochaine ouverture.

### Méthode de mémorisation (25 minutes)

1. **Écouter** chaque mot et le répéter à voix haute en exagérant le ton.
2. **Créer une image mentale** reliant le son, l’image et le sens.
3. **Se tester** en masquant le pinyin et la traduction.
4. **Écrire** les caractères sur papier, puis composer des phrases.
5. **Ancrer** avec un exercice ou un jeu, puis réviser le lendemain grâce à la répétition espacée.

---

## 4. Les exercices

Chaque journée propose six types d’exercices, corrigés immédiatement :

| Exercice | Principe | Compétence travaillée |
|---|---|---|
| Paires caractère ↔ pinyin | associer 5 caractères à 5 pinyin | prononciation |
| Paires caractère ↔ traduction | associer 5 caractères à 5 sens | compréhension |
| QCM pinyin | 1 caractère, 4 pinyin, 1 bonne réponse | discrimination des tons |
| QCM traduction | 1 caractère, 4 traductions | sens et nuance |
| Remets les caractères | reconstruire le mot avec des intrus | orthographe et ordre |
| Écoute et choisis | le mot est prononcé, choisir parmi 4 caractères | écoute active |

Les erreurs sont enregistrées : les mots fragiles reviennent dans la révision et dans les statistiques.

### Jeux

- **Memory** : 8 paires caractère / pinyin, 16 cartes à retourner.
- **Flash** : le mot s’affiche 2 secondes, puis il faut retrouver le sens.
- **Sprint 60 s** : un maximum de QCM en une minute, avec record personnel.

---

## 5. Grammaire : 12 leçons

Le module **Grammaire** contient 12 leçons expliquées en français, avec exemples chinois, pinyin, traduction et astuces :

1. Les classificateurs (量词)
2. 的 / 地 / 得
3. Le passé avec 了
4. L’expérience avec 过
5. 着 et 正在
6. La construction 把
7. La construction 被
8. La comparaison avec 比
9. Les connecteurs logiques
10. 越来越
11. Les adverbes 才 / 就 / 都 / 也 / 还
12. Les compléments 得 / 完 / 到 / 开

Chaque leçon propose **3 à 4 exercices** : QCM, texte à compléter et remise en ordre. Les résultats sont conservés.

---

## 6. Lecture et étude de texte

Le module **Lecture** contient **6 textes** construits presque exclusivement avec les 500 mots du programme :

- une nouvelle maison ;
- une journée au bureau ;
- l’hiver dans le nord ;
- une compétition ;
- à la bibliothèque ;
- un petit changement écologique.

Pour chaque texte :

- texte chinois + **traduction française affichable** ;
- **vocabulaire** avec pinyin et sens ;
- **point de grammaire** ;
- **4 questions QCM** avec explication de la bonne réponse ;
- **2 questions ouvertes** pour l’étude de texte ;
- bouton pour marquer le texte comme étudié.

---

## 7. Robot de prononciation

Le module **Robot** entraîne l’écoute et la reconnaissance des caractères :

- mode **mots** : le robot prononce un mot, l’élève choisit le bon caractère parmi plusieurs propositions ;
- mode **tons** : le robot prononce une syllabe, l’élève identifie le ton ;
- 10 questions, 3 vies, score final et possibilité de réécouter.

La synthèse vocale utilise les voix chinoises installées sur l’ordinateur (Windows : Paramètres ▸ Heure et langue ▸ Langue ▸ Chinois ▸ Synthèse vocale).

---

## 8. Professeur intégré

Le module **Professeur** répond aux questions sur :

- les 12 leçons de grammaire ;
- un mot précis, son pinyin, son sens, une phrase d’exemple ;
- les textes de lecture ;
- l’organisation du programme et les méthodes de mémorisation ;
- les tons, la prononciation et les révisions.

Deux modes :

- **hors ligne** : réponses pédagogiques intégrées, aucune connexion ni clé nécessaire ;
- **IA en ligne (facultatif)** : si vous renseignez une clé API compatible OpenAI dans **Compte ▸ Réglages IA**, le professeur peut générer des explications et des exercices personnalisés. La clé reste dans le navigateur et n’est jamais publiée.

---

## 9. Comptes, vérification et sécurité

### Mode démonstration local (par défaut)

Tant que `js/config.js` ne contient pas d’identifiants Supabase, l’application fonctionne en **mode démo local** :

- inscription avec nom, e-mail et mot de passe ;
- un **code de vérification à 6 chiffres** s’affiche à l’écran (aucun e-mail réel n’est envoyé) ;
- après saisie du code, l’accès est débloqué ;
- session conservée 30 jours dans le navigateur ;
- les comptes déjà inscrits sont reconnus et peuvent se reconnecter.

Ce mode permet de tester tout le parcours sans serveur, mais **il n’envoie pas de vrais e-mails**. Pour une vérification par e-mail réelle, configurez Supabase.

### Mode réel avec e-mail (Supabase)

1. Créez un projet gratuit sur [supabase.com](https://supabase.com).
2. Dans **Authentication ▸ Providers ▸ Email**, activez **Confirm email**.
3. Dans **Authentication ▸ URL Configuration**, ajoutez l’URL de votre site (GitHub Pages) dans **Redirect URLs**.
4. Collez l’URL du projet et la clé **anon public** dans `js/config.js` :

```js
window.HSK_CONFIG = {
  supabaseUrl: "https://VOTRE-PROJET.supabase.co",
  supabaseAnonKey: "VOTRE_CLE_ANON_PUBLIC",
  // ...
};
```

L’application envoie alors un véritable e-mail de confirmation. L’utilisateur ne peut accéder aux modules qu’après validation.

### Mesures de sécurité présentes

- **Content-Security-Policy** dans `index.html` : scripts limités au site et à `cdn.jsdelivr.net`, connexions limitées à Supabase et à l’API IA configurée, `object-src 'none'`.
- **Échappement HTML** des contenus saisis (écriture, chat du professeur) pour éviter les injections XSS.
- **Mots de passe locaux hachés** avec PBKDF2-SHA-256 (120 000 itérations) lorsque l’API Web Crypto est disponible.
- **Sessions locales** avec jeton aléatoire et expiration à 30 jours.
- **Clé `anon` uniquement** : ne jamais mettre la clé `service_role` dans un fichier public.
- **Aucune clé IA dans le dépôt** : la clé se saisit dans l’interface et reste dans `localStorage`.

> Un site statique ne peut pas, à lui seul, garantir une sécurité bancaire. Pour une utilisation réelle à grande échelle, ajoutez les règles RLS Supabase, la limitation de débit et un backend de vérification.

---

## 10. Pages de détente

Le module **Détente** propose une pause culturelle :

- **10 cartes culturelles** (fêtes, habitudes, lieux, vie quotidienne) ;
- **3 virelangues** pour travailler la prononciation ;
- **5 devinettes** chinoises avec réponse masquée.

---

## 11. Sauvegarde et transfert

La progression est stockée dans `localStorage` sous la clé `hsk3_500_state_v1`. Depuis la page **Progrès**, vous pouvez :

- exporter la sauvegarde dans un fichier JSON ;
- réimporter cette sauvegarde sur un autre ordinateur ou navigateur ;
- réinitialiser la progression.

---

## 12. Tests automatiques

Ouvrez dans un navigateur :

- `tests/module-test.html` → doit afficher **28/28** ;
- `tests/feature-test.html?test-fast` → doit afficher **20/20** ;
- `tests/smoke-test.html` → tests rapides des exercices.

Ils vérifient : inscription, code de vérification, accès, 12 leçons, exercices de grammaire, 6 lectures, professeur, robot, culture, compte et statistiques.

---

## 13. Publier sur GitHub Pages

```bash
git init
git add .
git commit -m "Application HSK 3 complete"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/hsk3-500.git
git push -u origin main
```

Puis dans GitHub : **Settings ▸ Pages ▸ Deploy from a branch ▸ main / (root) ▸ Save**.

L’application sera disponible à l’adresse :

```text
https://VOTRE-COMPTE.github.io/hsk3-500/
```

---

## 14. Personnaliser

- **Couleurs et typographie** : variables CSS en tête de `css/style.css`.
- **Mots** : `js/data.js`, tableau `[caractère, pinyin, traduction]`.
- **Leçons de grammaire** : `js/content.js`.
- **Textes de lecture** : `js/readings.js`.
- **Nombre de questions** : fonction `startExercise` dans `js/app.js`.
- **Intervalles de révision** : constante `SRS_DAYS` dans `js/app.js`.

---

## 15. Dépannage

- **Page blanche** : vérifiez que `js/data.js` est chargé avant `js/app.js` et ouvrez la console (`F12`).
- **Pas de son** : installez une voix chinoise dans les paramètres de langue du système.
- **Progression perdue** : la navigation privée efface `localStorage` à la fermeture.
- **Connexion impossible en mode Supabase** : vérifiez `supabaseUrl`, `supabaseAnonKey`, l’option **Confirm email** et les **Redirect URLs**.
- **GitHub Pages affiche l’ancienne version** : attendez la fin du build dans l’onglet **Actions**, puis rechargez avec `Ctrl + F5`.

---

## Licence et usage

Projet personnel d’apprentissage. Les contenus linguistiques sont fournis à titre pédagogique ; vérifiez les nuances avec un professeur pour un usage académique ou professionnel.
