/* מחולל שאלות צורות: סדרות, יחסים בין צורות, פירמידות.
   כל שאלה נוצרת אקראית ומוסברת – אפשר לתרגל ללא הגבלה. */
(function () {
  const R = n => Math.floor(Math.random() * n);
  const pick = a => a[R(a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const mod = (x, m) => ((x % m) + m) % m;

  /* ───────── ציור צורה בודדת ───────── */
  const GLYPHS = {
    L:     [[30,14],[52,14],[52,58],[78,58],[78,80],[30,80]],
    arrow: [[50,12],[74,46],[58,46],[58,86],[42,86],[42,46],[26,46]],
    tri:   [[50,14],[86,80],[14,80]],
    hook:  [[26,18],[74,18],[74,50],[56,50],[56,82],[36,82],[36,40],[26,40]]
  };
  const CORNERS = [[16,16],[84,16],[84,84],[16,84]];
  const DOTPOS = [[30,30],[70,30],[30,70],[70,70],[50,50]];
  const FILL = { b: '#111827', w: '#ffffff', g: '#9ca3af' };

  function tfPoint(s, p) {              // היפוך אופקי ואז סיבוב סביב (50,50)
    let [x, y] = p;
    if (s.flip) x = 100 - x;
    const a = s.rot * Math.PI / 180, dx = x - 50, dy = y - 50;
    return [50 + dx * Math.cos(a) - dy * Math.sin(a), 50 + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  function key(s) {                     // מפתח גאומטרי: שתי צורות עם אותו מפתח נראות אותו דבר
    const r = v => Math.round(v);
    if (s.g === 'dots') return 'dots' + s.n + s.fill + s.dot + s.dotFill;
    const pts = GLYPHS[s.g].map(p => tfPoint(s, p)).map(p => r(p[0]) + ',' + r(p[1])).sort().join(';');
    const d = s.dot >= 0 ? tfPoint(s, CORNERS[s.dot]).map(r).join(',') : 'x';
    return pts + '|' + s.fill + '|' + d + s.dotFill;
  }
  function fig(s, cls = 'fig') {
    let inner = '';
    if (s.g === 'dots') {
      for (let i = 0; i < s.n; i++) inner += `<circle cx="${DOTPOS[i][0]}" cy="${DOTPOS[i][1]}" r="11" fill="${FILL[s.fill]}" stroke="#111827" stroke-width="3"/>`;
    } else {
      inner = `<polygon points="${GLYPHS[s.g].map(p => p.join(',')).join(' ')}" fill="${FILL[s.fill]}" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>`;
    }
    if (s.dot >= 0) inner += `<circle cx="${CORNERS[s.dot][0]}" cy="${CORNERS[s.dot][1]}" r="8" fill="${FILL[s.dotFill || 'b']}" stroke="#111827" stroke-width="3"/>`;
    const tf = `rotate(${s.rot} 50 50)` + (s.flip ? ' translate(100 0) scale(-1 1)' : '');
    return `<svg viewBox="0 0 100 100" class="${cls}" role="img"><g transform="${tf}">${inner}</g></svg>`;
  }
  const qmark = (cls = 'fig') => `<svg viewBox="0 0 100 100" class="${cls} qm"><text x="50" y="68" text-anchor="middle" font-size="60" fill="#6b7280">?</text></svg>`;
  const base = o => Object.assign({ g: 'L', rot: 0, flip: false, fill: 'b', dot: -1, dotFill: 'b', n: 1 }, o);

  function uniqueOptions(correct, candidates) {
    const seen = new Set([key(correct)]), out = [];
    for (const c of candidates) { const k = key(c); if (!seen.has(k)) { seen.add(k); out.push(c); if (out.length === 3) break; } }
    return out;
  }
  function finish(topic, stemHtml, correct, distract, exp) {
    const opts = shuffle([{ s: correct, ok: true }, ...distract.map(s => ({ s, ok: false }))]);
    return {
      id: 'gen-' + Math.random().toString(36).slice(2, 9), area: 'shapes', topic, svgOpts: true,
      stem: stemHtml, opts: opts.map(o => fig(o.s, 'fig opt')), a: opts.findIndex(o => o.ok), exp
    };
  }

  /* ───────── סדרות ───────── */
  function series() {
    const kind = pick(['rotate', 'rotate', 'count', 'fillrot', 'dotmove']);
    let states = [], rule = '', mutate;
    if (kind === 'rotate') {
      const g = pick(['L', 'hook', 'arrow']), step = pick([45, 90, -45, -90]), r0 = pick([0, 45, 90, 135, 180]);
      const fill = pick(['b', 'w']), dot = g === 'arrow' ? -1 : pick([-1, 0, 2]);
      for (let i = 0; i < 5; i++) states.push(base({ g, rot: mod(r0 + i * step, 360), fill, dot }));
      rule = `בכל צעד הצורה מסתובבת ב־${Math.abs(step)}° ${step > 0 ? 'עם כיוון השעון' : 'נגד כיוון השעון'}.`;
      mutate = s => [ { ...s, rot: mod(s.rot + step, 360) }, { ...s, rot: mod(s.rot - step, 360) }, { ...s, rot: mod(s.rot + 180, 360) }, { ...s, rot: mod(s.rot + 90, 360) }, { ...s, rot: mod(s.rot - 90, 360) }, { ...s, fill: s.fill === 'b' ? 'w' : 'b' } ];
    } else if (kind === 'count') {
      const down = R(2) === 1, fill = pick(['b', 'w']);
      for (let i = 0; i < 5; i++) states.push(base({ g: 'dots', n: down ? 5 - i : i + 1, fill }));
      rule = `מספר העיגולים ${down ? 'קטן' : 'גדל'} ב־1 בכל צעד.`;
      mutate = s => [1, 2, 3, 4, 5].map(n => ({ ...s, n }));
    } else if (kind === 'fillrot') {
      const g = pick(['L', 'hook']), cyc = shuffle(['b', 'w', 'g']), step = pick([90, -90]);
      for (let i = 0; i < 5; i++) states.push(base({ g, rot: mod(i * step, 360), fill: cyc[i % 3] }));
      const names = { b: 'שחור', w: 'לבן', g: 'אפור' };
      rule = `שני כללים פועלים יחד. <b>צבע:</b> מחזור של ${cyc.map(c => names[c]).join(' ← ')}. <b>סיבוב:</b> ${Math.abs(step)}° ${step > 0 ? 'עם' : 'נגד'} כיוון השעון בכל צעד.`;
      mutate = s => [ { ...s, rot: mod(s.rot + 180, 360) }, { ...s, rot: mod(s.rot - 90 * Math.sign(step), 360) }, ...['b', 'w', 'g'].filter(f => f !== s.fill).map(f => ({ ...s, fill: f })), { ...s, rot: mod(s.rot + 180, 360), fill: pick(['b', 'w', 'g']) } ];
    } else {
      const g = pick(['L', 'hook']), d0 = R(4), dir = pick([1, -1]);
      for (let i = 0; i < 5; i++) states.push(base({ g, dot: mod(d0 + i * dir, 4), dotFill: i % 2 ? 'w' : 'b' }));
      rule = `העיגול הקטן עובר פינה אחת בכל צעד (${dir > 0 ? 'עם' : 'נגד'} כיוון השעון), והצבע שלו מתחלף בין שחור ללבן.`;
      mutate = s => [ { ...s, dot: mod(s.dot + 1, 4) }, { ...s, dot: mod(s.dot - 1, 4) }, { ...s, dot: mod(s.dot + 2, 4) }, { ...s, dotFill: s.dotFill === 'b' ? 'w' : 'b' }, { ...s, dot: mod(s.dot + 1, 4), dotFill: s.dotFill === 'b' ? 'w' : 'b' } ];
    }
    const correct = states[4];
    let dis = uniqueOptions(correct, shuffle(mutate(correct)));
    let guard = 0;
    while (dis.length < 3 && guard++ < 20) { // השלמה אם חסרים מסיחים
      const extra = { ...correct, rot: mod(correct.rot + 45 * (1 + R(7)), 360) };
      dis = uniqueOptions(correct, [...dis, extra]);
    }
    const row = states.slice(0, 4).map(s => `<div class="cell">${fig(s)}</div>`).join('<span class="arr">›</span>') + '<span class="arr">›</span><div class="cell">' + qmark() + '</div>';
    const stem = `<p class="hint">מצאו את החוקיות והמשיכו את הסדרה (משמאל לימין).</p><div class="figrow" dir="ltr">${row}</div>`;
    return finish('סדרות', stem, correct, dis, `<b>החוקיות:</b> ${rule}`);
  }

  /* ───────── יחסים בין צורות ───────── */
  const OPS = {
    rot90:   { n: 'סיבוב ב־90° עם כיוון השעון', f: s => ({ ...s, rot: mod(s.rot + 90, 360) }) },
    rotm90:  { n: 'סיבוב ב־90° נגד כיוון השעון', f: s => ({ ...s, rot: mod(s.rot - 90, 360) }) },
    rot180:  { n: 'סיבוב ב־180°', f: s => ({ ...s, rot: mod(s.rot + 180, 360) }) },
    flipH:   { n: 'שיקוף אופקי (מראה ימין–שמאל)', f: s => ({ ...s, flip: !s.flip, rot: mod(-s.rot, 360) }) },
    flipV:   { n: 'שיקוף אנכי (מראה למעלה–למטה)', f: s => { const t = { ...s, flip: !s.flip, rot: mod(-s.rot, 360) }; return { ...t, rot: mod(t.rot + 180, 360) }; } },
    inv:     { n: 'היפוך צבע (שחור ↔ לבן)', f: s => ({ ...s, fill: s.fill === 'b' ? 'w' : 'b' }) },
    rot90inv:{ n: 'סיבוב ב־90° עם כיוון השעון והיפוך צבע', f: s => ({ ...s, rot: mod(s.rot + 90, 360), fill: s.fill === 'b' ? 'w' : 'b' }) },
    flipHinv:{ n: 'שיקוף אופקי והיפוך צבע', f: s => ({ ...s, flip: !s.flip, rot: mod(-s.rot, 360), fill: s.fill === 'b' ? 'w' : 'b' }) }
  };
  function relation() {
    const names = Object.keys(OPS);
    const randState = () => base({ g: pick(['L', 'hook']), rot: pick([0, 90, 180, 270]), flip: R(2) === 1, fill: pick(['b', 'w']), dot: R(4) });
    for (let tries = 0; tries < 50; tries++) {
      const t = pick(names), A = randState(), B = OPS[t].f(A), C = randState();
      if (key(A) === key(B)) continue;
      const correct = OPS[t].f(C);
      const cands = shuffle(names.filter(n => n !== t)).map(n => OPS[n].f(C));
      const dis = uniqueOptions(correct, cands);
      if (dis.length < 3) continue;
      const stem = `<p class="hint">מצאו את היחס בין שתי הצורות בזוג השמאלי, והחילו אותו על הזוג הימני.</p>
        <div class="figrow" dir="ltr"><div class="cell">${fig(A)}</div><span class="arr">:</span><div class="cell">${fig(B)}</div><span class="gap"></span><div class="cell">${fig(C)}</div><span class="arr">:</span><div class="cell">${qmark()}</div></div>`;
      return finish('יחסים בין צורות', stem, correct, dis, `<b>היחס:</b> ${OPS[t].n}. מחילים אותו על הצורה השלישית.`);
    }
  }

  /* ───────── פירמידות ───────── */
  const RULES = {
    xor:  { n: 'תא נצבע אם הוא צבוע באחת הצורות בלבד (לא בשתיהן)', f: (a, b) => a ^ b },
    or:   { n: 'איחוד: תא נצבע אם הוא צבוע לפחות באחת הצורות', f: (a, b) => a | b },
    and:  { n: 'חיתוך: תא נצבע רק אם הוא צבוע בשתי הצורות', f: (a, b) => a & b },
    diff: { n: 'תא נצבע אם הוא צבוע בצורה השמאלית ואינו צבוע בצורה הימנית', f: (a, b) => a & (1 - b) }
  };
  const comb = (rule, A, B) => A.map((v, i) => RULES[rule].f(v, B[i]));
  const gridKey = g => g.join('');
  function grid(g, cls = 'fig') {
    let c = '';
    for (let i = 0; i < 9; i++) {
      const x = 10 + (i % 3) * 27, y = 10 + Math.floor(i / 3) * 27;
      c += `<rect x="${x}" y="${y}" width="26" height="26" fill="${g[i] ? FILL.b : FILL.w}" stroke="#374151" stroke-width="1.5"/>`;
    }
    return `<svg viewBox="0 0 100 100" class="${cls}">${c}</svg>`;
  }
  const randGrid = () => { const g = Array(9).fill(0); const k = 3 + R(3); shuffle([...Array(9).keys()]).slice(0, k).forEach(i => g[i] = 1); return g; };
  function pyramid() {
    for (let tries = 0; tries < 80; tries++) {
      const rule = pick(Object.keys(RULES));
      const A = randGrid(), B = randGrid(), C = randGrid();
      const D = comb(rule, A, B), E = comb(rule, B, C), F = comb(rule, D, E);
      const cnt = g => g.reduce((x, y) => x + y, 0);
      if ([D, E, F].some(g => cnt(g) === 0 || cnt(g) === 9)) continue;
      if (gridKey(D) === gridKey(E)) continue;
      const missing = pick(['D', 'E', 'F']);
      const all = { A, B, C, D, E, F };
      const correct = all[missing];
      const [l, r] = { D: [A, B], E: [B, C], F: [D, E] }[missing];
      const cands = Object.keys(RULES).filter(k => k !== rule).map(k => comb(k, l, r));
      const seen = new Set([gridKey(correct)]); let dis = [];
      for (const c of cands) if (!seen.has(gridKey(c))) { seen.add(gridKey(c)); dis.push(c); }
      let g = 0;
      while (dis.length < 3 && g++ < 30) { const t = correct.slice(); t[R(9)] ^= 1; if (!seen.has(gridKey(t))) { seen.add(gridKey(t)); dis.push(t); } }
      dis = dis.slice(0, 3);
      const cell = k => `<div class="cell">${k === missing ? qmark() : grid(all[k])}</div>`;
      const stem = `<p class="hint">כל שתי צורות סמוכות יוצרות את הצורה שמעליהן לפי אותו עיקרון. מצאו את הצורה שחסרה.</p>
        <div class="pyr" dir="ltr"><div class="prow">${cell('F')}</div><div class="prow">${cell('D')}${cell('E')}</div><div class="prow">${cell('A')}${cell('B')}${cell('C')}</div></div>`;
      const opts = shuffle([{ g: correct, ok: true }, ...dis.map(g => ({ g, ok: false }))]);
      return {
        id: 'gen-' + Math.random().toString(36).slice(2, 9), area: 'shapes', topic: 'פירמידות', svgOpts: true,
        stem, opts: opts.map(o => grid(o.g, 'fig opt')), a: opts.findIndex(o => o.ok),
        exp: `<b>העיקרון:</b> ${RULES[rule].n}. מחילים אותו על הזוג הסמוך לצורה החסרה. טיפ: ספרו כמה תאים צבועים – לרוב זה פוסל שתי תשובות מיד.`
      };
    }
  }

  window.Shapes = {
    topics: ['סדרות', 'יחסים בין צורות', 'פירמידות'],
    make(topic) {
      if (topic === 'סדרות') return series();
      if (topic === 'יחסים בין צורות') return relation();
      if (topic === 'פירמידות') return pyramid();
      return pick([series, relation, pyramid])();
    }
  };
})();
