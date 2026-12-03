/* =========================================================
   HSK 3 · Lectures (version 2)
   Textes rédigés en priorité avec les 500 mots du programme.
   Les quelques mots outils indispensables (冷, 每, 学校…)
   sont signalés dans le glossaire.
   ========================================================= */

(function () {
  "use strict";
  if (!window.HSK_CONTENT) return;

  window.HSK_CONTENT.READINGS = [
    {
      id: "r1",
      num: 1,
      title: "Une nouvelle maison",
      text: "最近，我家搬家了。房子不太大，但是很安静。邻居是一个阿姨，她常常帮助我们。周末，我和爱人打扫屋子，然后去公园。我觉得这个家很好。",
      fr: "Récemment, ma famille a déménagé. La maison n'est pas très grande, mais elle est calme. Notre voisine est une tante qui nous aide souvent. Le week-end, mon conjoint et moi rangeons la maison, puis nous allons au parc. Je trouve cette maison très bien.",
      glossary: [
        ["最近", "zuì jìn", "récemment"],
        ["搬家", "bān jiā", "déménager"],
        ["房子", "fáng zi", "maison, logement"],
        ["安静", "ān jìng", "calme"],
        ["邻居", "lín jū", "voisin, voisine"],
        ["阿姨", "ā yí", "tante ; femme d'âge mûr"],
        ["帮助", "bāng zhù", "aider"],
        ["打扫", "dǎ sǎo", "nettoyer, ranger"],
        ["屋子", "wū zi", "pièce, logement"],
        ["周末", "zhōu mò", "week-end"],
      ],
      note: "最近 place l'action dans un passé proche. 常常 + verbe exprime l'habitude.",
      questions: [
        { q: "Quand la famille a-t-elle déménagé ?", options: ["Récemment", "Il y a deux ans", "La semaine prochaine", "En hiver"], answer: 0, why: "最近 = récemment." },
        { q: "Comment est la maison ?", options: ["Grande et bruyante", "Petite mais calme", "Grande et calme", "Petite et sombre"], answer: 1, why: "不太大，但是很安静." },
        { q: "Qui aide souvent la famille ?", options: ["Un voisin", "La voisine, une tante", "Un professeur", "Le conjoint"], answer: 1, why: "邻居是一个阿姨，她常常帮助我们." },
        { q: "Que font-ils le week-end ?", options: ["Ils travaillent", "Ils rangent et vont au parc", "Ils déménagent", "Ils dorment"], answer: 1, why: "打扫屋子，然后去公园." },
      ],
      open: ["Décrivez votre logement avec 3 adjectifs.", "Que faites-vous le week-end ?"],
    },

    {
      id: "r2",
      num: 2,
      title: "Une journée au bureau",
      text: "经理每天早上八点到办公室。他先看邮件，然后安排工作。上午十点，他要开会。下午，他和同事看报纸、看地图。工作很多，但是他觉得很有意思。晚上，他常常去宾馆附近的公园。",
      fr: "Le directeur arrive au bureau chaque matin à huit heures. Il lit d'abord ses e-mails, puis organise le travail. À dix heures, il a une réunion. L'après-midi, il lit le journal et regarde une carte avec ses collègues. Le travail est abondant, mais il le trouve intéressant. Le soir, il va souvent au parc près de l'hôtel.",
      glossary: [
        ["经理", "jīng lǐ", "directeur, manager"],
        ["办公室", "bàn gōng shì", "bureau"],
        ["邮件", "yóu jiàn", "e-mail, courrier"],
        ["安排", "ān pái", "organiser, prévoir"],
        ["开会", "kāi huì", "avoir une réunion"],
        ["同事", "tóng shì", "collègue"],
        ["报纸", "bào zhǐ", "journal"],
        ["地图", "dì tú", "carte"],
        ["宾馆", "bīn guǎn", "hôtel"],
        ["附近", "fù jìn", "à proximité"],
      ],
      note: "先…然后… organise deux étapes. 要 + verbe exprime une action prévue.",
      questions: [
        { q: "À quelle heure arrive-t-il au bureau ?", options: ["Sept heures", "Huit heures", "Neuf heures", "Dix heures"], answer: 1, why: "每天早上八点到办公室." },
        { q: "Que fait-il en premier ?", options: ["Il lit ses e-mails", "Il mange", "Il téléphone", "Il part"], answer: 0, why: "他先看邮件." },
        { q: "Avec qui lit-il le journal ?", options: ["Sa famille", "Ses collègues", "Des étudiants", "Personne"], answer: 1, why: "他和同事看报纸." },
        { q: "Où va-t-il le soir ?", options: ["Au bureau", "Au parc près de l'hôtel", "À la banque", "À l'école"], answer: 1, why: "宾馆附近的公园." },
      ],
      open: ["Décrivez votre matinée en 4 phrases.", "Quel est votre outil de travail préféré ?"],
    },

    {
      id: "r3",
      num: 3,
      title: "L'hiver dans le Nord",
      text: "冬天，我们坐高铁去了北方。北方比南方冷，风很大。我们穿着大衣，带着耳机，在路边走。虽然天气很冷，但是我们很开心。我们照了很多照片，回来给朋友看。",
      fr: "En hiver, nous sommes allés dans le Nord en train à grande vitesse. Dans le Nord, il fait plus froid qu'au Sud et le vent est fort. Nous portions des manteaux et des écouteurs, et nous marchions au bord de la route. Bien qu'il fasse très froid, nous étions très heureux. Nous avons pris beaucoup de photos et les avons montrées à nos amis.",
      glossary: [
        ["冬天", "dōng tiān", "hiver"],
        ["高铁", "gāo tiě", "train à grande vitesse"],
        ["北方", "běi fāng", "le Nord"],
        ["南方", "nán fāng", "le Sud"],
        ["冷", "lěng", "froid"],
        ["风", "fēng", "vent"],
        ["大衣", "dà yī", "manteau"],
        ["带", "dài", "emporter, porter avec soi"],
        ["耳机", "ěr jī", "écouteurs"],
        ["路边", "lù biān", "bord de la route"],
        ["照片", "zhào piàn", "photo"],
      ],
      note: "比 + adjectif compare deux lieux. 虽然…但是… encadre la concession.",
      questions: [
        { q: "Comment sont-ils allés dans le Nord ?", options: ["En avion", "En train à grande vitesse", "En voiture", "À pied"], answer: 1, why: "坐高铁去了北方." },
        { q: "Quel temps fait-il là-bas ?", options: ["Chaud", "Froid, avec du vent", "Pluvieux", "Neigeux"], answer: 1, why: "北方比南方冷，风很大." },
        { q: "Que portent-ils ?", options: ["Des shorts", "Des manteaux et des écouteurs", "Des robes", "Des costumes"], answer: 1, why: "穿着大衣，带着耳机." },
        { q: "Que font-ils des photos ?", options: ["Ils les vendent", "Ils les montrent à leurs amis", "Ils les jettent", "Ils les perdent"], answer: 1, why: "回来给朋友看." },
      ],
      open: ["Aimez-vous l'hiver ? Pourquoi ?", "Décrivez un voyage avec 虽然…但是…."],
    },

    {
      id: "r4",
      num: 4,
      title: "La compétition",
      text: "下个月，我们班要开运动会，我参加了比赛。为了比赛，我每天锻炼一个小时。开始的时候，我水平很差。现在，我好多了。比赛那天，很多朋友来帮助我。我想自己得到好成绩。",
      fr: "Le mois prochain, notre classe organise une rencontre sportive et je participe à la compétition. Pour cette compétition, je m'entraîne une heure chaque jour. Au début, mon niveau était très faible. Maintenant, je me suis beaucoup amélioré. Le jour de la compétition, beaucoup d'amis viendront m'aider. Je veux obtenir un bon résultat.",
      glossary: [
        ["运动会", "yùn dòng huì", "rencontre sportive"],
        ["参加", "cān jiā", "participer"],
        ["比赛", "bǐ sài", "compétition, match"],
        ["为了", "wèi le", "pour, afin de"],
        ["锻炼", "duàn liàn", "faire du sport, s'entraîner"],
        ["水平", "shuǐ píng", "niveau"],
        ["差", "chà", "faible, mauvais"],
        ["帮助", "bāng zhù", "aider"],
        ["成绩", "chéng jì", "résultat, note"],
      ],
      note: "为了 + but. 开始的时候…现在… marque le contraste entre le début et le présent.",
      questions: [
        { q: "Quelle compétition prépare l'auteur ?", options: ["La natation", "La course", "Un match de tennis", "Le saut"], answer: 1, why: "Il participe à une compétition sportive (运动会 + 比赛)." },
        { q: "Combien de temps s'entraîne-t-il ?", options: ["Une demi-heure", "Une heure", "Deux heures", "Trois heures"], answer: 1, why: "锻炼一个小时." },
        { q: "Comment était son niveau au début ?", options: ["Très bon", "Très faible", "Moyen", "Parfait"], answer: 1, why: "开始的时候，我水平很差." },
        { q: "Que veut-il ?", options: ["Voyager", "Obtenir un bon résultat", "Acheter un cadeau", "Dormir"], answer: 1, why: "我想自己得到好成绩." },
      ],
      open: ["Quel sport pratiquez-vous ?", "Racontez un progrès avec 现在，我好多了."],
    },

    {
      id: "r5",
      num: 5,
      title: "À la bibliothèque",
      text: "周末，我去图书馆复习。那里很安静，人也不多。我带了词典、课本和笔记本。我先看课文，然后做作业。有一个句子我不懂，就问身边的女生。她讲得很清楚，我马上就明白了。下午五点，我离开图书馆，去公园。",
      fr: "Le week-end, je vais à la bibliothèque pour réviser. L'endroit est calme et il y a peu de monde. J'ai apporté un dictionnaire, un manuel et un ordinateur portable. Je lis d'abord le texte, puis je fais mes devoirs. Il y a une phrase que je ne comprends pas, alors je demande à la fille à côté de moi. Elle explique très clairement et je comprends aussitôt. À cinq heures de l'après-midi, je quitte la bibliothèque et je vais au parc.",
      glossary: [
        ["图书馆", "tú shū guǎn", "bibliothèque"],
        ["复习", "fù xí", "réviser"],
        ["词典", "cí diǎn", "dictionnaire"],
        ["课本", "kè běn", "manuel"],
        ["笔记本", "bǐ jì běn", "ordinateur portable ; cahier"],
        ["课文", "kè wén", "texte du cours"],
        ["句子", "jù zi", "phrase"],
        ["身边", "shēn biān", "à côté de soi"],
        ["清楚", "qīng chu", "clair, clairement"],
        ["离开", "lí kāi", "quitter"],
      ],
      note: "先…然后…然后… ordonne les actions. 得 + adjectif (讲得很清楚) décrit la manière.",
      questions: [
        { q: "Où va l'auteur le week-end ?", options: ["Au bureau", "À la bibliothèque", "À l'hôtel", "Au stade"], answer: 1, why: "我去图书馆复习." },
        { q: "Qu'apporte-t-il ?", options: ["Un dictionnaire, un manuel et un ordinateur", "Un chat", "Des photos", "Un manteau"], answer: 0, why: "词典、课本和笔记本." },
        { q: "Que ne comprend-il pas ?", options: ["Une carte", "Une phrase", "Un mot anglais", "Un numéro"], answer: 1, why: "有一个句子我不懂." },
        { q: "Qui l'aide ?", options: ["Le directeur", "La fille à côté de lui", "Sa mère", "Un touriste"], answer: 1, why: "就问身边的女生." },
      ],
      open: ["Comment révisez-vous ?", "Décrivez votre lieu de travail préféré."],
    },

    {
      id: "r6",
      num: 6,
      title: "Un petit changement",
      text: "现在，很多人都关心环境。天气越来越热，这是一个很大的变化。我们可以从身边的小事做起：少开汽车，多走路；不用的时候关灯；买东西的时候，想想是不是真的需要。虽然一个人的帮助很小，但是大家一起做，就会有变化。",
      fr: "Aujourd'hui, beaucoup de gens se soucient de l'environnement. Le temps devient de plus en plus chaud : c'est un grand changement. Nous pouvons commencer par de petites choses autour de nous : moins conduire, marcher davantage ; éteindre les lumières quand on ne les utilise pas ; avant d'acheter, se demander si l'on en a vraiment besoin. L'aide d'une seule personne est petite, mais si tout le monde agit, il y aura du changement.",
      glossary: [
        ["关心", "guān xīn", "se soucier de"],
        ["环境", "huán jìng", "environnement"],
        ["越来越", "yuè lái yuè", "de plus en plus"],
        ["变化", "biàn huà", "changement"],
        ["身边", "shēn biān", "autour de soi"],
        ["汽车", "qì chē", "voiture"],
        ["关灯", "guān dēng", "éteindre la lumière"],
        ["需要", "xū yào", "avoir besoin de"],
        ["帮助", "bāng zhù", "aide, aider"],
      ],
      note: "从…做起 = commencer par…. 越…越… et 越来越 expriment la progression.",
      questions: [
        { q: "De quoi parle le texte ?", options: ["De la cuisine", "De l'environnement", "Du sport", "Des vacances"], answer: 1, why: "Le thème est 环境 et les petits gestes." },
        { q: "Que devient le temps ?", options: ["Plus froid", "De plus en plus chaud", "Plus sec", "Identique"], answer: 1, why: "天气越来越热." },
        { q: "Quel geste est cité ?", options: ["Prendre plus la voiture", "Éteindre les lumières", "Acheter plus", "Dormir plus"], answer: 1, why: "不用的时候关灯." },
        { q: "Quelle est la conclusion ?", options: ["Rien ne change", "Les petits gestes de tous font la différence", "Il faut arrêter de vivre", "Seul l'État agit"], answer: 1, why: "大家一起做，就会有变化." },
      ],
      open: ["Quels gestes faites-vous pour l'environnement ?", "Que signifie 从身边的小事做起 ?"],
    },
  ];
})();
