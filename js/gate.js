/* מסך סיסמה בצד הלקוח. שימו לב: זו מחסום נוחות בלבד, לא הגנה אמיתית –
   הקבצים עצמם נשארים נגישים. הסיסמה אינה נשמרת בקוד, רק גיבוב PBKDF2 שלה. */
(function () {
  const CFG = { salt: 'd92fa584ce18ab59f40c2176c88028f2', iter: 200000, hash: '64cc8844dc6e82b5e672c8c4e2e64d7666d7b791686cc14bc3db3316cd4e9f06' };
  const SCRIPTS = ['js/data-verbal.js', 'js/data-quant.js', 'js/shapes.js', 'js/content.js', 'js/app.js'];
  const LS = 'madaney-gate-v1';
  const enc = new TextEncoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  async function derive(pw) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(CFG.salt), iterations: CFG.iter }, k, 256));
  }
  function load(i) {
    if (i >= SCRIPTS.length) return;
    const s = document.createElement('script'); s.src = SCRIPTS[i]; s.onload = () => load(i + 1); document.body.appendChild(s);
  }
  function start() { const g = document.getElementById('gate'); if (g) g.remove(); document.getElementById('tabs').hidden = false; load(0); }
  let remembered = false;
  try { remembered = localStorage.getItem(LS) === CFG.hash; } catch (e) {}
  if (remembered) return start();
  const form = document.getElementById('gate-form'), pw = document.getElementById('gate-pw'), err = document.getElementById('gate-err'), keep = document.getElementById('gate-keep');
  if (!window.crypto || !crypto.subtle) { err.textContent = 'הדפדפן אינו תומך בבדיקת סיסמה. נסו דפדפן אחר.'; return; }
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const h = await derive(pw.value.trim().toLowerCase());
    if (h === CFG.hash) { if (keep.checked) { try { localStorage.setItem(LS, CFG.hash); } catch (x) {} } start(); }
    else { err.textContent = 'סיסמה שגויה'; pw.select(); }
  });
})();
