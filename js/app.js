/* אפליקציית הקורס – ללא תלויות, התקדמות נשמרת ב-localStorage של המכשיר */
(function () {
  const $app = document.getElementById('app');
  const R = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ───────── אחסון ───────── */
  const KEY = 'madaney-prep-v1';
  let store = { ans: {}, sims: [], plan: {}, exam: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

  /* ───────── מאגר שאלות ───────── */
  // שאלות סטטיות: opts[0] נכונה במילולי (נערבב), a קבוע בכמותי
  function prepStatic() {
    const out = { verbal: [], quant: [] };
    window.VERBAL.forEach(v => {
      const order = shuffle([0, 1, 2, 3]);
      out.verbal.push({ ...v, area: 'verbal', opts: order.map(i => v.opts[i]), a: order.indexOf(0), ctxHtml: v.ctx ? window.VERBAL_CTX[v.ctx] : '' });
    });
    window.QUANT.forEach(q => out.quant.push({ ...q, area: 'quant', ctxHtml: q.ctx ? window.QUANT_CTX[q.ctx] : '' }));
    return out;
  }
  let BANK = prepStatic();
  const topicsOf = area => area === 'shapes' ? window.Shapes.topics : [...new Set(BANK[area].map(q => q.topic))];
  const byId = id => [...BANK.verbal, ...BANK.quant].find(q => q.id === id);

  /* ───────── עזרים ───────── */
  const areaStats = area => {
    const ids = area === 'shapes' ? Object.keys(store.ans).filter(k => k.startsWith('s:')) :
      BANK[area].map(q => q.id).filter(id => store.ans[id] !== undefined);
    const ok = ids.filter(id => store.ans[id]).length;
    return { n: ids.length, ok, pct: ids.length ? Math.round(ok / ids.length * 100) : 0 };
  };
  const record = (q, correct) => {
    if (q.area === 'shapes') { const k = 's:' + q.topic + ':' + q.id; store.ans[k] = correct; }
    else store.ans[q.id] = correct;
    save();
  };
  const fmtTime = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const nav = t => document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === t));
  const footer = `<footer>אתר תרגול בלתי רשמי, שנבנה כהכנה למבחן. אינו קשור למרכז מדעני העתיד או למאל"ו.<br>השאלות כאן מקוריות; החומר הרשמי: <a href="${window.OFFICIAL_PDF}" target="_blank" rel="noopener">חוברת ההסברים והדוגמאות (PDF)</a></footer>`;
  const bodyOf = q => `${q.ctxHtml ? `<div class="ctx">${q.ctxHtml}</div>` : ''}<div class="q-stem">${q.fig || ''}${q.stem || q.q}</div>`;
  const optsHtml = (q, state) => `<div class="opts ${q.svgOpts ? 'svg' : ''}">${q.opts.map((o, i) => {
    let cls = '';
    if (state.done) cls = i === q.a ? 'ok' : (i === state.pick ? 'bad' : '');
    else if (state.pick === i) cls = 'sel';
    return `<button class="opt ${cls}" data-act="pick" data-i="${i}" ${state.done ? 'disabled' : ''}><span class="n">${i + 1}</span><span>${o}</span></button>`;
  }).join('')}</div>`;

  /* ───────── תצוגות ───────── */
  const views = {};

  views.home = () => {
    nav('home');
    const cards = Object.entries(window.AREAS).map(([k, a]) => {
      const s = areaStats(k);
      return `<div class="card area ${a.cls}"><h3>${a.icon} ${a.name}</h3><p class="muted">${a.blurb}</p>
        <div class="bar"><i style="width:${s.pct}%"></i></div>
        <div class="muted">${s.n ? `${s.ok} נכון מתוך ${s.n} (${s.pct}%)` : 'עוד לא התחלתם'}</div>
        <div class="row" style="margin-top:10px"><a class="btn sm" href="#practice-${k}">תרגול</a><a class="btn sm sec" href="#learn-${k}">שיעור</a></div></div>`;
    }).join('');
    const sims = store.sims.slice(-3).reverse().map(s => `<li>${window.AREAS[s.area].name}: ${s.score}/${s.total} (${Math.round(s.score / s.total * 100)}%)</li>`).join('');
    $app.innerHTML = `<div class="card hero"><h1>הכנה למבחן מדעני העתיד</h1>
      <p>קורס קצר ומעשי לשלב המיון הראשון: שישה פרקים בני 20 דקות – חשיבה מילולית, חשיבה כמותית וצורות.</p>
      <a class="btn" href="#plan">לתכנית של 14 יום</a></div>
      ${cards}
      <div class="card"><h3>⏱️ סימולציות אחרונות</h3>${sims ? `<ul>${sims}</ul>` : '<p class="muted">עוד לא ביצעתם סימולציה. נסו פרק אחד של 20 דקות.</p>'}
      <a class="btn sm block" href="#sim">לסימולציה</a></div>
      <div class="card"><h3>📌 הכי חשוב לזכור</h3><ul><li>אין הורדת נקודות על טעות – <b>תמיד נחשו</b>.</li><li>אל תתקעו על שאלה: דלגו וחזרו.</li><li>שאלה קלה וקשה שוות בניקוד.</li></ul>
      <a class="btn sm sec block" href="#learn-general">לכל כללי המבחן</a></div>
      <div class="card"><a class="btn sec block" href="#review">🔁 חזרה על טעויות (${wrongIds().length})</a></div>${footer}`;
  };

  views.learn = area => {
    nav('learn');
    if (!area) {
      $app.innerHTML = `<h1>למידה</h1>
        <a class="card" style="display:block;text-decoration:none;color:inherit" href="#learn-general"><h3>📋 כללי המבחן וניהול זמן</h3><p class="muted">מבנה, ניחושים, גיליון תשובות.</p></a>
        ${Object.entries(window.AREAS).map(([k, a]) => `<a class="card area ${a.cls}" style="display:block;text-decoration:none;color:inherit" href="#learn-${k}"><h3>${a.icon} ${a.name}</h3><p class="muted">${a.blurb}</p></a>`).join('')}${footer}`;
      return;
    }
    const a = window.AREAS[area];
    $app.innerHTML = `<h1>${a ? a.icon + ' ' + a.name : 'כללי המבחן'}</h1>
      ${window.LESSONS[area].map((l, i) => `<details class="card" ${i === 0 ? 'open' : ''}><summary>${l.t}</summary>${l.h}</details>`).join('')}
      ${a ? `<a class="btn block" href="#practice-${area}">עוברים לתרגול</a>` : ''}${footer}`;
  };

  /* תרגול */
  let P = null;
  views.practice = (area, topic) => {
    nav('practice');
    if (!area) {
      $app.innerHTML = `<h1>תרגול</h1><p class="muted">משוב מיידי והסבר אחרי כל שאלה.</p>
        ${Object.entries(window.AREAS).map(([k, a]) => `<a class="card area ${a.cls}" style="display:block;text-decoration:none;color:inherit" href="#practice-${k}"><h3>${a.icon} ${a.name}</h3><p class="muted">${k === 'shapes' ? 'שאלות נוצרות אקראית – אפשר לתרגל ללא הגבלה.' : BANK[k].length + ' שאלות ' + topicsOf(k).join(' · ')}</p></a>`).join('')}
        <a class="btn sec block" href="#review">🔁 חזרה על טעויות</a>${footer}`;
      return;
    }
    topic = (topic !== undefined && topic !== '') ? (topicsOf(area)[+topic] || '') : '';
    P = { area, topic, i: 0, pick: null, done: false, queue: null, q: null, seen: 0, ok: 0 };
    if (area !== 'shapes') {
      let pool = BANK[area].filter(q => !topic || q.topic === topic);
      // קודם שאלות שלא נענו / נענו שגוי
      pool = shuffle(pool).sort((x, y) => rank(x) - rank(y));
      P.queue = pool;
    }
    nextQ();
  };
  const rank = q => store.ans[q.id] === undefined ? 0 : store.ans[q.id] ? 2 : 1;
  function nextQ() {
    if (P.area === 'shapes') { P.q = window.Shapes.make(P.topic || ''); }
    else { if (P.i >= P.queue.length) return practiceEnd(); P.q = P.queue[P.i]; }
    P.pick = null; P.done = false; renderPractice();
  }
  function practiceEnd() {
    const a = window.AREAS[P.area];
    $app.innerHTML = `<div class="card"><h2>סיימתם את הסבב 🎉</h2><div class="score">${P.ok}/${P.seen}</div><p class="muted" style="text-align:center">תשובות נכונות בסבב הזה</p>
      <button class="btn block" data-act="again">סבב נוסף</button>
      <a class="btn sec block" style="margin-top:8px" href="#review">לחזרה על טעויות</a></div>`;
  }
  function renderPractice() {
    const a = window.AREAS[P.area], q = P.q, total = P.area === 'shapes' ? '∞' : P.queue.length;
    const tops = topicsOf(P.area);
    $app.innerHTML = `<div class="top"><h2 style="margin:0">${a.icon} ${a.name}</h2><span class="tag">${P.area === 'shapes' ? 'שאלה ' + (P.seen + (P.done ? 0 : 1)) : (P.i + 1) + '/' + total}</span></div>
      <div class="chips"><button class="chip ${!P.topic ? 'on' : ''}" data-act="topic" data-t="">הכל</button>${tops.map((t, ti) => `<button class="chip ${P.topic === t ? 'on' : ''}" data-act="topic" data-t="${ti}">${t}</button>`).join('')}</div>
      <div class="card">${bodyOf(q)}${optsHtml(q, P)}
      ${P.done ? `<div class="exp"><b>${P.pick === q.a ? '✅ נכון!' : '❌ לא נכון. התשובה הנכונה: ' + (q.a + 1)}</b><br>${q.exp}</div><button class="btn block" data-act="next">${P.area !== 'shapes' && P.i + 1 >= P.queue.length ? 'סיום' : 'לשאלה הבאה'}</button>` :
        `<button class="btn sec block" data-act="skip">דלג</button>`}</div>`;
  }

  /* חזרה על טעויות */
  const wrongIds = () => Object.keys(store.ans).filter(k => store.ans[k] === false && !k.startsWith('s:'));
  views.review = () => {
    nav('practice');
    const ids = wrongIds();
    if (!ids.length) { $app.innerHTML = `<h1>חזרה על טעויות</h1><div class="card"><p>אין כרגע טעויות לחזור עליהן 👏 התחילו בתרגול.</p><a class="btn" href="#practice">לתרגול</a></div>`; return; }
    P = { area: 'review', topic: '', i: 0, pick: null, done: false, queue: ids.map(byId).filter(Boolean), q: null, seen: 0, ok: 0 };
    P.q = P.queue[0]; renderReview();
  };
  function renderReview() {
    const q = P.q;
    $app.innerHTML = `<div class="top"><h2 style="margin:0">🔁 חזרה על טעויות</h2><span class="tag">${P.i + 1}/${P.queue.length}</span></div>
      <div class="card">${bodyOf(q)}${optsHtml(q, P)}${P.done ? `<div class="exp"><b>${P.pick === q.a ? '✅ נכון! השאלה הוסרה מרשימת הטעויות.' : '❌ עדיין לא. התשובה: ' + (q.a + 1)}</b><br>${q.exp}</div><button class="btn block" data-act="rnext">${P.i + 1 >= P.queue.length ? 'סיום' : 'הבאה'}</button>` : ''}</div>`;
  }

  /* סימולציה */
  let S = null, timerId = null;
  views.sim = (area) => {
    nav('sim'); clearInterval(timerId);
    if (!area) {
      $app.innerHTML = `<h1>סימולציה</h1><p>פרק אחד בתנאי מבחן: <b>20 דקות</b>, בלי משוב עד הסוף. כמו במבחן – אפשר לדלג ולחזור, ובסוף לראות הסברים.</p>
        ${Object.entries(window.AREAS).map(([k, a]) => `<div class="card area ${a.cls}"><h3>${a.icon} ${a.name}</h3><p class="muted">${simCount(k)} שאלות · 20 דקות</p><a class="btn block" href="#sim-${k}">התחלה</a></div>`).join('')}${footer}`;
      return;
    }
    const count = simCount(area);
    let qs;
    if (area === 'shapes') {
      qs = [];
      const t = window.Shapes.topics;
      for (let i = 0; i < count; i++) qs.push(window.Shapes.make(t[i % 3]));
    } else qs = shuffle(BANK[area]).slice(0, count);
    S = { area, qs, ans: Array(count).fill(null), flag: Array(count).fill(false), i: 0, left: 20 * 60, finished: false };
    $app.innerHTML = `<div class="card"><h2>${window.AREAS[area].icon} ${window.AREAS[area].name}</h2><p>${count} שאלות, 20 דקות. הטיימר מתחיל בלחיצה.</p>
      <p class="muted">טיפ: ענו על כולן, גם בניחוש. סמנו 🚩 שאלות לחזרה.</p><button class="btn block" data-act="simstart">מתחילים</button></div>`;
  };
  const simCount = area => area === 'shapes' ? 18 : Math.min(window.AREAS[area].count, BANK[area].length);
  function simStart() {
    renderSim();
    timerId = setInterval(() => { S.left--; const t = document.getElementById('timer'); if (t) { t.textContent = fmtTime(S.left); t.classList.toggle('low', S.left <= 60); } if (S.left <= 0) simFinish(); }, 1000);
  }
  function renderSim() {
    const q = S.qs[S.i], n = S.qs.length;
    const state = { pick: S.ans[S.i], done: false };
    $app.innerHTML = `<div class="top"><span class="timer ${S.left <= 60 ? 'low' : ''}" id="timer">${fmtTime(S.left)}</span><span class="tag">שאלה ${S.i + 1} מתוך ${n}</span>
      <button class="chip" data-act="flag">${S.flag[S.i] ? '🚩 מסומן' : '🏳️ סמן'}</button></div>
      <div class="card">${bodyOf(q)}${optsHtml(q, state)}
      <div class="row"><button class="btn sec" data-act="sprev" ${S.i === 0 ? 'disabled' : ''}>הקודמת</button><button class="btn" data-act="snext" ${S.i === n - 1 ? 'disabled' : ''}>הבאה</button></div></div>
      <div class="qgrid">${S.qs.map((_, i) => `<button data-act="sgo" data-i="${i}" class="${S.ans[i] !== null ? 'ans' : ''} ${i === S.i ? 'cur' : ''} ${S.flag[i] ? 'flag' : ''}">${i + 1}</button>`).join('')}</div>
      <button class="btn block" data-act="sfinish">סיום הפרק</button>`;
  }
  function simFinish() {
    clearInterval(timerId); S.finished = true;
    const score = S.qs.reduce((s, q, i) => s + (S.ans[i] === q.a ? 1 : 0), 0), total = S.qs.length;
    store.sims.push({ area: S.area, score, total, ts: Date.now() });
    S.qs.forEach((q, i) => { if (S.ans[i] !== null) record(q, S.ans[i] === q.a); else if (q.area !== 'shapes') record(q, false); });
    save();
    const pct = Math.round(score / total * 100);
    $app.innerHTML = `<div class="card"><h2>תוצאות – ${window.AREAS[S.area].name}</h2><div class="score">${score}/${total}</div><p style="text-align:center">${pct}% · ${S.left > 0 ? 'נשארו ' + fmtTime(S.left) : 'הזמן נגמר'}</p>
      <p class="muted">לא נענו: ${S.ans.filter(a => a === null).length}. במבחן האמיתי כדאי לנחש גם אותן!</p></div>
      ${S.qs.map((q, i) => {
        const ok = S.ans[i] === q.a;
        return `<details class="card"><summary>${ok ? '✅' : S.ans[i] === null ? '⚪' : '❌'} שאלה ${i + 1}</summary>${bodyOf(q)}${optsHtml(q, { pick: S.ans[i], done: true })}<div class="exp">${q.exp}</div></details>`;
      }).join('')}
      <div class="row"><button class="btn" data-act="simagain">עוד סימולציה</button><a class="btn sec" href="#home">לבית</a></div>`;
  }

  /* תכנית */
  views.plan = () => {
    nav('plan');
    const done = window.PLAN.filter(p => store.plan[p.d]).length;
    $app.innerHTML = `<h1>תכנית של 14 יום</h1><p class="muted">המבחן מתקיים בינואר–פברואר 2027. אם נשאר לכם פחות זמן – דחסו: אנלוגיות + צורות + כמותית בסיסית, ושתי סימולציות.</p>
      <div class="bar"><i style="width:${Math.round(done / 14 * 100)}%"></i></div><div class="muted">${done} מתוך 14 ימים</div>
      ${window.PLAN.map(p => `<label class="check ${store.plan[p.d] ? 'done' : ''}"><input type="checkbox" data-act="plan" data-d="${p.d}" ${store.plan[p.d] ? 'checked' : ''}><span><b>יום ${p.d} · ${p.t}</b><br>${p.a}</span></label>`).join('')}
      <h2>🎒 רשימת יום המבחן</h2>
      ${window.EXAMDAY.map((t, i) => `<label class="check ${store.exam[i] ? 'done' : ''}"><input type="checkbox" data-act="exam" data-d="${i}" ${store.exam[i] ? 'checked' : ''}><span>${t}</span></label>`).join('')}
      <div class="card"><h3>סימולציה ביתית מלאה</h3><p>כדאי לקיים פעם אחת לפני המבחן: שישה פרקים ברצף, 20 דקות כל אחד, ללא הפסקה, בסביבה שקטה, ללא טלפון, בעיפרון 2HB. השתמשו בפרקים הרשמיים מ<a href="${window.OFFICIAL_PDF}" target="_blank" rel="noopener">החוברת של מאל"ו</a> ובסימולציות כאן.</p></div>
      <div class="card"><button class="btn sec block" data-act="reset">איפוס התקדמות במכשיר</button></div>${footer}`;
  };

  /* ───────── אירועים ───────── */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act;
    if (act === 'pick') {
      const i = +el.dataset.i;
      if (S && !S.finished && document.getElementById('timer')) { S.ans[S.i] = i; renderSim(); return; }
      if (P && !P.done) {
        P.pick = i; P.done = true; P.seen++;
        const right = i === P.q.a; if (right) P.ok++;
        if (P.area === 'review') { if (right) { store.ans[P.q.id] = true; save(); } else store.ans[P.q.id] = false; renderReview(); }
        else { record(P.q, right); renderPractice(); }
      }
    } else if (act === 'next') { P.i++; nextQ(); }
    else if (act === 'skip') { P.i++; nextQ(); }
    else if (act === 'rnext') { P.i++; if (P.i >= P.queue.length) { location.hash = '#home'; return; } P.q = P.queue[P.i]; P.pick = null; P.done = false; renderReview(); }
    else if (act === 'topic') { location.hash = '#practice-' + P.area + (el.dataset.t !== '' ? '-' + el.dataset.t : ''); }
    else if (act === 'again') { views.practice(P.area, P.topic ? String(topicsOf(P.area).indexOf(P.topic)) : undefined); }
    else if (act === 'simagain') { views.sim(S.area); }
    else if (act === 'simstart') simStart();
    else if (act === 'flag') { S.flag[S.i] = !S.flag[S.i]; renderSim(); }
    else if (act === 'snext') { S.i++; renderSim(); }
    else if (act === 'sprev') { S.i--; renderSim(); }
    else if (act === 'sgo') { S.i = +el.dataset.i; renderSim(); }
    else if (act === 'sfinish') { if (el.dataset.arm) simFinish(); else { el.dataset.arm = '1'; el.textContent = 'לחצו שוב לאישור הסיום (שאלות שלא נענו ייספרו כשגויות)'; } }
    else if (act === 'plan') { store.plan[el.dataset.d] = el.checked; save(); views.plan(); }
    else if (act === 'exam') { store.exam[el.dataset.d] = el.checked; save(); views.plan(); }
    else if (act === 'reset') { if (el.dataset.arm) { store = { ans: {}, sims: [], plan: {}, exam: {} }; save(); location.hash = '#home'; views.home(); } else { el.dataset.arm = '1'; el.textContent = 'לחצו שוב כדי למחוק את כל ההתקדמות'; } }
  });

  /* ───────── ניווט ───────── */
  function route() {
    clearInterval(timerId);
    const [name = '', a, b] = location.hash.replace(/^#/, '').split('-');
    window.scrollTo(0, 0);
    if (name === '' || name === 'home') return views.home();
    if (views[name]) return views[name](a, b);
    views.home();
  }
  window.addEventListener('hashchange', route);
  route();
})();
