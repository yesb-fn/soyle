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

  /* ---------- verbs ---------- */
  // want = desiderative stem (…-ғым), obj = what it can go with, not = places/things that make no sense, gov = object case
  const VERBS = {
    ішу:       { want: 'ішкім',        obj: ['drink'], gov: { _: 'nom' } },
    жеу:       { want: 'жегім',        obj: ['food'], gov: { _: 'nom' } },
    ойнау:     { want: 'ойнағым',      obj: ['toy', 'game', 'person', 'place'], not: ['дүкен', 'дәретхана', 'кафе', 'аурухана', 'ванна'], gov: { place: 'loc', game: 'nom', _: 'ins' } },
    бару:      { want: 'барғым',       obj: ['place', 'person'], gov: { _: 'dat' } },
    көру:      { want: 'көргім',       obj: ['person', 'video'], gov: { person: 'acc', _: 'nom' } },
    тыңдау:    { want: 'тыңдағым',     obj: ['music'], gov: { _: 'nom' } },
    ұйықтау:   { want: 'ұйықтағым',    obj: ['place'], only: ['үй'], gov: { _: 'loc' } },
    демалу:    { want: 'демалғым',     obj: ['place'], only: ['үй', 'аула', 'саябақ', 'кафе'], gov: { _: 'loc' } },
    'сыртқа шығу': { want: 'сыртқа шыққым', obj: ['person'], gov: { _: 'ins' } },
    серуендеу: { want: 'серуендегім',  obj: ['place', 'person'], only: ['аула', 'саябақ'], gov: { place: 'loc', _: 'ins' } },
    'футбол ойнау': { want: 'футбол ойнағым', obj: ['person', 'place'], only: ['аула', 'саябақ', 'мектеп', 'спортзал'], gov: { place: 'loc', _: 'ins' } },
    'велосипед тебу': { want: 'велосипед тепкім', obj: ['person', 'place'], only: ['аула', 'саябақ'], gov: { place: 'loc', _: 'ins' } },
    'видео түсіру': { want: 'видео түсіргім', obj: ['person', 'place'], only: ['үй', 'аула', 'саябақ', 'кафе', 'спортзал'], gov: { place: 'loc', _: 'ins' } },
    'сурет салу': { want: 'сурет салғым', obj: [], gov: { _: 'nom' } },
    билеу:     { want: 'билегім',      obj: ['person', 'music'], gov: { _: 'ins' } },
    'ән айту': { want: 'ән айтқым',    obj: ['person'], gov: { _: 'ins' } },
    құшақтау:  { want: 'құшақтағым',   obj: ['person'], gov: { _: 'acc' } },
    жуыну:     { want: 'жуынғым',      obj: [], gov: { _: 'nom' } },
    'душқа түсу': { want: 'душқа түскім', obj: [], gov: { _: 'nom' } },
    киіну:     { want: 'киінгім',      obj: [], gov: { _: 'nom' } },
    // hidden helper: "мамамен болғым келеді", "үйде болғым келеді"
    болу:      { want: 'болғым',       obj: ['person', 'place'], only: ['үй', 'аула', 'саябақ'], gov: { place: 'loc', _: 'ins' }, hidden: true },
  };

  /* meaning of nouns → default action, grouping and what fits where */
  const SEMS = { food: 'Тамақ', drink: 'Сусын', toy: 'Ойыншық, зат', game: 'Ойын', video: 'Видео, мультфильм', music: 'Музыка', person: 'Адам', place: 'Орын', thing: 'Басқа зат' };
  const SEM_VERB = { food: 'жеу', drink: 'ішу', toy: 'ойнау', game: 'ойнау', person: 'болу', place: 'бару', video: 'көру', music: 'тыңдау', thing: null };
  const GROUP = { food: 'eat', drink: 'eat', person: 'person', place: 'place' }; // everything else: 'thing'
  const FRAME_SEMS = { give: ['food', 'drink', 'toy', 'game', 'video', 'music', 'thing'], where: ['person', 'place', 'toy', 'thing', 'food', 'drink'] };
  const THINGS = ['toy', 'food', 'thing', 'place'], COLOR = ['toy', 'food', 'thing'], TASTE = ['food', 'drink'];
  const ADJ_SEMS = { үлкен: THINGS, кішкентай: THINGS, жаңа: ['toy', 'thing', 'game', 'video', 'music'], қызыл: COLOR, көк: COLOR, сары: COLOR, жасыл: COLOR, қара: COLOR, ақ: COLOR, ыстық: TASTE, суық: TASTE, тәтті: TASTE };

  /* ---------- the board: fixed 5×6 pages, every word keeps its place ---------- */
  const COLS = 5, ROWS = 6, SLOTS = COLS * ROWS;
  const CARDS = {};
  function card(kind, text, e, x) { const id = (x && x.id) || (kind + ':' + text); CARDS[id] = Object.assign({ id, kind, text, e }, x || {}); return id; }
  // phrases (speak at once), frames (sentence type), negation
  const P = (t, e, x) => card('phrase', t, e, x);
  const yes = P('Иә', '👍'), no = P('Жоқ', '👎'), more = P('Тағы', '➕'), done = P('Бітті', '✅'), help = P('Көмектесіңізші', '🆘');
  const fWant = card('frame', 'қалаймын', '🙋', { frame: 'want' }), fNeed = card('frame', 'керек', '❗', { frame: 'need' }),
        fGive = card('frame', 'беріңізші', '🤲', { frame: 'give' }), fLike = card('frame', 'ұнайды', '❤️', { frame: 'like' }),
        fSee = card('frame', 'көріп тұрмын', '👀', { frame: 'see' }), fThis = card('frame', 'бұл', '👉', { frame: 'this' }),
        fWhere = card('frame', 'қайда?', '❓', { frame: 'where' }), neg = card('neg', 'емес', '🚫');
  const V = (t, e) => card('verb', t, e);
  const vEat = V('жеу', '🍽️'), vDrink = V('ішу', '🥤'), vPlay = V('ойнау', '🎲'), vGo = V('бару', '🚶'), vWatch = V('көру', '📺'),
        vListen = V('тыңдау', '🎧'), vSleep = V('ұйықтау', '😴'), vRest = V('демалу', '🛋️'), vOut = V('сыртқа шығу', '🚪'),
        vWalk = V('серуендеу', '🌤️'), vFoot = V('футбол ойнау', '⚽'), vBike = V('велосипед тебу', '🚲'), vFilm = V('видео түсіру', '🎥'),
        vDraw = V('сурет салу', '🎨'), vDance = V('билеу', '🕺'), vSing = V('ән айту', '🎤'), vHug = V('құшақтау', '🤗'),
        vWash = V('жуыну', '🧼'), vShower = V('душқа түсу', '🚿'), vDress = V('киіну', '👕');
  const N = (sem) => (t, e, x) => card('noun', t, e, Object.assign({ sem }, x || {}));
  const food = N('food'), drink = N('drink'), thing = N('thing'), video = N('video'), person = N('person'), place = N('place');
  const A = (t, e) => card('adj', t, e);
  const fill = (a) => { const s = a.slice(0, SLOTS); while (s.length < SLOTS) s.push(null); return s; };
  const nounTop = ['nav:home', fWant, fNeed, fLike, neg];
  const talkTop = ['nav:home', yes, no, help, done];
  CARDS['nav:home'] = { id: 'nav:home', kind: 'home', text: 'Басты', e: '🏠' };

  const PAGES = {
    food: { name: 'Тамақ', e: '🍔', color: '#c4520a', slots: fill([...nounTop,
      vEat, fGive, fWhere, null, null,
      food('нан', '🍞'), food('алма', '🍎'), food('банан', '🍌'), food('печенье', '🍪'), food('шоколад', '🍫'),
      food('палау', '🍛'), food('лағман', '🍜'), food('бауырсақ', '🍩'), food('сорпа', '🍲'), food('ет', '🍖'),
      food('тауық', '🍗'), food('жұмыртқа', '🥚'), food('пицца', '🍕'), food('бургер', '🍔'), food('фри', '🍟'),
      food('ірімшік', '🧀'), food('жүзім', '🍇'), food('қарбыз', '🍉'), food('балмұздақ', '🍦'), food('кәмпит', '🍬')]) },
    drink: { name: 'Сусын', e: '🥤', color: '#0c7a8c', slots: fill([...nounTop,
      vDrink, fGive, fWhere, A('ыстық', '🔥'), A('суық', '🧊'),
      drink('су', '💧'), drink('сүт', '🥛'), drink('айран', '🫙'), drink('шырын', '🧃'), drink('шай', '🍵'),
      drink('кофе', '☕'), drink('кола', '🥤'), drink('компот', '🍹')]) },
    phone: { name: 'Телефон', e: '📱', color: '#5f3dc4', slots: fill([...nounTop,
      vWatch, vListen, vPlay, fGive, fWhere,
      thing('телефон', '📱'), video('тикток', '🎵'), video('ютуб', '▶️'), thing('ватсап', '💬'), N('game')('ойын', '🎮'),
      video('видео', '📹'), video('фильм', '🎬'), video('мультфильм', '📺'), N('music')('музыка', '🎶'), thing('құлаққап', '🎧'),
      thing('зарядтағыш', '🔌'), thing('интернет', '📶'), thing('планшет', '📲'), thing('ақша', '💵'), A('жаңа', '✨')]) },
    ppl: { name: 'Адамдар', e: '👪', color: '#8a6200', slots: fill([...nounTop,
      vGo, vPlay, vWatch, fWhere, vHug,
      person('мама', '👩'), person('папа', '👨'), person('әже', '👵'), person('ата', '👴'), person('дос', '🧑'),
      person('аға', '🧔'), person('әпке', '👩‍🦱'), person('іні', '👦'), person('сіңлі', '👧'), person('мұғалім', '🧑‍🏫'),
      person('дәрігер', '🧑‍⚕️', { v: 'бару' })]) },
    place: { name: 'Орындар', e: '🏠', color: '#3f7a1f', slots: fill([...nounTop,
      vGo, fWhere, vRest, vWalk, vFoot,
      place('үй', '🏠'), place('аула', '🏡'), place('саябақ', '🌳'), place('дүкен', '🏪'), place('кафе', '🍰'),
      place('мектеп', '🏫'), place('колледж', '🎓'), place('спортзал', '🏋️'), place('бассейн', '🏊'), place('аурухана', '🏥'),
      place('дәретхана', '🚽'), place('ванна', '🛁')]) },
    feel: { name: 'Сезім', e: '😊', color: '#1971c2', slots: fill([...talkTop,
      P('Қуаныштымын', '😊'), P('Жақсымын', '🙂'), P('Мұңайдым', '😢'), P('Ашуландым', '😠'), P('Қорқып тұрмын', '😨'),
      P('Шаршадым', '😫'), P('Жалықтым', '😐'), P('Ауырып тұрмын', '🤒'), P('Ұнайды', '😍'), P('Ұнамайды', '😖')]) },
    need: { name: 'Қажет', e: '⭐', color: '#c2255c', slots: fill([...talkTop,
      P('Дәретханаға барғым келеді', '🚽'), P('Қарным ашты', '🍽️'), P('Шөлдедім', '🥤'), P('Бір жерім ауырады', '🤕'), P('Тоқтаңыз', '✋'),
      P('Үйге барғым келеді', '🏠'), P('Мені алып кетіңізші', '🚗'), P('Телефонды зарядтау керек', '🔋'), P('Ақша керек', '💵'), P('Үзіліс керек', '⏸️'),
      P('Мені мазаламаңызшы', '🙅'), P('Тым шулы', '🙉'), P('Тоңып тұрмын', '🥶'), P('Маған ыстық', '🥵'), P('Құшақтаңызшы', '🤗')]) },
    talk: { name: 'Сөйлесу', e: '💬', color: '#a61e4d', slots: fill([...talkTop,
      P('Сәлем', '👋'), P('Сәлеметсіз бе', '🤝'), P('Сау болыңыз', '🖐️'), P('Рахмет', '🙏'), P('Кешіріңіз', '😔'),
      P('Мен түсінбедім', '🤷'), P('Қайталаңызшы', '🔁'), P('Күте тұрыңыз', '⏳'), P('Білмеймін', '🤔'), P('Қалайсың?', '🙂'),
      P('Мен сөйлей алмаймын', '🤐'), P('Мен бәрін түсінемін', '👂'), P('Жақсы', '👌'), P('Әзілдедім', '😜'), P('Керемет', '🔥')]) },
    desc: { name: 'Сипат', e: '🎨', color: '#364fc7', slots: fill([...nounTop,
      fThis, fGive, fWhere, null, null,
      A('үлкен', '🐘'), A('кішкентай', '🐭'), 'adj:жаңа', 'adj:ыстық', 'adj:суық',
      A('қызыл', '🟥'), A('көк', '🟦'), A('сары', '🟨'), A('жасыл', '🟩'), A('қара', '⬛'),
      A('ақ', '⬜'), A('тәтті', '🍯')]) },
    act: { name: 'Іс-әрекет', e: '🏃', color: '#2b8a3e', slots: fill(['nav:home', fWant, neg, null, null,
      vEat, vDrink, vPlay, vGo, vWatch,
      vListen, vSleep, vRest, vOut, vWalk,
      vFoot, vBike, vFilm, vDraw, vDance,
      vSing, vHug, vWash, vShower, vDress]) },
  };
  const F = (p) => { const pg = PAGES[p]; return card('folder', pg.name, pg.e, { page: p, id: 'folder:' + p }); };
  PAGES.home = { name: 'Басты бет', e: '🏠', color: '#495057', slots: fill([
    yes, no, more, done, help,
    fWant, fNeed, fGive, fLike, neg,
    vEat, vDrink, vPlay, vGo, vWatch,
    vListen, vSleep, fWhere, fSee, fThis,
    F('food'), F('drink'), F('phone'), F('ppl'), F('place'),
    F('feel'), F('need'), F('talk'), F('desc'), F('act')]) };
  const PAGE_ORDER = ['home', 'food', 'drink', 'phone', 'ppl', 'place', 'feel', 'need', 'talk', 'desc', 'act'];

  const FRAMES = [
    { id: 'want', label: 'қалаймын' }, { id: 'need', label: 'керек' }, { id: 'give', label: 'беріңізші' }, { id: 'like', label: 'ұнайды' },
    { id: 'see', label: 'көріп тұрмын' }, { id: 'this', label: 'бұл' }, { id: 'where', label: 'қайда?', noNeg: true },
  ];

  /* fixed parts of the "show to strangers" card */
  const INTRO = ['Сәлеметсіз бе!', 'Мен сөйлей алмаймын, бірақ бәрін түсінемін.', 'Маған көмектесіңізші.', 'Анамның телефон нөмірі экранда жазылған.'];

  const semOf = (c) => c.sem || 'thing';
  const defVerbOf = (c) => c.v || SEM_VERB[semOf(c)] || null;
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
    if (!items.length) {
      const F = { want: neg ? 'Қаламаймын' : 'Қалаймын', give: 'Беріңізші', need: neg ? 'Керек емес' : 'Керек', like: neg ? 'Ұнамайды' : 'Ұнайды', see: '', this: 'Бұл', where: 'Қайда?' };
      const t = F[frame] || ''; return { text: t, tokens: t ? [{ t }] : [] };
    }
    const verbs = items.filter(c => c.kind === 'verb');
    const nps = nounPhrases(items);
    const lastNoun = [...items].reverse().find(c => c.kind === 'noun');
    let toks = [];
    const W = t => ({ t });

    const onlyAdj = !verbs.length && !items.some(c => c.kind === 'noun');
    if (onlyAdj && frame !== 'this') {
      toks = items.map(c => W(c.text));          // a lone «үлкен» is just said, not forced into a frame
      if (neg) toks.push(W('емес'));
    } else if (frame === 'want' || verbs.length) {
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
    return { want: c.want || wantOf(c.text), obj: c.obj || (B && B.obj) || ['person', 'place'], gov: (B && B.gov) || { place: 'loc', person: 'ins', _: 'nom' } };
  }

  /* ---------- meaning checks: can this card join the sentence? ---------- */
  // a place word restricted by `only` applies to built-in places; places a parent adds are allowed
  const BUILTIN_PLACES = () => Object.values(CARDS).filter(c => c.sem === 'place').map(c => c.text);
  function objOk(V, n) {
    const s = semOf(n);
    if (!V.obj.includes(s)) return false;
    if (V.not && V.not.includes(n.text)) return false;
    if (V.only && s === 'place' && BUILTIN_PLACES().includes(n.text) && !V.only.includes(n.text)) return false;
    return true;
  }
  function adjOk(a, sem) { const l = a.okSems || ADJ_SEMS[a.text]; return !l || l.includes(sem); }
  function canAdd(c, items, frame, cats) {
    if (c.kind === 'phrase') return true;
    if (items.length >= 8 || items.some(x => x.id === c.id || (x.text === c.text && x.kind === c.kind))) return false;
    const nouns = items.filter(x => x.kind === 'noun'), verbs = items.filter(x => x.kind === 'verb'), adjs = items.filter(x => x.kind === 'adj');
    if (c.kind === 'verb') {
      if (verbs.length) return false;
      const V = verbInfo(c);
      return nouns.every(n => objOk(V, n));
    }
    if (c.kind === 'noun') {
      if (nouns.length >= 3) return false;
      const s = semOf(c, cats);
      if (verbs.length) { if (!objOk(verbInfo(verbs[0]), c)) return false; }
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

  const api = { isBack, finalClass, acc, dat, loc, ins, insSuffix, form, VERBS, FRAMES, CARDS, PAGES, PAGE_ORDER, COLS, ROWS, SLOTS, INTRO, build, key, wantOf, verbInfo, nounPhrases, defVerbOf, semOf, canAdd, frameOk, adjOk, objOk, SEMS, SEM_VERB };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KZ = api;
})(typeof window !== 'undefined' ? window : globalThis);
