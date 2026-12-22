// Advice shown with the result.
// topics: what to study first at each starting level, in the language being learned,
// so students recognise the names in their coursebook.
// tips: how to train a skill, by the student's level in it (A, B or C).
window.BSADVICE = {
  topics: {
    en: {
      'A1.1': ['The verb "to be"', 'Numbers, days and family words', '"a", "an" and plurals', 'Introducing yourself'],
      'A1.2': ['Present simple and daily routine', '"there is / there are"', '"can" and "can’t"', 'Telling the time and prices'],
      'A2.1': ['Past simple, regular and irregular', 'Present continuous for now and for plans', '"some", "any", "much", "many"', 'Comparing people and places'],
      'A2.2': ['"going to" and "will"', 'Present perfect with "ever" and "never"', '"must", "should", "have to"', 'Reading notices, emails and messages'],
      'B1.1': ['Present perfect or past simple', 'First conditional', 'Past continuous in stories', 'Giving opinions with reasons'],
      'B1.2': ['Second conditional', 'Passive voice', 'Relative clauses with "who", "which", "that"', 'Linking words: "however", "although", "unless"'],
      'B2.1': ['Third conditional and "wish"', 'Reported speech', 'Common phrasal verbs', 'Following news reports and interviews'],
      'B2.2': ['Mixed conditionals', 'Modals about the past: "must have", "might have"', 'Fixed word pairs (collocations)', 'Recognising the writer’s opinion'],
      'C1.1': ['Inversion: "Rarely have I seen…"', 'Cleft sentences: "What matters is…"', 'Formal and informal register', 'Idioms in context'],
      'C1.2': ['Hedging: "it would appear that…"', 'Dense academic and opinion texts', 'Implied meaning and irony', 'Precise synonyms'],
      'C2.1': ['Literary and journalistic style', 'Wordplay and cultural references', 'Rare collocations', 'Summarising complex arguments'],
      'C2.2': ['Essays and long-form journalism', 'Subtle differences of tone', 'Regional accents and fast speech', 'Writing with your own style']
    },
    fr: {
      'A1.1': ['Les verbes « être » et « avoir »', 'Les nombres, les jours, la famille', '« un, une, des » et « le, la, les »', 'Se présenter'],
      'A1.2': ['Le présent des verbes en -er', 'La négation « ne… pas »', '« aller », « faire », « prendre »', 'L’heure, les prix, les achats'],
      'A2.1': ['Le passé composé', 'Le futur proche', '« du, de la, des » et les quantités', 'Comparer : « plus que », « moins que »'],
      'A2.2': ['L’imparfait', 'Les pronoms « le, la, lui, leur »', '« il faut », « devoir », « pouvoir »', 'Lire des annonces et des messages'],
      'B1.1': ['Passé composé ou imparfait', 'Le futur simple', 'Les pronoms « y » et « en »', 'Donner son avis et l’expliquer'],
      'B1.2': ['Le conditionnel présent', 'Le subjonctif après « il faut que »', '« qui, que, où, dont »', 'Les liens logiques : « pourtant », « donc », « malgré »'],
      'B2.1': ['Le plus-que-parfait', 'Les hypothèses avec « si »', 'Le discours indirect', 'Suivre un débat ou un reportage'],
      'B2.2': ['Le subjonctif : doute, but, concession', 'La voix passive et le gérondif', 'La nominalisation', 'Repérer l’opinion de l’auteur'],
      'C1.1': ['Les registres de langue', 'Les connecteurs soutenus : « or », « quoique »', 'Les expressions idiomatiques', 'L’argumentation nuancée'],
      'C1.2': ['L’implicite et l’ironie', 'Les textes d’opinion denses', 'Les nuances entre synonymes', 'La synthèse de documents'],
      'C2.1': ['Le style littéraire et le passé simple', 'Les références culturelles', 'Les figures de style', 'Le subjonctif imparfait à la lecture'],
      'C2.2': ['Les essais et les grands auteurs', 'Les écarts de ton les plus fins', 'L’éloquence et le discours', 'Écrire avec un style personnel']
    },
    es: {
      A1: ['«Ser», «estar» y «tener»', 'El presente de los verbos regulares', 'Los artículos y el género', 'Presentarse, la hora y los precios'],
      A2: ['El pretérito indefinido', '«Ir a» y los planes', 'Los pronombres «lo, la, le»', '«Gustar» y las comparaciones'],
      B1: ['Indefinido o imperfecto', 'El futuro y el condicional', 'El presente de subjuntivo', '«Por» y «para»'],
      B2: ['El imperfecto de subjuntivo', 'Las oraciones con «si»', 'El estilo indirecto', 'Entender la opinión en artículos y debates'],
      C1: ['Los conectores formales', 'Las expresiones idiomáticas', 'La ironía y lo implícito', 'Los matices entre sinónimos'],
      C2: ['La prosa literaria y el ensayo', 'Los registros y las variedades del español', 'Los juegos de palabras', 'Un estilo propio al escribir']
    },
    de: {
      A1: ['»sein« und »haben«', 'Artikel: der, die, das', 'Das Präsens und die Wortstellung', 'Sich vorstellen, Uhrzeit und Preise'],
      A2: ['Das Perfekt', 'Akkusativ und Dativ', 'Trennbare Verben und Modalverben', 'Nebensätze mit »weil« und »dass«'],
      B1: ['Das Präteritum', 'Relativsätze', 'Der Konjunktiv II: »ich würde gern«', '»obwohl«, »damit«, »um … zu«'],
      B2: ['Das Passiv', 'Der Genitiv und seine Präpositionen', 'Verben mit festen Präpositionen', 'Meinungen in Artikeln und Debatten verstehen'],
      C1: ['Der Konjunktiv I in der indirekten Rede', 'Nominalstil und Partizipien', 'Redewendungen', 'Ironie und Zwischentöne'],
      C2: ['Essays und literarische Texte', 'Feine Unterschiede im Stil', 'Wortspiele und Anspielungen', 'Ein eigener Stil beim Schreiben']
    }
  },
  tips: {
    ar: {
      g: { A: 'تعلّم قاعدة واحدة كل يومين، واكتب بها خمس جمل عن نفسك.', B: 'راجع الأزمنة مقارنةً ببعضها، وصحّح أخطاءك في دفتر واحد تعود إليه.', C: 'لاحظ التراكيب الصعبة في المقالات، وأعد استعمالها في كتابتك.' },
      v: { A: 'احفظ عشر كلمات يوميًا داخل جمل، لا كلمات منفردة.', B: 'احفظ الكلمات مع ما يرافقها عادةً، وراجعها بعد يوم ثم بعد أسبوع.', C: 'اجمع المترادفات واكتب الفرق بينها في جملة واحدة.' },
      r: { A: 'اقرأ نصًا قصيرًا كل يوم مرتين: الأولى للفهم العام، والثانية للكلمات الجديدة.', B: 'اقرأ مقالًا كل يوم ولخّصه في جملتين دون قاموس.', C: 'اقرأ مقالات الرأي، وابحث عمّا يقصده الكاتب ولا يقوله صراحة.' },
      l: { A: 'استمع عشر دقائق يوميًا إلى حوارات بطيئة، ثم أعدها مع النص المكتوب.', B: 'استمع مرة دون نص، ثم مرة مع النص، وسجّل ما فاتك.', C: 'استمع إلى حوارات ومناظرات بلهجات مختلفة وبالسرعة العادية.' }
    },
    fr: {
      g: { A: 'Apprends une règle tous les deux jours et écris cinq phrases sur toi avec elle.', B: 'Révise les temps en les comparant et note tes erreurs dans un seul cahier.', C: 'Repère les tournures difficiles dans des articles et réutilise-les à l’écrit.' },
      v: { A: 'Apprends dix mots par jour dans des phrases, jamais seuls.', B: 'Apprends les mots avec ceux qui les accompagnent, puis revois-les après un jour et une semaine.', C: 'Rassemble des synonymes et explique leur différence en une phrase.' },
      r: { A: 'Lis un texte court chaque jour, deux fois : pour l’idée générale, puis pour les mots nouveaux.', B: 'Lis un article par jour et résume-le en deux phrases, sans dictionnaire.', C: 'Lis des textes d’opinion et cherche ce que l’auteur laisse entendre.' },
      l: { A: 'Écoute dix minutes de dialogues lents par jour, puis réécoute avec le texte.', B: 'Écoute une fois sans texte, une fois avec, et note ce qui t’a échappé.', C: 'Écoute des débats avec plusieurs accents, à vitesse normale.' }
    },
    en: {
      g: { A: 'Learn one rule every two days and write five sentences about yourself with it.', B: 'Revise the tenses side by side and keep all your mistakes in one notebook.', C: 'Spot difficult structures in articles and reuse them in your own writing.' },
      v: { A: 'Learn ten words a day inside sentences, never on their own.', B: 'Learn words with the words that usually go with them, then review after a day and after a week.', C: 'Collect synonyms and explain the difference between them in one sentence.' },
      r: { A: 'Read one short text a day, twice: once for the general idea, once for new words.', B: 'Read one article a day and sum it up in two sentences without a dictionary.', C: 'Read opinion pieces and look for what the writer means but doesn’t say.' },
      l: { A: 'Listen to slow dialogues for ten minutes a day, then again with the written text.', B: 'Listen once without the text, once with it, and note what you missed.', C: 'Listen to debates in different accents at normal speed.' }
    }
  }
};
