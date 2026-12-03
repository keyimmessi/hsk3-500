/* =========================================================
   HSK 3 · Contenus pédagogiques
   Grammaire (12 leçons), lectures (6 textes), culture, jeux de mots.
   Tout est hors ligne : aucun appel réseau nécessaire.
   ========================================================= */

(function () {
  "use strict";

  /* ------------------------------------------------------------------
     GRAMMAIRE
     Chaque leçon : { id, num, title, goal, rules[], examples[],
                     tip, exercises[] }
     Types d'exercice :
       qcm   : { type:"qcm", q, options[3-4], answer(index), why }
       fill  : { type:"fill", before, after, options[], answer, why }
       order : { type:"order", tokens[], answer, why }
     ------------------------------------------------------------------ */

  const GRAMMAR = [
    {
      id: "g1",
      num: 1,
      title: "Les classificateurs (量词)",
      goal: "Choisir le bon mot de mesure entre un nombre et un nom.",
      rules: [
        { zh: "个", py: "gè", fr: "classificateur général : personnes, objets courants", note: "En cas de doute, 个 est souvent accepté." },
        { zh: "本", py: "běn", fr: "livres, cahiers, dictionnaires", note: "一本词典, 两本书" },
        { zh: "张", py: "zhāng", fr: "objets plats : papier, carte, table, billet", note: "一张地图, 三张纸" },
        { zh: "件", py: "jiàn", fr: "vêtements, affaires, choses", note: "一件大衣, 一件事" },
        { zh: "双", py: "shuāng", fr: "paire : chaussures, chaussettes, baguettes", note: "一双鞋, 一双筷子" },
        { zh: "位", py: "wèi", fr: "personne, avec politesse", note: "一位校长, 两位客人" },
      ],
      examples: [
        { zh: "我有一个好朋友。", py: "Wǒ yǒu yí gè hǎo péngyou.", fr: "J'ai un bon ami." },
        { zh: "这本书很有意思。", py: "Zhè běn shū hěn yǒu yìsi.", fr: "Ce livre est très intéressant." },
        { zh: "桌子上有一张地图。", py: "Zhuōzi shang yǒu yì zhāng dìtú.", fr: "Il y a une carte sur la table." },
        { zh: "我买了两件大衣。", py: "Wǒ mǎi le liǎng jiàn dàyī.", fr: "J'ai acheté deux manteaux." },
        { zh: "这双鞋有点儿小。", py: "Zhè shuāng xié yǒudiǎnr xiǎo.", fr: "Cette paire de chaussures est un peu petite." },
      ],
      tip: "Le classificateur se place toujours entre le nombre et le nom : 数 + 量 + 名. On ne dit jamais 一词典.",
      exercises: [
        { type: "qcm", q: "Quel classificateur pour 词典 (dictionnaire) ?", options: ["张", "本", "双", "件"], answer: 1, why: "词典 est un livre : 一本词典." },
        { type: "fill", before: "桌子上有两", after: "地图。", options: ["本", "张", "双", "位"], answer: "张", why: "地图 est plat : 两张地图." },
        { type: "fill", before: "我买了一", after: "鞋。", options: ["件", "双", "张", "个"], answer: "双", why: "Les chaussures vont par paire : 一双鞋." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["我有一词典。", "我有一本词典。", "我有一本词典书。", "我有一词典本。"], answer: 1, why: "结构 = 数 + 量 + 名 : 一本词典." },
      ],
    },

    {
      id: "g2",
      num: 2,
      title: "的 · 地 · 得",
      goal: "Distinguer les trois particules de (de) selon ce qu'elles relient.",
      rules: [
        { zh: "的", py: "de", fr: "relie un déterminant à un nom : mon livre, une belle maison", note: "我的书 · 安静的房间" },
        { zh: "地", py: "de", fr: "transforme un adjectif en adverbe, devant un verbe", note: "慢慢地走 · 高兴地笑" },
        { zh: "得", py: "de", fr: "introduit le complément de degré après un verbe", note: "跑得很快 · 说得很好" },
      ],
      examples: [
        { zh: "这是我的笔记本。", py: "Zhè shì wǒ de bǐjìběn.", fr: "C'est mon ordinateur portable." },
        { zh: "他慢慢地走了。", py: "Tā mànman de zǒu le.", fr: "Il est parti lentement." },
        { zh: "她安静地看书。", py: "Tā ānjìng de kàn shū.", fr: "Elle lit tranquillement." },
        { zh: "他跑得很快。", py: "Tā pǎo de hěn kuài.", fr: "Il court vite." },
        { zh: "你说得很好。", py: "Nǐ shuō de hěn hǎo.", fr: "Tu parles très bien." },
      ],
      tip: "Moyen mnémotechnique : 的 + nom, 地 + verbe, 得 après le verbe. Si un nom suit, c'est 的 ; si un verbe suit, c'est 地.",
      exercises: [
        { type: "fill", before: "这是我", after: "词典。", options: ["的", "地", "得"], answer: "的", why: "词典 est un nom : 我的词典." },
        { type: "fill", before: "他高兴", after: "笑了。", options: ["的", "地", "得"], answer: "地", why: "笑 est un verbe : 高兴地笑." },
        { type: "fill", before: "她跑", after: "非常快。", options: ["的", "地", "得"], answer: "得", why: "Complément de degré après 跑 : 跑得非常快." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["他认真地学习。", "他认真得学习。", "他认真的学习。"], answer: 0, why: "学习 est un verbe, donc 认真地学习 (l'adverbe se forme avec 地)." },
      ],
    },

    {
      id: "g3",
      num: 3,
      title: "Le passé avec 了",
      goal: "Raconter une action terminée et la nier correctement avec 没.",
      rules: [
        { zh: "动词 + 了", py: "dòngcí + le", fr: "action accomplie, terminée", note: "我买了一本书。" },
        { zh: "没(有) + 动词", py: "méi(yǒu) + dòngcí", fr: "négation du passé : jamais de 了", note: "我没买书。" },
        { zh: "……了", py: "…… le", fr: "changement d'état, nouveauté", note: "下雨了。 · 他来了。" },
      ],
      examples: [
        { zh: "我买了一本词典。", py: "Wǒ mǎi le yì běn cídiǎn.", fr: "J'ai acheté un dictionnaire." },
        { zh: "他去年去了北方。", py: "Tā qùnián qù le běifāng.", fr: "L'an dernier, il est allé dans le Nord." },
        { zh: "我没吃早饭。", py: "Wǒ méi chī zǎofàn.", fr: "Je n'ai pas mangé le petit-déjeuner." },
        { zh: "天气冷了。", py: "Tiānqì lěng le.", fr: "Le temps est devenu froid." },
      ],
      tip: "Règle d'or : 没 et 了 ne se rencontrent jamais dans la même proposition. 我没去了 est impossible.",
      exercises: [
        { type: "fill", before: "我昨天", after: "一本词典。", options: ["买了", "没买", "买"], answer: "买了", why: "Action terminée : 买了." },
        { type: "fill", before: "他", after: "吃早饭。", options: ["没", "没吃", "吃了"], answer: "没吃", why: "Négation du passé : 没 + verbe, sans 了." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["我没买了书。", "我没买书。", "我没买了书了。", "我不买了书。"], answer: 1, why: "Après 没, on enlève 了." },
        { type: "order", tokens: ["我", "昨天", "买", "了", "两本", "书"], answer: "我昨天买了两本书。", why: "Ordre : sujet + temps + verbe + 了 + quantité + nom." },
      ],
    },

    {
      id: "g4",
      num: 4,
      title: "L'expérience avec 过",
      goal: "Dire « j'ai déjà fait » et « je n'ai jamais fait ».",
      rules: [
        { zh: "动词 + 过", py: "dòngcí + guo", fr: "expérience vécue au moins une fois", note: "我去过北京。" },
        { zh: "没(有) + 动词 + 过", py: "méi(yǒu) + dòngcí + guo", fr: "n'avoir jamais fait", note: "我没去过上海。" },
        { difference: "了 vs 过", fr: "了 = action terminée dans un moment précis ; 过 = expérience, sans date précise.", note: "我昨天看了这个电影。 / 我看过这个电影。" },
      ],
      examples: [
        { zh: "我去过北京。", py: "Wǒ qù guo Běijīng.", fr: "Je suis déjà allé à Pékin." },
        { zh: "他看过这个电影。", py: "Tā kàn guo zhège diànyǐng.", fr: "Il a déjà vu ce film." },
        { zh: "我没去过上海。", py: "Wǒ méi qù guo Shànghǎi.", fr: "Je ne suis jamais allé à Shanghai." },
        { zh: "你吃过中国菜吗？", py: "Nǐ chī guo Zhōngguó cài ma?", fr: "As-tu déjà goûté de la cuisine chinoise ?" },
      ],
      tip: "过 se place juste après le verbe, jamais avant. Et avec 没, on garde 过 : 没去过 (et non 没去了).",
      exercises: [
        { type: "fill", before: "你", after: "中国菜吗？", options: ["吃", "吃过", "吃了"], answer: "吃过", why: "Expérience : verbe + 过." },
        { type: "fill", before: "我", after: "上海。", options: ["没去过", "没去", "不去过"], answer: "没去过", why: "Négation de l'expérience : 没 + verbe + 过." },
        { type: "qcm", q: "Quelle phrase exprime une expérience (et non une action datée) ?", options: ["我昨天去了北京。", "我去过北京。", "我要去北京。", "我没去北京。"], answer: 1, why: "过 = expérience vécue." },
        { type: "order", tokens: ["我", "以前", "看", "过", "这个", "电影"], answer: "我以前看过这个电影。", why: "Le complément d'expérience 过 suit immédiatement le verbe." },
      ],
    },

    {
      id: "g5",
      num: 5,
      title: "着 et 正在 : l'action en cours",
      goal: "Décrire une action en train de se dérouler ou un état qui dure.",
      rules: [
        { zh: "正在 + 动词", py: "zhèngzài + dòngcí", fr: "action en train de se faire, maintenant", note: "他正在打电话。" },
        { zh: "动词 + 着", py: "dòngcí + zhe", fr: "état qui continue : porte ouverte, pluie qui tombe", note: "门开着。 · 下着雨。" },
        { zh: "一边……一边……", py: "yìbiān… yìbiān…", fr: "faire deux choses en même temps", note: "一边听音乐，一边做作业。" },
      ],
      examples: [
        { zh: "他正在打电话。", py: "Tā zhèngzài dǎ diànhuà.", fr: "Il est en train de téléphoner." },
        { zh: "门开着。", py: "Mén kāi zhe.", fr: "La porte est ouverte." },
        { zh: "外面下着雨。", py: "Wàimiàn xià zhe yǔ.", fr: "Dehors, il pleut." },
        { zh: "她一边听音乐，一边做作业。", py: "Tā yìbiān tīng yīnyuè, yìbiān zuò zuòyè.", fr: "Elle écoute de la musique en faisant ses devoirs." },
      ],
      tip: "正在 insiste sur le moment précis ; 着 décrit plutôt un état qui se prolonge. Les deux peuvent se combiner : 他正在写着字.",
      exercises: [
        { type: "fill", before: "他", after: "打电话。", options: ["正在", "着", "过"], answer: "正在", why: "Action en cours : 正在 + verbe." },
        { type: "fill", before: "窗户开", after: "。", options: ["着", "了", "过"], answer: "着", why: "État qui dure : 开着." },
        { type: "qcm", q: "Quelle phrase signifie « il pleut (en ce moment) » ?", options: ["外面下雨了。", "外面下着雨。", "外面下过雨。", "外面要下雨。"], answer: 1, why: "着 décrit l'état en cours." },
        { type: "order", tokens: ["她", "一边", "听", "音乐", "一边", "做", "作业"], answer: "她一边听音乐一边做作业。", why: "Structure 一边…一边… : les deux actions sont simultanées." },
      ],
    },

    {
      id: "g6",
      num: 6,
      title: "La construction 把",
      goal: "Déplacer, transformer ou achever un objet connu : « prendre X et le… ».",
      rules: [
        { zh: "主语 + 把 + 宾语 + 动词 + 其他", py: "zhǔyǔ + bǎ + bīnyǔ + dòngcí + qítā", fr: "l'objet est défini et subit l'action", note: "我把书放在桌子上了。" },
        { zh: "把……放在……", py: "bǎ… fàng zài…", fr: "placer un objet quelque part", note: "把手机放在包里。" },
        { zh: "没 + 把……", py: "méi + bǎ…", fr: "négation : l'action n'a pas été menée à bien", note: "他没把作业做完。" },
      ],
      examples: [
        { zh: "我把书放在桌子上了。", py: "Wǒ bǎ shū fàng zài zhuōzi shang le.", fr: "J'ai posé le livre sur la table." },
        { zh: "请把窗户打开。", py: "Qǐng bǎ chuānghu dǎkāi.", fr: "Ouvre la fenêtre, s'il te plaît." },
        { zh: "他把作业做完了。", py: "Tā bǎ zuòyè zuò wán le.", fr: "Il a fini ses devoirs." },
        { zh: "我没把手机带来。", py: "Wǒ méi bǎ shǒujī dàilái.", fr: "Je n'ai pas apporté mon téléphone." },
      ],
      tip: "把 n'est pas un verbe : c'est une marque qui déplace l'objet devant le verbe. Le verbe doit être suivi de quelque chose (了, 完, 在…, 给…).",
      exercises: [
        { type: "order", tokens: ["我", "把", "书", "放", "在", "桌子", "上", "了"], answer: "我把书放在桌子上了。", why: "把 + objet + verbe + 在 + lieu + 了." },
        { type: "fill", before: "请", after: "窗户关上。", options: ["把", "被", "比"], answer: "把", why: "On agit sur la fenêtre : 把窗户关上." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["我把书看了。", "我把书放在桌子上了。", "我书把放在桌子上了。", "我被书放在桌子上了。"], answer: 1, why: "把 + objet + verbe + complément de lieu." },
        { type: "qcm", q: "Comment dire « il n'a pas fini ses devoirs » ?", options: ["他没把作业做完。", "他不把作业做完。", "他没把作业做了完。", "他别把作业做完。"], answer: 0, why: "Négation : 没 + 把 + objet + verbe + 完." },
      ],
    },

    {
      id: "g7",
      num: 7,
      title: "La construction 被 (passif)",
      goal: "Dire que quelque chose a subi une action : « a été… ».",
      rules: [
        { zh: "主语 + 被 + (agent) + 动词 + 其他", py: "zhǔyǔ + bèi + (agent) + dòngcí + qítā", fr: "le sujet subit l'action", note: "杯子被弟弟打破了。" },
        { zh: "被……给……", py: "bèi… gěi…", fr: "forme familière, 给 est optionnel", note: "我的手机被偷了。" },
        { zh: "没 + 被……", py: "méi + bèi…", fr: "négation", note: "窗户没被打开。" },
      ],
      examples: [
        { zh: "我的手机被摔坏了。", py: "Wǒ de shǒujī bèi shuāi huài le.", fr: "Mon téléphone a été cassé (en tombant)." },
        { zh: "房间被我们打扫干净了。", py: "Fángjiān bèi wǒmen dǎsǎo gānjìng le.", fr: "La chambre a été nettoyée par nous." },
        { zh: "那本书被他拿走了。", py: "Nà běn shū bèi tā ná zǒu le.", fr: "Ce livre a été emporté par lui." },
        { zh: "窗户没被打开。", py: "Chuānghu méi bèi dǎkāi.", fr: "La fenêtre n'a pas été ouverte." },
      ],
      tip: "被 est l'inverse de 把 : 把 met l'objet après le sujet actif ; 被 met l'objet en tête et l'agent après 被.",
      exercises: [
        { type: "fill", before: "我的自行车", after: "人骑走了。", options: ["被", "把", "比"], answer: "被", why: "Le vélo subit l'action : 被 + agent + verbe." },
        { type: "qcm", q: "Transformer « 弟弟打破了杯子 » au passif.", options: ["杯子被弟弟打破了。", "弟弟被杯子打破了。", "杯子把弟弟打破了。", "杯子被打破了弟弟。"], answer: 0, why: "L'objet devient sujet, l'agent passe après 被." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["房间被我们打扫干净了。", "房间被我们打扫干净。", "我们被房间打扫干净了。", "房间把我们打扫干净了。"], answer: 0, why: "被 + agent + verbe + résultat + 了." },
        { type: "fill", before: "窗户", after: "打开。", options: ["没被", "不被", "没把"], answer: "没被", why: "Négation du passif : 没被 + verbe." },
      ],
    },

    {
      id: "g8",
      num: 8,
      title: "Comparer avec 比",
      goal: "Comparer deux personnes ou deux choses, et nuancer la différence.",
      rules: [
        { zh: "A + 比 + B + 形容词", py: "A bǐ B + xíngróngcí", fr: "A est plus… que B", note: "今天比昨天冷。" },
        { zh: "A + 比 + B + 形容词 + 一点儿 / 得多", py: "bǐ… yìdiǎnr / de duō", fr: "un peu plus / beaucoup plus", note: "他比我高一点儿。" },
        { zh: "A + 没有 + B + (那么) + 形容词", py: "méiyǒu… nàme…", fr: "A n'est pas aussi… que B", note: "我的汉语没有他那么好。" },
        { zh: "A + 跟 + B + 一样 + 形容词", py: "gēn… yíyàng…", fr: "A est aussi… que B", note: "这两个词的意思一样。" },
      ],
      examples: [
        { zh: "今天比昨天冷。", py: "Jīntiān bǐ zuótiān lěng.", fr: "Aujourd'hui, il fait plus froid qu'hier." },
        { zh: "他比我高一点儿。", py: "Tā bǐ wǒ gāo yìdiǎnr.", fr: "Il est un peu plus grand que moi." },
        { zh: "我的汉语没有他那么好。", py: "Wǒ de Hànyǔ méiyǒu tā nàme hǎo.", fr: "Mon chinois n'est pas aussi bon que le sien." },
        { zh: "这两个词的意思一样。", py: "Zhè liǎng gè cí de yìsi yíyàng.", fr: "Ces deux mots ont le même sens." },
      ],
      tip: "Avec 比, on n'utilise jamais 很 devant l'adjectif : 今天比昨天很冷 est fautif. On dira 更冷 ou 冷得多.",
      exercises: [
        { type: "fill", before: "今天", after: "昨天冷。", options: ["比", "被", "把"], answer: "比", why: "Comparaison : A 比 B + adjectif." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["今天比昨天很冷。", "今天比昨天冷得多。", "今天比昨天很冷得多。", "今天比昨天冷很。"], answer: 1, why: "Pas de 很 après 比 ; on emploie 得多 pour « beaucoup plus »." },
        { type: "fill", before: "我的汉语", after: "他那么好。", options: ["没有", "不比", "不如"], answer: "没有", why: "A 没有 B (那么) + adjectif = A n'est pas aussi… que B." },
        { type: "order", tokens: ["他", "比", "我", "高", "一点儿"], answer: "他比我高一点儿。", why: "Ordre : A 比 B + adjectif + 一点儿." },
      ],
    },

    {
      id: "g9",
      num: 9,
      title: "Les connecteurs logiques",
      goal: "Enchaîner cause, concession, addition et condition.",
      rules: [
        { zh: "因为……所以……", py: "yīnwèi… suǒyǐ…", fr: "parce que… donc…", note: "因为下雨，所以我们没去公园。" },
        { zh: "虽然……但是……", py: "suīrán… dànshì…", fr: "bien que… cependant…", note: "虽然很难，但是很有意思。" },
        { zh: "不但……而且……", py: "búdàn… érqiě…", fr: "non seulement… mais aussi…", note: "他不但聪明，而且努力。" },
        { zh: "如果……就……", py: "rúguǒ… jiù…", fr: "si… alors…", note: "如果明天下雨，我们就不去。" },
        { zh: "只有……才……", py: "zhǐyǒu… cái…", fr: "seulement si… (alors)", note: "只有多练习，才能说好。" },
      ],
      examples: [
        { zh: "因为下雨，所以我们没去公园。", py: "Yīnwèi xià yǔ, suǒyǐ wǒmen méi qù gōngyuán.", fr: "Comme il pleuvait, nous ne sommes pas allés au parc." },
        { zh: "虽然这个字很难，但是我记住了。", py: "Suīrán zhège zì hěn nán, dànshì wǒ jì zhù le.", fr: "Bien que ce caractère soit difficile, je l'ai mémorisé." },
        { zh: "他不但聪明，而且很努力。", py: "Tā búdàn cōngming, érqiě hěn nǔlì.", fr: "Il est non seulement intelligent, mais aussi travailleur." },
        { zh: "如果明天天气好，我们就去公园。", py: "Rúguǒ míngtiān tiānqì hǎo, wǒmen jiù qù gōngyuán.", fr: "S'il fait beau demain, nous irons au parc." },
      ],
      tip: "En chinois, les deux parties de la paire sont souvent présentes, contrairement au français où l'on peut sous-entendre la seconde.",
      exercises: [
        { type: "fill", before: "________ 下雨，", after: "我们没去公园。", options: ["因为", "虽然", "如果"], answer: "因为", why: "Cause + conséquence : 因为…所以…" },
        { type: "fill", before: "________ 很难，", after: "很有意思。", options: ["虽然", "因为", "只有"], answer: "虽然", why: "Concession : 虽然…但是…" },
        { type: "qcm", q: "Quel connecteur complète : « 他不但聪明，____ 很努力 » ?", options: ["但是", "而且", "所以", "因为"], answer: 1, why: "Addition : 不但…而且…" },
        { type: "order", tokens: ["如果", "明天", "下雨", "我们", "就", "不", "去"], answer: "如果明天下雨我们就不去。", why: "Condition : 如果…就…. (La virgule est optionnelle à l'écrit.)" },
      ],
    },

    {
      id: "g10",
      num: 10,
      title: "越来越 et 越……越……",
      goal: "Exprimer une progression : « de plus en plus ».",
      rules: [
        { zh: "越来越 + 形容词", py: "yuè lái yuè + xíngróngcí", fr: "de plus en plus…", note: "天气越来越冷了。" },
        { zh: "越 + 动词 + 越 + 形容词", py: "yuè + dòngcí + yuè + xíngróngcí", fr: "plus on…, plus…", note: "他越说越快。" },
        { zh: "越来越 + 心理动词", py: "yuè lái yuè + dòngcí", fr: "aimer de plus en plus", note: "我越来越喜欢汉语。" },
      ],
      examples: [
        { zh: "天气越来越冷了。", py: "Tiānqì yuè lái yuè lěng le.", fr: "Il fait de plus en plus froid." },
        { zh: "他的汉语越来越好。", py: "Tā de Hànyǔ yuè lái yuè hǎo.", fr: "Son chinois est de mieux en mieux." },
        { zh: "他越说越快。", py: "Tā yuè shuō yuè kuài.", fr: "Plus il parle, plus il parle vite." },
        { zh: "我越来越喜欢这个城市。", py: "Wǒ yuè lái yuè xǐhuan zhège chéngshì.", fr: "J'aime de plus en plus cette ville." },
      ],
      tip: "越来越 n'accepte pas de complément de degré : on ne dit pas 越来越很冷. Le 了 final marque le changement.",
      exercises: [
        { type: "fill", before: "天气", after: "冷了。", options: ["越来越", "越说越", "非常"], answer: "越来越", why: "Progression avec un adjectif : 越来越 + adj." },
        { type: "fill", before: "他", after: "快。", options: ["越说越", "越来越", "越说"], answer: "越说越", why: "Deux verbes/adjectifs corrélés : 越说越快." },
        { type: "qcm", q: "Quelle phrase est correcte ?", options: ["天气越来越很冷。", "天气越来越冷。", "天气越来冷。", "天气越来越冷了很。"], answer: 1, why: "Pas de 很 après 越来越." },
        { type: "order", tokens: ["我", "越来越", "喜欢", "这个", "城市"], answer: "我越来越喜欢这个城市。", why: "越来越 peut aussi précéder un verbe psychologique." },
      ],
    },

    {
      id: "g11",
      num: 11,
      title: "Les adverbes 才 · 就 · 都 · 也 · 还",
      goal: "Nuancer le temps et l'insistance avec les adverbes fréquents.",
      rules: [
        { zh: "才", py: "cái", fr: "seulement (tard, difficilement) ; insiste sur la tardiveté", note: "他十点才来。" },
        { zh: "就", py: "jiù", fr: "déjà, aussitôt, seulement (tôt, facilement)", note: "我八点就起床了。" },
        { zh: "都", py: "dōu", fr: "tous, tout ; « déjà » avec une nuance d'insistance", note: "我们都喜欢中国菜。" },
        { zh: "也", py: "yě", fr: "aussi, non plus", note: "她也是学生。" },
        { zh: "还", py: "hái", fr: "encore, toujours ; en plus", note: "他还在睡觉。" },
      ],
      examples: [
        { zh: "我八点就起床了。", py: "Wǒ bā diǎn jiù qǐchuáng le.", fr: "Je me suis levé dès huit heures." },
        { zh: "他十点才来。", py: "Tā shí diǎn cái lái.", fr: "Il n'est arrivé qu'à dix heures." },
        { zh: "我们都喜欢中国菜。", py: "Wǒmen dōu xǐhuan Zhōngguó cài.", fr: "Nous aimons tous la cuisine chinoise." },
        { zh: "她也是学生。", py: "Tā yě shì xuésheng.", fr: "Elle est aussi étudiante." },
        { zh: "他还在睡觉。", py: "Tā hái zài shuìjiào.", fr: "Il dort encore." },
      ],
      tip: "才 et 就 s'opposent : 就 = plus tôt / plus facile que prévu ; 才 = plus tard / plus difficile que prévu.",
      exercises: [
        { type: "fill", before: "他十点", after: "来。", options: ["才", "就", "也"], answer: "才", why: "Arrivée tardive : 才." },
        { type: "fill", before: "我八点", after: "起床了。", options: ["就", "才", "还"], answer: "就", why: "Très tôt, dès huit heures : 就." },
        { type: "qcm", q: "Quel adverbe signifie « tous » ?", options: ["也", "还", "都", "才"], answer: 2, why: "都 = tous / tout." },
        { type: "fill", before: "他", after: "在睡觉，别打扰他。", options: ["还", "就", "才"], answer: "还", why: "还 = encore, toujours en cours." },
      ],
    },

    {
      id: "g12",
      num: 12,
      title: "Les compléments : 得, 完, 到, 开",
      goal: "Dire comment une action se fait et où elle aboutit.",
      rules: [
        { zh: "动词 + 得 + 形容词", py: "dòngcí + de + xíngróngcí", fr: "comment l'action est réalisée", note: "他跑得很快。" },
        { zh: "动词 + 完", py: "dòngcí + wán", fr: "action menée jusqu'au bout", note: "我吃完了。" },
        { zh: "动词 + 到", py: "dòngcí + dào", fr: "résultat atteint, obtention", note: "我收到了他的信。" },
        { zh: "动词 + 开", py: "dòngcí + kāi", fr: "ouverture, séparation", note: "请打开窗户。" },
      ],
      examples: [
        { zh: "他说得很好。", py: "Tā shuō de hěn hǎo.", fr: "Il parle très bien." },
        { zh: "我吃完了。", py: "Wǒ chī wán le.", fr: "J'ai fini de manger." },
        { zh: "请打开窗户。", py: "Qǐng dǎkāi chuānghu.", fr: "Ouvre la fenêtre, s'il te plaît." },
        { zh: "你看得懂吗？", py: "Nǐ kàn de dǒng ma?", fr: "Tu arrives à comprendre en lisant ?" },
      ],
      tip: "Le complément de degré avec 得 est nié avec 不 : 跑得不快. La question se forme avec 得…吗 ?",
      exercises: [
        { type: "fill", before: "他跑", after: "很快。", options: ["得", "的", "地"], answer: "得", why: "Complément de manière après le verbe : 跑得很快." },
        { type: "fill", before: "我吃", after: "了。", options: ["完", "开", "到"], answer: "完", why: "Action achevée : 吃完." },
        { type: "qcm", q: "Comment dire « il ne court pas vite » ?", options: ["他跑得不快。", "他不跑得快。", "他跑得很快不。", "他跑不得快。"], answer: 0, why: "Négation du complément : 得 + 不 + adjectif." },
        { type: "order", tokens: ["请", "把", "窗户", "打", "开"], answer: "请把窗户打开。", why: "把 + objet + verbe + 开 (complément de résultat)." },
      ],
    },
  ];

  /* ------------------------------------------------------------------
     LECTURES
     { id, num, title, level, text, fr, glossary[[zh,py,fr]], note,
       questions[{q,options,answer,why}], open[] }
     ------------------------------------------------------------------ */

  const READINGS = [
    {
      id: "r1",
      num: 1,
      title: "Une nouvelle maison",
      text: "上个月，我家搬家了。新房子不太大，但是很安静。旁边住着一位老阿姨，她常常帮助我们。周末，我和爱人一起打扫房间，然后去附近的公园散步。现在，我越来越喜欢这个新家。",
      fr: "Le mois dernier, ma famille a déménagé. La nouvelle maison n'est pas très grande, mais elle est calme. À côté habite une vieille tante qui nous aide souvent. Le week-end, mon conjoint et moi rangeons la maison, puis nous allons nous promener dans le parc voisin. Maintenant, j'aime de plus en plus cette nouvelle maison.",
      glossary: [
        ["搬家", "bān jiā", "déménager"],
        ["安静", "ān jìng", "calme"],
        ["阿姨", "ā yí", "tante (côté maternel) ; femme d'âge mûr"],
        ["帮助", "bāng zhù", "aider"],
        ["周末", "zhōu mò", "week-end"],
        ["打扫", "dǎ sǎo", "nettoyer, ranger"],
        ["附近", "fù jìn", "à proximité"],
        ["散步", "sàn bù", "se promener"],
        ["越来越", "yuè lái yuè", "de plus en plus"],
      ],
      note: "Remarquez 住着 (habiter, état durable) et 越来越喜欢 (aimer de plus en plus).",
      questions: [
        { q: "Quand la famille a-t-elle déménagé ?", options: ["La semaine dernière", "Le mois dernier", "L'année dernière", "Hier"], answer: 1, why: "上个月 = le mois dernier." },
        { q: "Comment est la nouvelle maison ?", options: ["Grande et bruyante", "Petite mais calme", "Grande et calme", "Petite et sombre"], answer: 1, why: "不太大，但是很安静." },
        { q: "Qui les aide souvent ?", options: ["Un voisin", "Une vieille tante", "Un professeur", "Leur enfant"], answer: 1, why: "旁边住着一位老阿姨，她常常帮助我们." },
        { q: "Que font-ils le week-end ?", options: ["Ils travaillent", "Ils vont au cinéma", "Ils rangent et se promènent", "Ils déménagent"], answer: 2, why: "打扫房间，然后去附近的公园散步." },
      ],
      open: ["Que faites-vous le week-end ?", "Décrivez votre maison avec 3 adjectifs."],
    },

    {
      id: "r2",
      num: 2,
      title: "Une journée au bureau",
      text: "王老师每天早上八点到办公室。他先看电子邮件，然后安排今天的工作。上午十点，他跟别人一起开会。下午，他打印材料，复印地图。虽然工作很忙，但是他觉得很有意思。下班以后，他常常去公司附近的饭馆吃饭。",
      fr: "M. Wang arrive au bureau chaque matin à huit heures. Il lit d'abord ses e-mails, puis organise son travail de la journée. À dix heures, il participe à une réunion avec d'autres personnes. L'après-midi, il imprime des documents et photocopie des cartes. Bien que le travail soit très occupé, il le trouve intéressant. Après le travail, il va souvent manger dans un restaurant près de l'entreprise.",
      glossary: [
        ["办公室", "bàn gōng shì", "bureau"],
        ["电子邮件", "diàn zǐ yóu jiàn", "e-mail"],
        ["安排", "ān pái", "organiser, prévoir"],
        ["开会", "kāi huì", "avoir une réunion"],
        ["打印", "dǎ yìn", "imprimer"],
        ["复印", "fù yìn", "photocopier"],
        ["忙", "máng", "occupé"],
        ["下班", "xià bān", "finir le travail"],
        ["饭馆", "fàn guǎn", "restaurant"],
      ],
      note: "先…然后… organise les étapes. 虽然…但是… oppose deux idées.",
      questions: [
        { q: "À quelle heure arrive-t-il au bureau ?", options: ["Sept heures", "Huit heures", "Neuf heures", "Dix heures"], answer: 1, why: "每天早上八点到办公室." },
        { q: "Que fait-il en premier ?", options: ["Il imprime", "Il lit ses e-mails", "Il mange", "Il téléphone"], answer: 1, why: "他先看电子邮件." },
        { q: "Que pense-t-il de son travail ?", options: ["Il est ennuyeux", "Il est difficile et inutile", "Il est intéressant", "Il est trop facile"], answer: 2, why: "他觉得很有意思." },
        { q: "Où mange-t-il après le travail ?", options: ["À la maison", "Au bureau", "Dans un restaurant près de l'entreprise", "Au parc"], answer: 2, why: "公司附近的饭馆." },
      ],
      open: ["Décrivez votre journée de travail en 4 phrases.", "Quel est votre outil de travail préféré ?"],
    },

    {
      id: "r3",
      num: 3,
      title: "L'hiver dans le Nord",
      text: "冬天，我们坐火车去了北方。北方比我们那儿冷得多。外面常常下雪，风也很大。我们穿着厚厚的大衣，戴着帽子，在雪地上慢慢地走。虽然天气很冷，但是风景特别美。我照了很多照片，回来给朋友们看。",
      fr: "En hiver, nous sommes allés dans le Nord en train. Dans le Nord, il fait beaucoup plus froid que chez nous. Dehors, il neige souvent et le vent est fort. Nous portions d'épais manteaux et des bonnets, et nous marchions lentement sur la neige. Bien qu'il fasse très froid, le paysage est magnifique. J'ai pris beaucoup de photos et je les ai montrées à mes amis à mon retour.",
      glossary: [
        ["冬天", "dōng tiān", "hiver"],
        ["火车", "huǒ chē", "train"],
        ["北方", "běi fāng", "le Nord"],
        ["下雪", "xià xuě", "neiger"],
        ["大衣", "dà yī", "manteau"],
        ["戴", "dài", "porter (chapeau, lunettes, montre)"],
        ["风景", "fēng jǐng", "paysage"],
        ["照片", "zhào piàn", "photo"],
      ],
      note: "比…得多 = beaucoup plus… que. 虽然…但是… encadre la concession.",
      questions: [
        { q: "Comment sont-ils allés dans le Nord ?", options: ["En avion", "En train", "En voiture", "À pied"], answer: 1, why: "坐火车去了北方." },
        { q: "Quel temps fait-il là-bas ?", options: ["Chaud et sec", "Froid, avec de la neige et du vent", "Pluvieux", "Venteux et chaud"], answer: 1, why: "冷得多，下雪，风也很大." },
        { q: "Que porte la famille ?", options: ["Des robes", "Des manteaux et des bonnets", "Des shorts", "Des costumes"], answer: 1, why: "穿着厚厚的大衣，戴着帽子." },
        { q: "Que fait l'auteur avec les photos ?", options: ["Il les vend", "Il les montre à ses amis", "Il les jette", "Il les imprime"], answer: 1, why: "回来给朋友们看." },
      ],
      open: ["Aimez-vous l'hiver ? Pourquoi ?", "Décrivez un paysage avec 虽然…但是…."],
    },

    {
      id: "r4",
      num: 4,
      title: "La course",
      text: "下个月，学校要开运动会，我参加了跑步比赛。为了比赛，我每天早上锻炼一个小时。开始的时候，我跑得很慢，也很累。但是我没有停下。现在，我跑得比以前快多了。比赛那天，很多朋友来帮助我。我希望自己能成功。",
      fr: "Le mois prochain, l'école organise une rencontre sportive et je participe à la course. Pour cette compétition, je m'entraîne une heure chaque matin. Au début, je courais lentement et j'étais très fatigué. Mais je ne me suis pas arrêté. Maintenant, je cours beaucoup plus vite qu'avant. Le jour de la course, beaucoup d'amis viendront m'aider. J'espère réussir.",
      glossary: [
        ["运动会", "yùn dòng huì", "rencontre sportive"],
        ["参加", "cān jiā", "participer"],
        ["跑步", "pǎo bù", "courir"],
        ["为了", "wèi le", "pour, afin de"],
        ["锻炼", "duàn liàn", "faire du sport, s'entraîner"],
        ["累", "lèi", "fatigué"],
        ["以前", "yǐ qián", "avant, auparavant"],
        ["成功", "chéng gōng", "réussir"],
      ],
      note: "跑得比以前快多了 : 得 introduit le complément, 比…多 exprime l'écart.",
      questions: [
        { q: "Quelle compétition prépare l'auteur ?", options: ["Le saut", "La course", "Le basketball", "La natation"], answer: 1, why: "参加了跑步比赛." },
        { q: "Combien de temps s'entraîne-t-il chaque matin ?", options: ["Une demi-heure", "Une heure", "Deux heures", "Trois heures"], answer: 1, why: "锻炼一个小时." },
        { q: "Comment courait-il au début ?", options: ["Vite et facilement", "Lentement et en étant fatigué", "Sans effort", "Il ne courait pas"], answer: 1, why: "开始的时候，我跑得很慢，也很累." },
        { q: "Que souhaite-t-il ?", options: ["Gagner de l'argent", "Réussir", "Voyager", "Dormir"], answer: 1, why: "我希望自己能成功." },
      ],
      open: ["Quel sport pratiquez-vous ?", "Racontez un progrès avec 越来越…"],
    },

    {
      id: "r5",
      num: 5,
      title: "Apprendre le chinois",
      text: "我学汉语已经两年了。刚开始，我觉得汉字很难，发音也不容易。我的老师告诉我：每天学二十个词，多听、多说、多写。我按照老师的方法学习，每天都复习。现在，我能看懂简单的报纸，也能跟中国人聊天儿。虽然还会出错，但是我不怕。我相信，只要努力，就一定能学好。",
      fr: "J'apprends le chinois depuis deux ans. Au début, je trouvais les caractères difficiles et la prononciation pas facile. Mon professeur m'a dit : apprends vingt mots par jour, écoute, parle et écris beaucoup. Je suis sa méthode et je révise chaque jour. Maintenant, je peux lire des journaux simples et discuter avec des Chinois. Même si je fais encore des erreurs, je n'ai pas peur. Je crois que tant qu'on travaille, on peut réussir.",
      glossary: [
        ["已经", "yǐ jīng", "déjà"],
        ["刚开始", "gāng kāi shǐ", "au tout début"],
        ["发音", "fā yīn", "prononciation"],
        ["按照", "àn zhào", "selon, d'après"],
        ["复习", "fù xí", "réviser"],
        ["报纸", "bào zhǐ", "journal"],
        ["聊天儿", "liáo tiānr", "discuter, bavarder"],
        ["出错", "chū cuò", "faire une erreur"],
      ],
      note: "只要…就… = tant que…, alors…. 已经…了 souligne une durée écoulée.",
      questions: [
        { q: "Depuis combien de temps apprend-il le chinois ?", options: ["Un an", "Deux ans", "Trois ans", "Six mois"], answer: 1, why: "已经两年了." },
        { q: "Que conseille le professeur ?", options: ["Voyager en Chine", "Apprendre 20 mots par jour", "Lire seulement", "Ne pas écrire"], answer: 1, why: "每天学二十个词，多听、多说、多写." },
        { q: "Que peut-il faire maintenant ?", options: ["Écrire un livre", "Lire des journaux simples et discuter", "Enseigner", "Traduire des romans"], answer: 1, why: "能看懂简单的报纸，也能跟中国人聊天儿." },
        { q: "Quelle est son attitude face aux erreurs ?", options: ["Il a peur", "Il arrête", "Il n'a pas peur", "Il se fâche"], answer: 2, why: "虽然还会出错，但是我不怕." },
      ],
      open: ["Quelle méthode utilisez-vous pour apprendre ?", "Écrivez 3 conseils pour un débutant."],
    },

    {
      id: "r6",
      num: 6,
      title: "Protéger la Terre",
      text: "现在，很多人都关心地球。天气越来越热，空气也不如以前干净。我们可以从身边的小事做起：少开车，多坐地铁；不用的时候关灯；买东西的时候少用塑料袋。虽然一个人的力量很小，但是大家一起做，就会有变化。",
      fr: "Aujourd'hui, beaucoup de gens se soucient de la Terre. Le temps devient de plus en plus chaud et l'air n'est plus aussi propre qu'avant. Nous pouvons commencer par de petites choses autour de nous : moins conduire, prendre plus le métro ; éteindre les lumières quand on ne les utilise pas ; utiliser moins de sacs plastique en faisant ses courses. La force d'une personne est petite, mais si tout le monde agit, il y aura du changement.",
      glossary: [
        ["关心", "guān xīn", "se soucier de"],
        ["地球", "dì qiú", "la Terre"],
        ["空气", "kōng qì", "l'air"],
        ["身边", "shēn biān", "autour de soi"],
        ["地铁", "dì tiě", "métro"],
        ["关灯", "guān dēng", "éteindre la lumière"],
        ["塑料袋", "sù liào dài", "sac plastique"],
        ["变化", "biàn huà", "changement"],
      ],
      note: "不如以前干净 = pas aussi propre qu'avant. 从…做起 = commencer par….",
      questions: [
        { q: "De quoi parle le texte ?", options: ["De la cuisine", "De la protection de la Terre", "Du sport", "Des vacances"], answer: 1, why: "Le thème est l'environnement et les petits gestes." },
        { q: "Comment est l'air aujourd'hui ?", options: ["Plus propre qu'avant", "Moins propre qu'avant", "Identique", "Parfait"], answer: 1, why: "空气也不如以前干净." },
        { q: "Quel geste est cité ?", options: ["Prendre plus la voiture", "Prendre le métro", "Acheter plus de sacs", "Allumer les lumières"], answer: 1, why: "少开车，多坐地铁." },
        { q: "Quelle est la conclusion ?", options: ["Rien ne change", "Les petits gestes de tous font la différence", "Il faut arrêter de vivre", "Seul l'État agit"], answer: 1, why: "大家一起做，就会有变化." },
      ],
      open: ["Quels gestes faites-vous pour l'environnement ?", "Que signifie 从身边的小事做起 ?"],
    },
  ];

  /* ------------------------------------------------------------------
     CULTURE & DÉTENTE
     ------------------------------------------------------------------ */

  const CULTURE = [
    { title: "春节", py: "Chūn Jié", fr: "Le Nouvel An chinois est la fête la plus importante : réunion de famille, repas de dumplings (饺子), enveloppes rouges (红包) et feux d'artifice pour chasser la mauvaise année." },
    { title: "中秋节", py: "Zhōngqiū Jié", fr: "La fête de la Lune, au quinzième jour du huitième mois lunaire : on mange des gâteaux de lune (月饼) et l'on contemple la pleine lune en famille." },
    { title: "茶", py: "chá", fr: "Le thé est une institution : thé vert (绿茶), thé noir (红茶), thé au jasmin. On dit 喝茶 (boire du thé) et non « boire de l'eau chaude ». " },
    { title: "筷子", py: "kuài zi", fr: "Les baguettes existent depuis plus de 3 000 ans. On ne les plante pas dans le riz (cela rappelle un rituel funéraire) et on ne les pose pas en croix." },
    { title: "熊猫", py: "xióng māo", fr: "Le panda géant est un symbole national. Il ne mange presque que du bambou et dort plus de dix heures par jour." },
    { title: "长城", py: "Cháng Chéng", fr: "La Grande Muraille s'étend sur plus de 20 000 km. Elle n'a pas été construite d'un seul coup : chaque dynastie a ajouté des sections." },
    { title: "汉字", py: "Hàn zì", fr: "Les caractères chinois sont des unités de sens, pas des lettres. Un caractère peut contenir un indice de sens (radical) et un indice de prononciation." },
    { title: "成语", py: "chéng yǔ", fr: "Les 成语 sont des expressions de quatre caractères, issues d'histoires anciennes. Elles condensent une morale en quatre signes, par exemple 画蛇添足 (ajouter des pattes à un serpent)." },
    { title: "红包", py: "hóng bāo", fr: "L'enveloppe rouge contient de l'argent offert lors des fêtes. Aujourd'hui, elle est aussi numérique, envoyée par WeChat." },
    { title: "太极拳", py: "Tài jí quán", fr: "Art martial lent et circulaire, pratiqué le matin dans les parcs. Il illustre le principe du yin et du yang : force dans la souplesse." },
  ];

  const TONGUE = [
    { text: "四是四，十是十，十四是十四，四十是四十。", py: "Sì shì sì, shí shì shí, shísì shì shísì, sìshí shì sìshí.", fr: "Quatre c'est quatre, dix c'est dix, quatorze c'est quatorze, quarante c'est quarante.", tip: "Entraîne l'opposition sì / shí : même voyelle, consonne et ton différents." },
    { text: "吃葡萄不吐葡萄皮，不吃葡萄倒吐葡萄皮。", py: "Chī pútáo bù tǔ pútáo pí, bù chī pútáo dào tǔ pútáo pí.", fr: "Qui mange du raisin ne recrache pas la peau ; qui n'en mange pas recrache pourtant la peau.", tip: "Exercice sur les tons 1/2 et sur 不 (bù) qui devient bú devant un 4e ton." },
    { text: "妈妈骑马，马慢，妈妈骂马。", py: "Māma qí mǎ, mǎ màn, māma mà mǎ.", fr: "Maman monte à cheval, le cheval est lent, maman gronde le cheval.", tip: "Trois tons différents sur la même syllabe ma : mā (1), mǎ (3), mà (4)." },
  ];

  const RIDDLES = [
    { q: "一口咬掉牛尾巴。（打一字）", a: "告", why: "牛 sans sa queue + 口 en bas = 告." },
    { q: "两个人坐在土上。（打一字）", a: "坐", why: "两个「人」+「土」= 坐." },
    { q: "太阳和月亮在一起。（打一字）", a: "明", why: "日 + 月 = 明, la lumière." },
    { q: "田里长出草。（打一字）", a: "苗", why: "艹 (herbe) au-dessus de 田 = 苗, jeune pousse." },
    { q: "半个月亮。（打一字）", a: "胖", why: "月 + 半 = 胖 (gras) ; jeu de mots sur la forme de la lune." },
  ];

  const TEACHER_TOPICS = [
    { keys: ["量词", "classificateur", "classificateurs", "mesure"], lesson: "g1" },
    { keys: ["的", "地", "得", "particule"], lesson: "g2" },
    { keys: ["了", "passé", "accompli"], lesson: "g3" },
    { keys: ["过", "expérience", "déjà"], lesson: "g4" },
    { keys: ["着", "正在", "encours", "progressif"], lesson: "g5" },
    { keys: ["把", "disposal"], lesson: "g6" },
    { keys: ["被", "passif"], lesson: "g7" },
    { keys: ["比", "comparaison", "comparer"], lesson: "g8" },
    { keys: ["因为", "所以", "虽然", "但是", "connecteur", "parceque"], lesson: "g9" },
    { keys: ["越来越", "progression"], lesson: "g10" },
    { keys: ["才", "就", "都", "也", "还", "adverbe"], lesson: "g11" },
    { keys: ["得", "complément", "complement", "完", "结果"], lesson: "g12" },
  ];

  window.HSK_CONTENT = {
    GRAMMAR: GRAMMAR,
    READINGS: READINGS,
    CULTURE: CULTURE,
    TONGUE: TONGUE,
    RIDDLES: RIDDLES,
    TEACHER_TOPICS: TEACHER_TOPICS,
  };
})();
