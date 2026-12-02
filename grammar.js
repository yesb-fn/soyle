/* Сөйле — қазақ тілінің шағын грамматикасы + бастапқы сөздік.
   Used both in the browser (window.KZ) and in Node (module.exports) for audio generation. */
(function (root) {
  'use strict';

  /* ---------- sounds ---------- */
  const BACKV = 'аоұыяё', FRONTV = 'әөүіеэи';
  const VOWEL = 'аәеоөұүыіэя';            // final vowel → -ны, -ға, -мен
  const SON = 'лрйуюи';                   // sonorants: -ды, -ға, -мен
  const NAS = 'мнң';                      // nasals:    -ды, -ға, -мен
  const VOICED = 'жз';                    // voiced:    -ды, -ға, -бен
  // everything else (п т к қ с ш щ ф х ц ч б в г д): -ты, -қа, -пен

  function lastWord(w) { const p = w.trim().split(/\s+/); return p[p.length - 1]; }
  function isBack(w) {
    const s = lastWord(w).toLowerCase();
    for (let i = s.length - 1; i >= 0; i--) {
      if (BACKV.includes(s[i])) return true;
      if (FRONTV.includes(s[i])) return false;
    }
    return true;
  }
  function finalClass(w) {
    let s = lastWord(w).toLowerCase().replace(/[ьъ]+$/, '');
    const c = s[s.length - 1] || 'а';
    if (VOWEL.includes(c)) return 'v';
    if (SON.includes(c)) return 's';
    if (NAS.includes(c)) return 'n';
    if (VOICED.includes(c)) return 'z';
    return 'k';
  }
  const pick = (w, back, front) => (isBack(w) ? back : front);

  /* ---------- cases ---------- */
  function acc(w) { const f = finalClass(w); return w + (f === 'v' ? pick(w, 'ны', 'ні') : f === 'k' ? pick(w, 'ты', 'ті') : pick(w, 'ды', 'ді')); }
  function dat(w) { const f = finalClass(w); return w + (f === 'k' ? pick(w, 'қа', 'ке') : pick(w, 'ға', 'ге')); }
  function loc(w) { const f = finalClass(w); return w + (f === 'k' ? pick(w, 'та', 'те') : pick(w, 'да', 'де')); }
  function insSuffix(w) { const f = finalClass(w); return f === 'z' ? 'бен' : f === 'k' ? 'пен' : 'мен'; }
  function ins(w) { return w + insSuffix(w); }
  const CASES = { nom: w => w, acc, dat, loc, ins };

  // a word's own forms (overrides for irregular words, e.g. possessive compounds)
  function form(card, kase) {
    if (!kase || kase === 'nom') return card.text;
    if (card.f && card.f[kase]) return card.f[kase];
    return CASES[kase](card.text);
  }

  /* ---------- lexicon ---------- */
  // verbs: want = desiderative stem (…-ғым), gov = object case by meaning of the noun
  const VERBS = {
    ішу:       { want: 'ішкім',        obj: ['drink'], gov: { _: 'nom' }, e: '🥤' },
    жеу:       { want: 'жегім',        obj: ['food'], gov: { _: 'nom' }, e: '🍽️' },
    ойнау:     { want: 'ойнағым',      obj: ['toy', 'person', 'place'], not: ['дүкен', 'дәретхана'], gov: { place: 'loc', _: 'ins' }, e: '🎲' },
    бару:      { want: 'барғым',       obj: ['place', 'person'], gov: { _: 'dat' }, e: '🚶' },
    көру:      { want: 'көргім',       obj: ['person', 'video'], gov: { person: 'acc', _: 'nom' }, e: '👀' },
    оқу:       { want: 'оқығым',       obj: ['book'], gov: { _: 'nom' }, e: '📚' },
    тыңдау:    { want: 'тыңдағым',     obj: ['music'], gov: { _: 'nom' }, e: '🎧' },
    ұйықтау:   { want: 'ұйықтағым',    obj: ['place'], not: ['аула', 'саябақ', 'ойын алаңы', 'дүкен', 'бассейн', 'мектеп', 'дәретхана', 'ванна'], gov: { _: 'loc' }, e: '😴' },
    жуыну:     { want: 'жуынғым',      obj: [], gov: { _: 'nom' }, e: '🧼' },
    шомылу:    { want: 'шомылғым',     obj: ['place'], not: ['аула', 'саябақ', 'ойын алаңы', 'дүкен', 'балабақша', 'мектеп', 'дәретхана'], gov: { _: 'loc' }, e: '🛁' },
    серуендеу: { want: 'серуендегім',  obj: ['place', 'person'], not: ['дүкен', 'дәретхана', 'ванна', 'бассейн', 'үй'], gov: { place: 'loc', _: 'ins' }, e: '🌤️' },
    'сурет салу': { want: 'сурет салғым', obj: ['draw'], gov: { _: 'ins' }, e: '🎨' },
    билеу:     { want: 'билегім',      obj: ['person', 'place', 'music'], not: ['дүкен', 'дәретхана', 'ванна', 'бассейн'], gov: { place: 'loc', _: 'ins' }, e: '💃' },
    'ән айту': { want: 'ән айтқым',    obj: ['person', 'place'], not: ['дүкен', 'дәретхана', 'бассейн'], gov: { place: 'loc', _: 'ins' }, e: '🎤' },
    құшақтау:  { want: 'құшақтағым',   obj: ['person', 'toy'], not: ['доп', 'машина', 'текше', 'пазл', 'ұшақ', 'пойыз', 'көпіршік', 'планшет'], gov: { _: 'acc' }, e: '🤗' },
    киіну:     { want: 'киінгім',      obj: [], gov: { _: 'nom' }, e: '👕' },
    демалу:    { want: 'демалғым',     obj: ['place'], not: ['дүкен', 'дәретхана', 'ванна', 'мектеп'], gov: { _: 'loc' }, e: '🛋️' },
    'сыртқа шығу': { want: 'сыртқа шыққым', obj: ['person'], gov: { _: 'ins' }, e: '🚪' },
    // hidden helpers used as default verbs for some nouns
    болу:      { want: 'болғым',       obj: ['person', 'place'], not: ['дәретхана', 'дәрігер'], gov: { place: 'loc', _: 'ins' }, hidden: true },
    тебу:      { want: 'тепкім',       obj: ['bike'], gov: { _: 'nom' }, hidden: true },
  };

  /* meaning of nouns → default action, grouping and what fits where */
  const SEMS = { food: 'Тамақ', drink: 'Сусын', toy: 'Ойыншық', person: 'Адам', place: 'Орын', book: 'Кітап', video: 'Мультфильм, видео', music: 'Музыка, ән', draw: 'Сурет салатын құрал', bike: 'Велосипед, самокат', thing: 'Басқа зат' };
  const SEM_VERB = { food: 'жеу', drink: 'ішу', toy: 'ойнау', person: 'болу', place: 'бару', book: 'оқу', video: 'көру', music: 'тыңдау', draw: 'сурет салу', bike: 'тебу', thing: null };
  const GROUP = { food: 'eat', drink: 'eat', person: 'person', place: 'place' }; // everything else: 'thing'
  const FRAME_SEMS = { give: ['food', 'drink', 'toy', 'book', 'video', 'music', 'draw', 'bike', 'thing'] };
  const SIZE = ['toy', 'food', 'place', 'thing', 'book', 'bike', 'draw'], COLOR = ['toy', 'food', 'thing', 'book', 'bike', 'draw'], TASTE = ['food', 'drink'];
  const ADJ_SEMS = { үлкен: SIZE, кішкентай: SIZE, қызыл: COLOR, көк: COLOR, сары: COLOR, жасыл: COLOR, ыстық: TASTE, суық: TASTE, тәтті: TASTE };


  // categories. kind: phrase = speaks at once; noun/adj/verb go into the sentence strip
  const CATS = [
    { id: 'need', name: 'Қажет', e: '⭐', color: '#d6336c', kind: 'phrase' },
    { id: 'feel', name: 'Сезім', e: '😊', color: '#1c7ed6', kind: 'phrase' },
    { id: 'act',  name: 'Іс-әрекет', e: '🏃', color: '#2b8a3e', kind: 'verb' },
    { id: 'food', name: 'Тамақ', e: '🍎', color: '#e8590c', kind: 'noun', sem: 'food' },
    { id: 'drink',name: 'Сусын', e: '🥤', color: '#0c8599', kind: 'noun', sem: 'drink' },
    { id: 'toy',  name: 'Ойыншық', e: '🧸', color: '#7048e8', kind: 'noun', sem: 'toy' },
    { id: 'ppl',  name: 'Адамдар', e: '👪', color: '#c48a00', kind: 'noun', sem: 'person' },
    { id: 'place',name: 'Орындар', e: '🏠', color: '#5c940d', kind: 'noun', sem: 'place' },
    { id: 'desc', name: 'Сипат', e: '🎨', color: '#3b5bdb', kind: 'adj' },
  ];

  const CORE = [['Иә', '👍'], ['Жоқ', '👎'], ['Тағы', '➕'], ['Бітті', '✅'], ['Көмектесіңізші', '🙋'], ['Тоқтаңыз', '✋']];

  const WORDS = {
    need: [['Дәретханаға барғым келеді', '🚽'], ['Қарным ашты', '🍽️'], ['Шөлдедім', '🥤'], ['Бір жерім ауырады', '🤕'], ['Үзіліс керек', '⏸️'], ['Тым шулы', '🙉'], ['Жалғыз болғым келеді', '🚪'], ['Тоңып тұрмын', '🥶'], ['Маған ыстық', '🥵'], ['Құшақтаңызшы', '🤗']],
    feel: [['Қуаныштымын', '😊'], ['Жақсымын', '🙂'], ['Мұңайдым', '😢'], ['Ашуландым', '😠'], ['Қорқып тұрмын', '😨'], ['Шаршадым', '😫'], ['Ұнайды', '😍'], ['Ұнамайды', '😖']],
    act: Object.keys(VERBS).filter(k => !VERBS[k].hidden).map(k => [k, VERBS[k].e]),
    food: [['нан', '🍞'], ['алма', '🍎'], ['банан', '🍌'], ['печенье', '🍪'], ['ботқа', '🥣'], ['ет', '🍖'], ['тауық', '🍗'], ['жұмыртқа', '🥚'], ['сорпа', '🍲'], ['картоп', '🥔'], ['макарон', '🍝'], ['сәбіз', '🥕'], ['қияр', '🥒'], ['ірімшік', '🧀'], ['жүзім', '🍇'], ['қарбыз', '🍉'], ['балмұздақ', '🍦'], ['кәмпит', '🍬']],
    drink: [['су', '💧'], ['сүт', '🍼'], ['айран', '🥛'], ['шырын', '🧃'], ['шай', '🍵'], ['какао', '☕'], ['компот', '🍹']],
    toy: [['доп', '⚽'], ['машина', '🚗'], ['аю', '🧸'], ['қуыршақ', '🪆'], ['текше', '🧱'], ['пазл', '🧩'], ['ұшақ', '✈️'], ['пойыз', '🚂'], ['көпіршік', '🫧'], ['планшет', '📱'],
          ['қарындаш', '🖍️', { sem: 'draw' }], ['кітап', '📖', { sem: 'book' }], ['мультфильм', '📺', { sem: 'video' }], ['музыка', '🎵', { sem: 'music' }], ['велосипед', '🚲', { sem: 'bike' }]],
    ppl: [['мама', '👩'], ['папа', '👨'], ['әже', '👵'], ['ата', '👴'], ['аға', '👦'], ['әпке', '👧'], ['дос', '🧒'], ['мұғалім', '🧑‍🏫'], ['дәрігер', '🧑‍⚕️', { v: 'бару' }]],
    place: [['үй', '🏠'], ['аула', '🏡'], ['саябақ', '🌳'], ['ойын алаңы', '🛝', { f: { acc: 'ойын алаңын', dat: 'ойын алаңына', loc: 'ойын алаңында', ins: 'ойын алаңымен' } }], ['дүкен', '🏪'], ['бассейн', '🏊'], ['балабақша', '🏫'], ['мектеп', '🎒'], ['дәретхана', '🚽'], ['ванна', '🛁']],
    desc: [['үлкен', '🐘'], ['кішкентай', '🐭'], ['қызыл', '🟥'], ['көк', '🟦'], ['сары', '🟨'], ['жасыл', '🟩'], ['ыстық', '🔥'], ['суық', '❄️'], ['тәтті', '🍯']],
  };

  /* ---------- sentence frames ---------- */
  const FRAMES = [
    { id: 'want',  label: 'Қалаймын',     e: '🙋' },
    { id: 'give',  label: 'Беріңізші',    e: '🤲' },
    { id: 'need',  label: 'Керек',        e: '🫴' },
    { id: 'like',  label: 'Ұнайды',       e: '😍' },
    { id: 'see',   label: 'Көріп тұрмын', e: '👀' },
    { id: 'this',  label: 'Бұл',          e: '👉' },
    { id: 'where', label: 'Қайда?',       e: '🔎', noNeg: true },
  ];

  const semOf = (c, cats) => { const k = (cats || CATS).find(x => x.id === c.cat); return c.sem || (k && k.sem) || 'thing'; };
  const defVerbOf = (c, cats) => c.v || SEM_VERB[semOf(c, cats)] || null;
  const groupOf = s => GROUP[s] || 'thing';

  /* join noun phrases: "алма мен нан", "алма, нан және сүт"; case goes on the last one */
  function joinNouns(nps, kase) {
    if (!nps.length) return [];
    const parts = nps.map((np, i) => {
      const last = i === nps.length - 1;
      const head = np.noun ? (last ? form(np.noun, kase) : np.noun.text) : '';
      return { adjs: np.adjs.map(a => a.text), head, raw: np.noun ? np.noun.text : '', kase: last ? kase : 'nom' };
    });
    const out = [];
    parts.forEach((p, i) => {
      p.adjs.forEach(a => out.push({ t: a }));
      if (p.head) out.push({ t: p.head, stem: p.raw, kase: p.kase });
      if (i < parts.length - 1) {
        if (parts.length === 2) out.push({ t: insSuffix(p.raw || p.adjs[p.adjs.length - 1] || 'а'), join: true });
        else if (i === parts.length - 2) out.push({ t: 'және', join: true });
        else out[out.length - 1].comma = true;
      }
    });
    return out;
  }

  /* group strip items into noun phrases: adjectives attach to the next noun */
  function nounPhrases(items) {
    const nps = []; let adjs = [];
    for (const c of items) {
      if (c.kind === 'adj') adjs.push(c);
      else if (c.kind === 'noun') { nps.push({ adjs, noun: c }); adjs = []; }
    }
    if (adjs.length) { if (nps.length) nps[nps.length - 1].adjs.push(...adjs); else nps.push({ adjs, noun: null }); }
    return nps;
  }

  /**
   * build({frame, neg, items, cats}) → { text, tokens }
   * items: cards in strip order, each {text, kind:'noun'|'adj'|'verb', cat, f?, v?, sem?}
   * tokens: [{t, stem?, kase?}] for display (stem lets UI highlight the ending) and for chunked audio
   */
  function build({ frame, neg, items, cats }) {
    cats = cats || CATS;
    if (!items.length) {
      const F = { want: neg ? 'Қаламаймын' : 'Қалаймын', give: 'Беріңізші', need: neg ? 'Керек емес' : 'Керек', like: neg ? 'Ұнамайды' : 'Ұнайды', see: '', this: 'Бұл', where: 'Қайда?' };
      const t = F[frame] || ''; return { text: t, tokens: t ? [{ t }] : [] };
    }
    const verbs = items.filter(c => c.kind === 'verb');
    const nps = nounPhrases(items);
    const lastNoun = [...items].reverse().find(c => c.kind === 'noun');
    let toks = [];
    const W = t => ({ t });

    if (frame === 'want' || verbs.length) {
      const V = verbs.length ? verbInfo(verbs[verbs.length - 1]) : (lastNoun ? VERBS[defVerbOf(lastNoun, cats)] : null);
      if (V) {
        const sem = lastNoun ? semOf(lastNoun, cats) : null;
        const kase = sem ? (V.gov[sem] || V.gov._) : 'nom';
        toks = [...joinNouns(nps, kase), W(V.want), W(neg ? 'келмейді' : 'келеді')];
      } else {
        toks = [W('Мен'), ...joinNouns(nps, 'acc'), W(neg ? 'қаламаймын' : 'қалаймын')];
      }
    } else if (frame === 'give') {
      toks = neg ? [W('Маған'), ...joinNouns(nps, 'nom'), W('керек емес')] : [W('Маған'), ...joinNouns(nps, 'nom'), W('беріңізші')];
    } else if (frame === 'need') {
      toks = [W('Маған'), ...joinNouns(nps, 'nom'), W(neg ? 'керек емес' : 'керек')];
    } else if (frame === 'like') {
      toks = [W('Маған'), ...joinNouns(nps, 'nom'), W(neg ? 'ұнамайды' : 'ұнайды')];
    } else if (frame === 'see') {
      toks = [W('Мен'), ...joinNouns(nps, 'acc'), W(neg ? 'көрмеймін' : 'көріп тұрмын')];
    } else if (frame === 'this') {
      toks = neg ? [W('Бұл'), ...joinNouns(nps, 'nom'), W('емес')] : [W('Бұл'), { t: '—', punct: true }, ...joinNouns(nps, 'nom')];
    } else if (frame === 'where') {
      toks = [...joinNouns(nps, 'nom'), W('қайда')];
    } else {
      toks = joinNouns(nps, 'nom');
    }
    let text = toks.map(x => x.t + (x.comma ? ',' : '')).join(' ').replace(/\s+/g, ' ').trim();
    if (text) text = text[0].toUpperCase() + text.slice(1) + (frame === 'where' && !verbs.length ? '?' : '.');
    return { text, tokens: toks };
  }

  /* desiderative stem for a verb card (custom verbs may carry their own .want) */
  function wantOf(inf) {
    if (VERBS[inf]) return VERBS[inf].want;
    const p = inf.trim().split(/\s+/); const v = p.pop() || '';
    let stem = v.endsWith('у') && v.length > 2 ? v.slice(0, -1) : v;
    if (stem.endsWith('б')) stem = stem.slice(0, -1) + 'п';
    const suf = finalClass(stem) === 'k' ? pick(stem, 'қым', 'кім') : pick(stem, 'ғым', 'гім');
    return [...p, stem + suf].join(' ');
  }
  function verbInfo(c) {
    const B = VERBS[c.text];
    if (B && !c.want && !c.obj) return B;
    return { want: c.want || wantOf(c.text), obj: c.obj || (B && B.obj) || ['food', 'drink', 'toy', 'person', 'place', 'thing'], gov: (B && B.gov) || { place: 'loc', person: 'ins', _: 'nom' } };
  }

  /* ---------- meaning checks: can this card join the sentence? ---------- */
  function adjOk(a, sem) { const l = a.okSems || ADJ_SEMS[a.text]; return !l || l.includes(sem); }
  function canAdd(c, items, frame, cats) {
    if (c.kind === 'phrase') return true;
    if (items.length >= 8 || items.some(x => x.id === c.id || (x.text === c.text && x.kind === c.kind))) return false;
    const nouns = items.filter(x => x.kind === 'noun'), verbs = items.filter(x => x.kind === 'verb'), adjs = items.filter(x => x.kind === 'adj');
    if (c.kind === 'verb') {
      if (verbs.length) return false;
      const V = verbInfo(c);
      return nouns.every(n => V.obj.includes(semOf(n, cats)) && !(V.not && V.not.includes(n.text)));
    }
    if (c.kind === 'noun') {
      if (nouns.length >= 3) return false;
      const s = semOf(c, cats);
      if (verbs.length) { const V = verbInfo(verbs[0]); if (!V.obj.includes(s) || (V.not && V.not.includes(c.text))) return false; }
      else if (frame === 'want') { if (nouns.length && defVerbOf(nouns[0], cats) !== defVerbOf(c, cats)) return false; }
      else if (FRAME_SEMS[frame] && !FRAME_SEMS[frame].includes(s)) return false;
      if (nouns.length && groupOf(semOf(nouns[0], cats)) !== groupOf(s)) return false;
      return adjs.every(a => adjOk(a, s));
    }
    if (c.kind === 'adj') {
      if (adjs.length >= 3) return false;
      return nouns.every(n => adjOk(c, semOf(n, cats)));
    }
    return true;
  }
  function frameOk(frame, items, cats) {
    const nouns = items.filter(x => x.kind === 'noun');
    if (frame !== 'want' && items.some(x => x.kind === 'verb')) return false;
    if (FRAME_SEMS[frame] && !nouns.every(n => FRAME_SEMS[frame].includes(semOf(n, cats)))) return false;
    if (frame === 'want' && !items.some(x => x.kind === 'verb') && nouns.length > 1 && new Set(nouns.map(n => defVerbOf(n, cats))).size > 1) return false;
    return true;
  }

  /* key used to look up pre-generated audio */
  function key(s) { return String(s).toLowerCase().replace(/[.,?!—–\-:;«»"]/g, ' ').replace(/\s+/g, ' ').trim(); }

  const api = { isBack, finalClass, acc, dat, loc, ins, insSuffix, form, VERBS, CATS, CORE, WORDS, FRAMES, build, key, wantOf, verbInfo, nounPhrases, defVerbOf, semOf, canAdd, frameOk, adjOk, SEMS, SEM_VERB };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KZ = api;
})(typeof window !== 'undefined' ? window : globalThis);
