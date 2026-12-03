# HSK 3 — 500 mots en 25 jours

Application web autonome (HTML + CSS + JavaScript, **aucune dépendance, aucune installation**) pour apprendre les 500 mots du nouveau programme HSK 3, à raison de **20 mots par jour pendant 25 jours**.

Chaque jour : la liste des 20 mots (caractères + pinyin coloré par ton + traduction française), une séance de mémorisation guidée de 25 minutes, six types d'exercices, un atelier d'écriture et des jeux.

---

## 1. Ouvrir le projet dans VS Code

1. Décompressez le dossier `hsk3-500` (ou copiez-le) où vous voulez, par exemple `Documents\hsk3-500`.
2. Ouvrez VS Code → **Fichier ▸ Ouvrir le dossier…** → choisissez le dossier `hsk3-500`.
3. Pour lancer l'application, deux possibilités :
   - **Le plus simple** : double-cliquez sur `index.html` (ou clic droit dans VS Code → *Reveal in File Explorer* → double-clic). Tout fonctionne en `file://`, sans serveur.
   - **Conseillé pour développer** : installez l'extension **Live Server**, clic droit sur `index.html` → *Open with Live Server*. La page se recharge automatiquement à chaque modification.

Aucun `npm install`, aucun build : les trois fichiers sont chargés directement par le navigateur.

## 2. Structure du dossier

```
hsk3-500/
├── index.html        # la page (structure, barre de navigation, zones)
├── README.md         # ce document
├── Fiche_500_mots_HSK3.pdf  # la fiche des 500 mots, prête à imprimer
├── css/
│   └── style.css     # tout le design (couleurs, cartes, exercices, responsive)
├── js/
│   ├── data.js       # LES 500 MOTS : [caractères, pinyin, français]
│   └── app.js        # toute la logique : routes, exercices, jeux, progression
└── tests/
    └── smoke-test.html  # autotest interne (facultatif, voir §8)
```

Ordre de chargement dans `index.html` : `data.js` **puis** `app.js` (le second lit le premier).

## 3. Les données (`js/data.js`)

```js
const HSK_WORDS = [
  ["阿姨", "ā yí", "tante (côté maternel)"],
  ["矮", "ǎi", "petit (taille), bas"],
  // … 500 lignes, groupées par 20 avec un commentaire /* Jour N */
];
window.HSK_WORDS = HSK_WORDS;
```

- Le pinyin est écrit **syllabe par syllabe, séparées par une espace** : `bān jí`, `bāng zhù`. Cela permet de colorer chaque syllabe selon son ton (1 = rouge, 2 = orange, 3 = vert, 4 = bleu, ton neutre = gris).
- Les 20 premiers mots forment le jour 1, les 20 suivants le jour 2, etc. **L'ordre du tableau est le programme** : pour changer un mot de jour, il suffit de le déplacer.
- Deux mots peuvent partager le même caractère avec un pinyin différent (得 `dé` « obtenir » et 得 `de` particule) : c'est volontaire, chaque entrée est un mot distinct.

Pour ajouter ou remplacer un mot : dupliquez une ligne et mettez à jour les trois champs. Vérifiez ensuite que le total reste un multiple de 20 (25 jours × 20 = 500).

## 4. Ce que contient l'application

**Accueil** — 4 compteurs (mots rencontrés, jours terminés, mots à réviser, jours d'affilée), barre de progression globale, bouton « Continuer », les 25 cartes de jour avec leur pourcentage.

**Vue d'un jour** — quatre onglets :

1. **Liste des 20 mots** : caractère, pinyin coloré, traduction, bouton 🔊 (synthèse vocale chinoise du navigateur), bouton ✓ pour marquer un mot comme su. Le bouton **« Masquer les réponses »** floute pinyin et traduction : c'est l'auto-test le plus rentable.
2. **Mémoriser** : la séance de 25 minutes en cinq étapes (écouter, fabriquer une image mentale, se tester, écrire, ancrer par un jeu) + la liste des 20 mots.
3. **Exercices** : six cartes.
4. **Écrire** : zone de texte avec compteur de caractères, détection des mots du jour réellement utilisés (les puces passent au vert), sauvegarde automatique, trois modèles de phrases et une phrase modèle générée à partir des mots du jour.

**Les six exercices**

| Exercice | Principe | Objectif |
|---|---|---|
| Paires caractère ↔ pinyin | 5 colonnes de gauche (caractères), 5 de droite (pinyin), cliquer pour associer | fixer la prononciation |
| Paires caractère ↔ traduction | même mécanique avec le français | fixer le sens |
| QCM pinyin | un caractère, 4 pinyin, un seul correct | discriminer les tons proches |
| QCM traduction | un caractère (+ son pinyin), 4 traductions | vérifier le sens |
| Remets les caractères | pinyin + traduction affichés, banque de caractères (les bons + 4 intrus), cliquer pour construire le mot dans l'ordre | orthographe et ordre des caractères |
| Écoute et choisis | le mot est prononcé (🔊), 4 caractères possibles (+ bouton « Réécouter ») | compréhension orale |

Chaque réponse est corrigée immédiatement (vert/rouge + bonne réponse affichée), enregistre la progression (répétition espacée : 0, 1, 2, 4, 7, 15, 30 jours) et, à la fin, donne le score et la liste des mots ratés.

**Jeux** — *Memory* (8 paires caractère/pinyin, 16 cartes à retourner), *Flash* (le mot s'affiche 2 secondes puis disparaît, choisir le sens), *Sprint 60 s* (un maximum de QCM en une minute, record conservé).

**Progrès** — progression jour par jour, les 10 mots les plus fragiles (les plus souvent ratés), export/import de la sauvegarde en `.json`, réinitialisation.

**Fiche à imprimer** — accessible depuis l'accueil ou par `#/print` : les 500 mots dans l'ordre, 2 jours par page A4, plus un bouton **Télécharger la liste (.csv)** (colonnes jour, numéro, caractères, pinyin, français, séparateur `;`, ouvrable dans Excel). Le fichier `Fiche_500_mots_HSK3.pdf` fourni dans le dossier est déjà la version imprimée de cette page.

**Méthode** — la page qui explique comment retenir : images mentales, test actif, écriture, révision espacée, plus six règles d'apprentissage.

## 5. La routine quotidienne (25 minutes)

1. **5 min** — onglet *Liste* : écouter chaque mot (🔊), répéter trois fois à voix haute en exagérant le ton.
2. **5 min** — *Mémoriser* : pour chaque mot, inventer un lien son ↔ sens (ex. 搬家 « déménager » = *ban* + *jia* « la maison »).
3. **5 min** — *Liste* avec « Masquer les réponses » : caractère → pinyin + sens, sans regarder. Plus de 2 secondes d'hésitation = mot non su.
4. **5 min** — *Écrire* : recopier les mots sur papier, puis composer 3 phrases avec au moins 5 mots du jour.
5. **5 min** — un jeu (*Memory* ou *Sprint*) pour récupérer les mots sous pression.

Le lendemain, commencez par le bouton **Réviser** de l'accueil : il ne propose que les mots dont la date de révision est arrivée.

## 6. Sauvegarde et transfert

La progression est stockée dans le navigateur (`localStorage`, clé `hsk3_500_state_v1`) : elle survit à la fermeture de l'onglet mais **pas** au changement de navigateur ou à un nettoyage des données. Depuis **Progrès**, utilisez *Exporter (.json)* pour archiver, *Importer* pour restaurer sur un autre appareil.

## 7. Personnaliser

- **Couleurs / typographie** : variables CSS en tête de `css/style.css` (`--paper`, `--jade`, `--line`, polices).
- **Textes de la méthode** : fonction `routes.method` dans `js/app.js`.
- **Nombre de questions par exercice** : `startExercise` (`sample(ws, 12)` pour les QCM, `sample(ws, 8)` pour « remets les caractères » et l'écoute).
- **Intervalles de révision** : constante `SRS_DAYS` en haut de `js/app.js`.

## 8. Dépannage

**Autotest intégré (facultatif).** Ouvrez `tests/smoke-test.html?t=qcm` (ou `t=match`, `t=build`, `t=hide`, `t=memory`, `t=sprint`) : la page simule des clics et écrit le résultat dans le titre de l'onglet (`RESULT …`). C'est ce qui a servi à valider l'application ; vous pouvez le relancer après une modification.

- **Pas de son** : la synthèse vocale dépend des voix chinoises installées sur l'ordinateur (Windows : Paramètres ▸ Heure et langue ▸ Parole). L'application choisit automatiquement une voix `zh-CN` si elle existe ; sinon le bouton reste sans effet.
- **Page blanche** : ouvrez la console (F12) ; vérifiez que `js/data.js` est bien chargé avant `js/app.js` et qu'aucune ligne du tableau n'a de virgule manquante.
- **Progression perdue** : le navigateur en mode navigation privée efface `localStorage` à la fermeture.
