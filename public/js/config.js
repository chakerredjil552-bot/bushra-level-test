// Everything the school may want to change lives here.
window.BSCONFIG = {
  school: "Bushra's School",
  phone: '+213669654515',
  phoneLabel: '0669 65 45 15',
  whatsapp: '213669654515',
  instagram: 'bushraschool40',
  facebookId: '100087754791925',
  map: 'https://maps.app.goo.gl/TxLXyczbdojd1mVZ8',
  site: 'https://bushraschool.com/',

  // The two tests, counted in questions. A part stops between min and max, as soon as
  // the level is clear. minutes = limit for the whole part; the clock never changes the level.
  modes: {
    fast: [
      { id: 'use', min: 16, max: 26, minutes: 13 },
      { id: 'reading', min: 8, max: 12, minutes: 12 },
      { id: 'listening', min: 8, max: 12, minutes: 10 }
    ],
    std: [
      { id: 'use', min: 16, max: 30, minutes: 15 },
      { id: 'reading', min: 12, max: 24, minutes: 25 },
      { id: 'listening', min: 12, max: 24, minutes: 20 }
    ]
  },
  breakSeconds: 15,     // between sections, then the next one starts by itself
  maxPlays: 2,          // times a recording can be played
  minAnswers: 20,       // fewer answers than this gives no level

  // Protection
  awaySeconds: 4,       // window loses focus: seconds to come back
  fullscreenSeconds: 10,// left full screen: seconds to return
  maxWarnings: 3,        // the test is cancelled on this warning

  // Official exams and their free samples, shown with every result.
  official: {
    fr: [['DELF', 'https://www.france-education-international.fr/diplome/delf-tout-public'], ['DALF', 'https://www.france-education-international.fr/diplome/dalf'], ['DALF C2', 'https://www.france-education-international.fr/diplome/dalf/dalf-c2-exemples-de-sujets'], ['TCF', 'https://www.france-education-international.fr/test/tcf-tout-public']],
    en: [['Cambridge English', 'https://www.cambridgeenglish.org/exams-and-tests/'], ['IELTS', 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions']],
    es: [['DELE (Instituto Cervantes)', 'https://examenes.cervantes.es/es/dele/examenes'], ['SIELE', 'https://siele.org/']],
    de: [['Goethe-Zertifikat', 'https://www.goethe.de/de/spr/prf/ueb.html'], ['telc', 'https://www.telc.net/'], ['ÖSD', 'https://www.osd.at/']]
  },

  // Shown on the page #sources.
  sources: [
    { name: 'Belebele (Meta)', url: 'https://github.com/facebookresearch/belebele', licence: 'CC BY-SA 4.0', what: { ar: 'أسئلة قراءة حقيقية بنصوص من ويكي الأخبار وويكي الكتب وويكي الرحلات. حدّدنا نحن مستواها، وصحّحنا أخطاء كتابة صغيرة. النصوص والأجوبة منشورة بوضوح في مجلد bank على GitHub.', fr: 'Vraies questions de compréhension, sur des textes de Wikinews, Wikibooks et Wikivoyage. Nous avons fixé leur niveau et corrigé de petites fautes de frappe. Version lisible dans le dossier bank sur GitHub.', en: 'Real comprehension questions on texts from Wikinews, Wikibooks and Wikivoyage. We set their level and corrected small typing errors. A readable copy is in the bank folder on GitHub.' } },
    { name: '2M-Belebele, FLEURS', url: 'https://huggingface.co/datasets/facebook/2M-Belebele', licence: 'CC BY-SA 4.0, CC BY 4.0', what: { ar: 'تسجيلات بأصوات أشخاص حقيقيين. جمعنا الجمل وضبطنا مستوى الصوت.', fr: 'Enregistrements lus par de vraies personnes. Nous avons assemblé les phrases et réglé le volume.', en: 'Recordings read by real people. We joined the sentences and adjusted the volume.' } },
    { name: 'Alain, Propos sur le bonheur (1928)', url: 'https://fr.wikisource.org/wiki/Propos_sur_le_Bonheur', licence: 'Public domain', what: { ar: 'نصان فرنسيان من مستوى C2. الأسئلة من عندنا.', fr: 'Deux textes français de niveau C2. Les questions sont de nous.', en: 'Two French C2 texts. The questions are ours.' } },
    { name: 'G. K. Chesterton, All Things Considered (1908)', url: 'https://en.wikisource.org/wiki/All_Things_Considered', licence: 'Public domain', what: { ar: 'نصان إنجليزيان من مستوى C2. الأسئلة من عندنا.', fr: 'Deux textes anglais de niveau C2. Les questions sont de nous.', en: 'Two English C2 texts. The questions are ours.' } },
    { name: 'Mariano José de Larra, Vuelva usted mañana (1833)', url: 'https://es.wikisource.org/wiki/Vuelva_usted_ma%C3%B1ana', licence: 'Public domain', what: { ar: 'نصان إسبانيان من مستوى C2. الأسئلة من عندنا.', fr: 'Deux textes espagnols de niveau C2. Les questions sont de nous.', en: 'Two Spanish C2 texts. The questions are ours.' } },
    { name: 'Kurt Tucholsky, Ratschläge für einen schlechten Redner (1930)', url: 'https://de.wikisource.org/wiki/Ratschl%C3%A4ge_f%C3%BCr_einen_schlechten_Redner', licence: 'Public domain', what: { ar: 'نصان ألمانيان من مستوى C2. الأسئلة من عندنا.', fr: 'Deux textes allemands de niveau C2. Les questions sont de nous.', en: 'Two German C2 texts. The questions are ours.' } },
    { name: 'Claude (AI)', url: 'https://github.com/chakerredjil552-bot/bushra-level-test/tree/main/bank', licence: "Bushra's School", what: { ar: 'كل الأسئلة الأخرى كتبها الذكاء الاصطناعي Claude حسب مستويات الإطار الأوروبي، وروجعت مرتين. لم تُجرَّب بعد على عدد كبير من الطلاب.', fr: 'Toutes les autres questions ont été écrites par l’IA Claude d’après les niveaux du CECRL et vérifiées deux fois. Elles n’ont pas encore été essayées sur beaucoup d’élèves.', en: 'All other questions were written by the AI Claude from the CEFR levels and checked twice. They have not been tried on many students yet.' } },
    { name: 'Piper', url: 'https://github.com/rhasspy/piper', licence: 'Alba CC BY 4.0, LJSpeech public domain, SIWIS CC BY 4.0, davefx CC0, Thorsten CC0', what: { ar: 'أصوات بقية التسجيلات (صوت حاسوب).', fr: 'Voix des autres enregistrements (voix de synthèse).', en: 'The voices of the other recordings (computer voices).' } }
  ]
};
