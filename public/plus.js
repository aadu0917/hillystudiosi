/* Hilly Studios: menu, search, settings, player, motion, weather, sound and form helpers.
   Loads after the page is up; the page works without it. Heavier parts (tools.js, features.js, lang.js) load when needed. */
(() => {
const D = document, R = D.documentElement, HS = window.HS, $ = i => D.getElementById(i), all = (q, r = D) => [...r.querySelectorAll(q)], el = html => { const t = D.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches, hosted = !!R.dataset.host, SITE = hosted ? location.origin + '/' : 'https://hillystudios.netlify.app/', clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const saver = !!(navigator.connection && navigator.connection.saveData), DEF = { weather: 'auto', sound: false, size: 0, contrast: false, grain: fine, cursor: true, lite: saver, keys: true, lang: 'en' };
const S = HS.set = Object.assign({}, DEF, HS.saved('look', {})), HOLD = () => HS.keep('look', Object.fromEntries(Object.entries(S).filter(([k, v]) => v !== DEF[k]))), quiet = () => HS.calm || S.lite;
const go = id => { const e = $(id); if (!e) return; all('dialog[open]').forEach(d => d.close()); e.scrollIntoView({ behavior: HS.calm ? 'auto' : 'smooth', block: 'start' }); };

/* ---------- small message at the bottom ---------- */
const toast = el('<div id="toast" role="status"></div>'); D.body.append(toast); let tt;
const note = HS.note = (t, label, f) => { clearTimeout(tt); toast.replaceChildren(t); if (label) { const b = D.createElement('button'); b.textContent = label; b.onclick = () => { toast.classList.remove('on'); f(); }; toast.append(b); } const top = all('dialog[open]').pop(); (top || D.body).append(toast); void toast.offsetWidth; toast.classList.add('on'); tt = setTimeout(() => toast.classList.remove('on'), label ? 7000 : 2800); };
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); } catch (e) { const i = D.createElement('textarea'); i.value = t; (all('dialog[open]').pop() || D.body).append(i); i.select(); try { D.execCommand('copy'); } catch (x) {} i.remove(); } note(m || 'Copied'); };
const share = async (title, url) => { if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(url, 'Link copied'); };
const save = (blob, name) => { const a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; D.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
/* dialogs close by tapping outside, with Escape, or by dragging down on a phone */
function dialog(html) { const d = el(html); D.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); let y0 = null; d.addEventListener('touchstart', e => { y0 = d.scrollTop < 2 && !e.target.closest('input,select,[data-hold]') ? e.touches[0].clientY : null; }, { passive: true }); d.addEventListener('touchend', e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 130 && d.scrollTop < 2) d.close(); y0 = null; }, { passive: true }); return d; }

/* ---------- sound: mountain wind and soft clicks, made in code, off until asked ---------- */
let ac, wind; function sound(on) {
  S.sound = on; HOLD(); if (!on) { if (wind) wind.gain.linearRampToValueAtTime(0, ac.currentTime + .6); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; if (!ac) { ac = new A(); wind = ac.createGain(); wind.gain.value = 0; wind.connect(ac.destination);
    const n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; x[i] = l * 3.5; } for (let i = 0; i < 4000; i++) { const k = i / 4000; x[i] = x[i] * k + x[n - 4000 + i] * (1 - k); }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ac.sampleRate; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .5; const g = ac.createGain(); g.gain.value = .5; const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = .07; og.gain.value = 190; o.connect(og).connect(f.frequency); o.start(); s.connect(f).connect(g).connect(wind); s.start();
    [110, 164.8, 246.9].forEach((q, i) => { const p = ac.createOscillator(), v = ac.createGain(), t = ac.createOscillator(), tg = ac.createGain(); p.frequency.value = q; v.gain.value = .018 / (i + 1); t.frequency.value = .05 + i * .023; tg.gain.value = .012 / (i + 1); t.connect(tg).connect(v.gain); p.connect(v).connect(wind); p.start(); t.start(); }); }
  ac.resume(); wind.gain.cancelScheduledValues(ac.currentTime); wind.gain.linearRampToValueAtTime(.5, ac.currentTime + 1.5);
}
HS.tick = () => { if (!S.sound || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(520, t + .05); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(g).connect(ac.destination); o.start(); o.stop(t + .08); };
D.addEventListener('visibilitychange', () => { if (ac) D.hidden ? ac.suspend() : S.sound && ac.resume(); });

/* ---------- look and comfort ---------- */
{ const c = D.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), i = x.createImageData(120, 120); for (let k = 0; k < i.data.length; k += 4) { i.data[k] = i.data[k + 1] = i.data[k + 2] = Math.random() * 255; i.data[k + 3] = 255; } x.putImageData(i, 0, 0); R.style.setProperty('--noise', `url(${c.toDataURL()})`); }
function look() { R.classList.toggle('grain', S.grain && !S.lite); R.classList.toggle('contrast', S.contrast); R.classList.toggle('lite', S.lite); if (S.size) R.dataset.size = S.size; else delete R.dataset.size; if (menu) paint(); HOLD(); }
async function speak(l) { if (l !== 'en' || HS.words) { await (HS.words || (HS.words = HS.js('lang.js'))); window.LANG(l); } S.lang = l; HOLD(); if (menu) paint(); }
HS.speak = speak;

/* ---------- menu, search and settings ---------- */
let menu; const PLACES = [['services', 'Services'], ['work', 'Our work'], ['try', 'Try it'], ['promote', 'Promotion'], ['route', 'How it works'], ['faq', 'Questions'], ['pack', 'All features'], ['book', 'Book now']];
const WX = [['auto', 'With the light'], ['snow', 'Snow'], ['mist', 'Mist'], ['stars', 'Stars'], ['sparks', 'Sparks'], ['off', 'Off']], LT = [['first', 'First light'], ['day', 'Day'], ['sunset', 'Sunset'], ['night', 'Night']], SIZES = ['Normal', 'Large', 'Larger'], TONGUES = [['en', 'English'], ['ne', 'नेपाली'], ['hi', 'हिन्दी']];
const hourLight = (h = new Date().getHours()) => h < 5 || h > 19 ? 'night' : h < 8 ? 'first' : h < 17 ? 'day' : 'sunset';
const SW = [['sound', 'Sound'], ['motion', 'Motion'], ['grain', 'Film grain'], ['contrast', 'Stronger contrast'], ['lite', 'Light mode for slow phones'], ...(fine ? [['cursor', 'Pointer effects'], ['keys', 'Keyboard shortcuts']] : [])];
function build() {
  menu = dialog(`<dialog id="menu" aria-label="Menu"><div class="mbar"><label class="sr" for="m-q">Search this website</label><input class="find" id="m-q" type="search" placeholder="Search this website" autocomplete="off"><button class="txt" type="button" data-x>Close</button></div><div class="mbody" tabindex="-1" autofocus><div class="mres" aria-live="polite" hidden></div><div class="ml"><nav aria-label="Sections">${PLACES.map(([i, t], n) => `<a href="#${i}" style="--i:${n}">${t}</a>`).join('')}</nav><div class="mf">${FILMS().map(f => `<button type="button" data-film="${f.id}"><img src="${f.cover}" alt="Play ${esc(f.title)}" loading="lazy"></button>`).join('')}</div></div>
  <div class="ms"><div><h3>Light</h3><div class="lights">${LT.map(([k, t]) => `<button type="button" data-light="${k}"><i style="background-image:url(shots/t-${k}.webp)"></i><span>${t}</span></button>`).join('')}</div><button class="txt" type="button" data-light="now">Match my time of day</button></div>
  <div><h3>Weather</h3><div class="chips">${WX.map(([k, t]) => `<button type="button" data-wx="${k}">${t}</button>`).join('')}</div></div><div><h3>Language</h3><div class="chips">${TONGUES.map(([k, t]) => `<button type="button" data-lang="${k}" lang="${k}">${t}</button>`).join('')}</div></div><div><h3>Text size</h3><div class="chips">${SIZES.map((t, i) => `<button type="button" data-size="${i}">${t}</button>`).join('')}</div></div>
  <div class="sws">${SW.map(([k, t]) => `<button type="button" role="switch" data-sw="${k}"><span>${t}</span><i></i></button>`).join('')}</div><div class="acts"><button class="txt" type="button" data-plus="install" id="inst" hidden>Install as an app</button><button class="txt" type="button" data-plus="share-site">Share this website</button>${fine ? '<button class="txt" type="button" data-plus="keys">See the shortcuts</button>' : ''}<button class="txt" type="button" data-plus="reset">Put everything back</button></div></div></div></dialog>`);
  menu.addEventListener('click', e => { const b = e.target.closest('button,a'); if (!b) return; const s = b.dataset; if (b.matches('.ml a')) { e.preventDefault(); return go(b.hash.slice(1)); } if (s.film) { menu.close(); return play(s.film); } if (s.light) { HS.relight(s.light === 'now' ? hourLight() : s.light); } if (s.wx) { S.weather = s.wx; } if (s.lang) return speak(s.lang); if (s.size) S.size = +s.size; if (s.sw) flip(s.sw); if (s.light || s.wx || s.size || s.sw) look(); });
  $('m-q').addEventListener('input', () => { const q = $('m-q').value.trim(), res = menu.querySelector('.mres'); menu.querySelector('.ml').hidden = menu.querySelector('.ms').hidden = !!q; res.hidden = !q; if (q) show(q, res); }); $('m-q').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = menu.querySelector('.mres button'); if (b) b.click(); } });
  if (hosted && prompt0) $('inst').hidden = false; if (S.lang !== 'en' && window.LANG) window.LANG.on(menu);
}
function flip(k) { if (k === 'sound') return sound(!S.sound); if (k === 'motion') { HS.still(!HS.calm); return settle(); } S[k] = !S[k]; if (k === 'lite') manual = true; }
function paint() { const on = (q, f) => all(q, menu).forEach(b => b.setAttribute(b.dataset.sw ? 'aria-checked' : 'aria-pressed', f(b.dataset))); on('[data-light]:not([data-light=now])', d => (R.dataset.mood || '') === d.light); on('[data-wx]', d => S.weather === d.wx); on('[data-lang]', d => S.lang === d.lang); on('[data-size]', d => S.size === +d.size); on('[data-sw]', d => d.sw === 'motion' ? !HS.calm : !!S[d.sw]); }
function open(find) { if (!menu) build(); const b = $('menu-b').getBoundingClientRect(); menu.style.setProperty('--ox', b.left + b.width / 2 + 'px'); menu.style.setProperty('--oy', b.top + b.height / 2 + 'px'); $('m-q').value = ''; $('m-q').dispatchEvent(new Event('input')); paint(); menu.showModal(); menu.scrollTop = 0; if (find) $('m-q').focus(); }
/* everything the search can find */
const index = () => [...PLACES.map(([i, t]) => [t, 'Section', () => go(i), { services: 'animation web design editing', work: 'films videos portfolio youtube', try: 'titles captions colour website size tools', promote: 'paid advert poster sky', route: 'steps process', faq: 'answers help price cost time', pack: 'effects list', book: 'request contact order hire' }[i]]), ['Turn the 3D mountain', 'Section', () => go('make'), 'name block model'], ...FILMS().map(f => [f.title, 'Film', () => { menu.close(); play(f.id); }, f.sub]), ...all('#qa details').map(d => [d.querySelector('summary').textContent, d.querySelector('p').textContent, () => { go('faq'); d.open = true; setTimeout(() => d.querySelector('summary').focus({ preventScroll: true }), 500); }, '']),
  ...LT.map(([k, t]) => [`Light: ${t}`, 'Look', () => { HS.relight(k); look(); menu.close(); }, 'mood colour theme']), ...WX.map(([k, t]) => [`Weather: ${t}`, 'Look', () => { S.weather = k; look(); go('top'); }, 'effect']), ...TONGUES.map(([k, t]) => [`Read in ${{ en: 'English', ne: 'Nepali', hi: 'Hindi' }[k]}`, t, () => { speak(k); menu.close(); }, 'language bhasa']), ['Chat on WhatsApp', 'Contact', () => window.open('https://wa.me/' + HS.contact.whatsapp, '_blank', 'noopener'), 'message phone number aadarsh call'], ['Ask a question', 'Contact', () => { menu.close(); ask(); }, 'chat help assistant'], ['Save our contact', 'Contact', vcard, 'phone number card'], ['Turn sound on or off', 'Look', () => { sound(!S.sound); paint(); note(S.sound ? 'Sound on' : 'Sound off'); }, 'music wind mute'], ['Turn motion on or off', 'Look', () => { flip('motion'); note(HS.calm ? 'Motion off' : 'Motion on'); }, 'animation stop pause'], ['Find out what you need', 'Three quick taps', () => { menu.close(); pick(); }, 'help choose quiz'], ...(window.FEATURES || []).map(f => [f.n, f.d, () => { menu.close(); window.SHOW(f.id); }, 'feature ' + f.g])];
function show(q, box) { const w = q.toLowerCase().split(/\s+/), hit = index().map(x => { const s = (x[0] + ' ' + x[3]).toLowerCase(), l = (s + ' ' + x[1]).toLowerCase(); return [x, w.every(k => s.split(/[\s:,]+/).some(z => z.startsWith(k))) ? 2 : w.every(k => l.includes(k)) ? 1 : 0]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 9); box.replaceChildren(...hit.map(([[t, s, f]]) => { const b = el('<button type="button"></button>'); b.append(t); const m = D.createElement('small'); m.textContent = s.length > 90 ? s.slice(0, 88) + '…' : s; b.append(m); b.onclick = f; return b; })); if (!hit.length) { const p = el('<p>Nothing found. </p>'), b = el('<button type="button">Ask it in the chat instead</button>'); b.onclick = () => { menu.close(); ask(q); }; box.append(p, b); } }
const ask = t => { const b = $('ask'); if (window.openAssistant) return window.openAssistant('', false, t); b.click(); if (t) { const w = setInterval(() => { if (window.openAssistant && window.ENGINE.state().d) { clearInterval(w); window.openAssistant('', false, t); } }, 80); } };

/* ---------- films: play here, save, share, make one like it ---------- */
const FILMS = () => all('.fw').map(f => ({ el: f, id: f.dataset.id, title: f.querySelector('h3').textContent, sub: f.querySelector('.film p').textContent, cover: f.querySelector('img').getAttribute('src'), url: f.querySelector('a').href }));
let player, at = 0, likes = HS.saved('likes', []);
function play(id) {
  const L = FILMS(); at = Math.max(0, L.findIndex(f => f.id === id)); if (!hosted) return window.open(L[at].url, '_blank', 'noopener');
  if (!player) { player = dialog('<dialog id="player" aria-label="Film"><div class="pw"><div class="pf"></div><div class="pi"><h2></h2><p></p><div class="acts"><button class="txt" type="button" data-p="-1">Previous</button><button class="txt" type="button" data-p="1">Next</button><button class="txt" type="button" data-x>Close</button></div><div class="acts"><button class="btn" type="button" data-p="same">Make one like this</button><button class="txt" type="button" data-p="like"></button><button class="txt" type="button" data-p="share">Share</button><a class="txt" target="_blank" rel="noopener">Open in YouTube</a></div></div></div></dialog>');
    player.addEventListener('click', e => { const k = e.target.dataset.p, f = FILMS()[at]; if (!k) return; if (k === 'same') { player.close(); same(f); } else if (k === 'like') { like(f); film(); } else if (k === 'share') share(f.title, SITE + '#film-' + f.id); else step(+k); });
    player.addEventListener('close', () => { player.querySelector('.pf').replaceChildren(); if (S.sound && ac) ac.resume(); }); player.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    let x0 = 0; player.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); player.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 70) step(d < 0 ? 1 : -1); }, { passive: true }); }
  if (S.sound && ac) ac.suspend(); player.showModal(); step(0);
}
const step = n => { const L = FILMS(); at = (at + n + L.length) % L.length; const f = L[at], p = player.querySelector('.pf'); p.style.backgroundImage = `url(${f.cover})`; const i = D.createElement('iframe'); i.title = f.title; i.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; i.allowFullscreen = true; i.referrerPolicy = 'strict-origin-when-cross-origin'; i.src = `https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&playsinline=1&rel=0`; p.replaceChildren(i); film(); };
const film = () => { const f = FILMS()[at]; player.querySelector('h2').textContent = f.title; player.querySelector('p').textContent = f.sub; player.querySelector('a').href = f.url; player.querySelector('[data-p=like]').textContent = likes.includes(f.id) ? 'Saved' : 'Save'; };
function like(f) { likes = likes.includes(f.id) ? likes.filter(x => x !== f.id) : [...likes, f.id]; HS.keep('likes', likes.length ? likes : undefined); hearts(); HS.put('Films I like', FILMS().filter(x => likes.includes(x.id)).map(x => x.title).join(', ')); note(likes.includes(f.id) ? 'Saved. It goes along with your request.' : 'Removed'); }
const hearts = () => all('[data-plus=like]').forEach(b => { const on = likes.includes(b.closest('.fw').dataset.id); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Saved' : 'Save'; }); hearts();
addEventListener('hs-bag', e => { if (e.detail.k === 'Films I like' && !e.detail.v && likes.length) { likes = []; HS.keep('likes'); hearts(); } });
function same(f) { HS.service('Animation'); $('f-ref').value = f.url; HS.sum(); draft(); go('book'); note('Added as your example'); }

/* ---------- poster: the name in the sky, saved as a picture ---------- */
const pic = u => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = u; });
async function poster() {
  const [a, b] = await Promise.all([pic('shots/sky.webp'), pic('shots/sky-front.webp')]), W = 1080, H = 1800, c = D.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(a, 0, 0, W, H);
  const t = $('skyname').textContent, w = t.split(/\s+/); let f = 300, lines; x.textAlign = 'center'; const fit = () => { x.font = `800 ${f}px "Host Grotesk", system-ui, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = `${-f * .05}px`; lines = []; let l = ''; for (const q of w) { const n = l ? l + ' ' + q : q; if (x.measureText(n).width > W * .92 && l) { lines.push(l); l = q; } else l = n; } lines.push(l); return Math.max(...lines.map(q => x.measureText(q).width)) <= W * .92 && lines.length * f * .86 < W * .5; }; while (!fit() && f > 40) f -= 4;
  x.fillStyle = '#fff1e8'; const base = H * .444; lines.forEach((q, i) => x.fillText(q, W / 2, base - (lines.length - 1 - i) * f * .86)); x.drawImage(b, 0, 0, W, H);
  const tint = { night: '#5a6cc0', day: '#cfe0ff', first: '#ffd9d2' }[R.dataset.mood]; if (tint) { x.globalCompositeOperation = 'multiply'; x.fillStyle = tint; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  if ('letterSpacing' in x) x.letterSpacing = '0px'; x.font = '600 34px "Host Grotesk", system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.92)'; x.fillText('Made with Hilly Studios', W / 2, H - 74); return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
}
const pname = () => $('skyname').textContent.replace(/[^\p{L}\p{M}\p{N} -]/gu, '').trim() + ' poster.jpg';
if (navigator.canShare && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })) $('ps').hidden = false;

/* ---------- three taps to the right service ---------- */
let pk; const PQ = [['What do you want to happen?', [['More people at my event', 'Animation', 'Event promo'], ['More customers for my place or brand', 'Animation', 'Brand film'], ['People can find me and book online', 'Web design', 'Booking website'], ['My clips turned into something good', 'Editing', 'Reel or short'], ['My name in a film you already make', 'Paid promotion', 'Inside a story']]], ['Where will people see it?', [['Reels, shorts or status', 'Vertical 9:16'], ['YouTube or a big screen', 'Wide 16:9'], ['A post in the feed', 'Square 1:1'], ['Not sure yet', 'Not sure yet']]], ['When do you need it?', [['In a week', 7], ['In a few weeks', 21], ['In a month or later', 35], ['No date yet', 0]]]];
function pick() {
  if (!pk) pk = dialog('<dialog class="dlg" id="pick" aria-labelledby="pk-t"><div class="top"><h2 id="pk-t"></h2><button class="txt" type="button" data-x>Close</button></div><div class="meter"><i></i></div><div class="opt"></div></dialog>'); const got = [];
  const ask = i => { pk.querySelector('.meter i').style.transform = `scaleX(${i / 3})`; const box = pk.querySelector('.opt'); if (i === 1 && got[0][1] === 'Web design') { got[1] = ['', '']; i = 2; } if (i < 3) { $('pk-t').textContent = PQ[i][0]; box.replaceChildren(...PQ[i][1].map(o => { const b = D.createElement('button'); b.type = 'button'; b.textContent = o[0]; b.onclick = () => { got[i] = o; ask(i + 1); }; return b; })); return tr(pk); }
    $('pk-t').textContent = `${got[0][1]}: ${got[0][2]}`; const p = el('<p>That fits best. It goes into your request, and you can still change it.</p>'), b = el('<button type="button">Put it in my request</button>'), c = el('<button type="button">Start over</button>'); b.onclick = () => { HS.service(got[0][1]); $('f-type').value = got[0][2]; if (got[1][1]) $('f-fmt').value = got[1][1]; if (got[2][1]) date(got[2][1]); HS.sum(); draft(); pk.close(); go('book'); }; c.onclick = () => pick(); box.replaceChildren(p, b, c); tr(pk); };
  ask(0); if (!pk.open) pk.showModal();
}
const tr = r => { if (window.LANG && S.lang !== 'en') window.LANG.on(r); };

/* ---------- booking form helpers ---------- */
const IDS = ['f-name', 'f-reach', 'f-idea', 'f-date', 'f-bud', 'f-ref', 'f-len', 'f-voice', 'f-fmt', 'f-lit'], START = { 'Animation': ["It's for my café or shop", "It's for an event", "It's about a place", 'I have a story'], 'Web design': ['I want people to book', 'I want to show my work', "It's for an event", "It's for my shop"], 'Editing': ['I have the clips ready', "It's from an event", 'I post reels every week'], 'Paid promotion': ["It's for my café or club", "It's for an event", "It's for a product"] };
const service = () => D.querySelector('[name=kind]:checked').value; let lastKind = '';
function helpers() {
  const k = service(); if (k !== lastKind) { lastKind = k; $('starters').replaceChildren(...START[k].map(t => { const b = D.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.en = t; b.onclick = () => { const i = $('f-idea'); i.value = (i.value.trim() ? i.value.trim().replace(/[^.!?।]$/, '$&.') + ' ' : '') + t + '. '; i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); }; return b; })); tr($('starters')); }
  const v = $('f-idea').value.trim(), n = v.split(/\s+/).filter(Boolean).length, c = $('clear'); c.hidden = !v; if (v) { const sc = clamp(n / 14 + (/\bfor\b|people|customers|guests|kids|tourist|लागि|लिए/i.test(v) ? .2 : 0)); c.firstChild.style.transform = `scaleX(${Math.max(.08, sc)})`; c.lastChild.textContent = sc < .35 ? 'Good start. What is it about?' : sc < .75 ? 'Clear. Who should see it?' : 'Very clear'; tr(c); }
  const r = $('f-reach').value.trim(), dg = r.replace(/[\s()+-]/g, ''); $('reach-t').textContent = $('reach-t').dataset.k = !r ? '' : /^\S+@\S+\.\S{2,}$/.test(r) ? '(email)' : /^\d{10,13}$/.test(dg) ? '(phone)' : /^@?[\w.]{3,30}$/.test(r) && !/^\d+$/.test(r) ? '(Instagram)' : /^\d+$/.test(dg) ? '(number looks short)' : '';
  const need = ['f-name', 'f-reach', 'f-idea'], filled = ['f-name', 'f-reach', 'f-idea', 'f-date', 'f-bud'].filter(i => $(i).value.trim()).length, any = filled || HS.bag.size; $('prog').hidden = !any; $('prog').querySelector('i').style.transform = `scaleX(${filled / 5})`; $('prog-t').textContent = /short/.test($('reach-t').dataset.k || '') ? 'Check your number' : need.every(i => $(i).value.trim()) ? 'Ready to send' : `${filled} of 5 filled`; tr($('prog'));
}
let dt; const draft = () => { helpers(); clearTimeout(dt); dt = setTimeout(() => { const o = { k: service(), t: $('f-type').value, b: $('f-brand').value, h: all('#have :checked').map(e => e.id), v: {} }; IDS.forEach(i => { if ($(i).value && !/^(Not sure yet|Your choice)$/.test($(i).value)) o.v[i] = $(i).value; }); HS.keep('form', Object.keys(o.v).length || o.b ? o : undefined); }, 300); };
function date(n) { const d = new Date(); d.setDate(d.getDate() + n); $('f-date').value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
{ const o = HS.saved('form'); if (o && !IDS.some(i => $(i).value && !/^(Not sure yet|Your choice)$/.test($(i).value))) { HS.service(o.k); if (o.t) $('f-type').value = o.t; if (!$('f-type').value) $('f-type').selectedIndex = 0; for (const i in o.v) $(i).value = o.v[i]; (o.h || []).forEach(i => { if ($(i)) $(i).checked = true; }); if (o.b && !$('f-brand').value) HS.name(o.b); HS.sum(); }
  date(0); $('f-date').min = $('f-date').value; $('f-date').value = o && o.v['f-date'] >= $('f-date').min ? o.v['f-date'] : ''; HS.sum(); helpers(); }
for (const e of ['input', 'change']) $('form').addEventListener(e, draft); for (const e of ['hs-form', 'hs-bag', 'hs-name']) addEventListener(e, draft);
all('[data-kind]').forEach(a => a.addEventListener('click', () => setTimeout(draft)));
$('form').addEventListener('click', e => { const n = e.target.dataset.days; if (n) { date(+n); $('f-date').dispatchEvent(new Event('input', { bubbles: true })); } });
$('wipe').addEventListener('click', () => { $('form').reset(); [...HS.bag.keys()].forEach(k => HS.put(k)); HS.name(''); HS.keep('form'); lastKind = ''; HS.sum(); helpers(); note('Cleared'); });

/* ---------- contact card, clock, code to scan ---------- */
function vcard() { save(new Blob([`BEGIN:VCARD\r\nVERSION:3.0\r\nN:;Aadarsh;;;\r\nFN:Aadarsh (Hilly Studios)\r\nORG:Hilly Studios\r\nTEL;TYPE=CELL:+${HS.contact.whatsapp}\r\nEMAIL:whatifshortfilms26@gmail.com\r\nURL:${SITE}\r\nEND:VCARD\r\n`], { type: 'text/vcard' }), 'Hilly Studios.vcf'); note('Open the file to save us in your phone'); }
const clock = () => { $('clock').textContent = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(new Date()); }; clock(); setInterval(clock, 15000);
if (fine && innerWidth > 900) $('qr').innerHTML = '<img src="qr.svg" alt="Code that opens our WhatsApp chat" loading="lazy"><span>On a computer? Scan this to chat from your phone.</span>';

/* ---------- questions search ---------- */
$('q-find').addEventListener('input', () => { const w = $('q-find').value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0; all('#qa details').forEach(d => { const s = (d._en || '') + d.textContent.toLowerCase(), ok = w.every(k => s.includes(k)); d.hidden = !ok; n += ok; }); $('qa-none').hidden = n > 0; });

/* ---------- where you are ---------- */
const line = el('<div id="line" aria-hidden="true"></div>'), rail = el(`<nav id="rail" aria-label="Page sections">${[['top', 'Start'], ...PLACES].map(([i, t]) => `<a href="#${i}" aria-label="${t}"><span>${t}</span></a>`).join('')}</nav>`); D.body.append(line, rail);
const nav = D.querySelector('.nav'), SEC = ['top', ...PLACES.map(p => p[0])]; let ly = scrollY, here = '';
function where() { const y = scrollY, max = R.scrollHeight - innerHeight; line.style.transform = `scaleX(${max > 0 ? y / max : 0})`; if (Math.abs(y - ly) > 6) { nav.classList.toggle('up', y > ly && y > innerHeight * .9 && !HS.calm); ly = y; } let c = 'top'; for (const i of SEC) if ($(i).getBoundingClientRect().top < innerHeight * .45) c = i; if (c !== here) { here = c; all('.nav a.l,#rail a').forEach(a => { a.hash === '#' + c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); } }
addEventListener('scroll', where, { passive: true }); where();
addEventListener('pagehide', () => HS.keep('place', here === 'top' ? undefined : { i: here, at: Date.now() }));
{ const p = HS.saved('place'), n = p && PLACES.find(x => x[0] === p.i); if (n && !location.hash && scrollY < 200 && Date.now() - p.at < 2592e5) setTimeout(() => note('Welcome back.', `Carry on from ${n[1]}`, () => go(p.i)), 1200); }

/* ---------- motion ---------- */
const words = (e, wrap) => { const t = e.textContent; e._t = t; e.replaceChildren(...t.split(/(\s+)/).map(w => { if (!w.trim()) return D.createTextNode(w); const a = D.createElement('span'); if (wrap) { a.className = 'w'; const b = D.createElement('span'); b.textContent = w; a.append(b); } else a.textContent = w; return a; })); };
const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.add('vis'); setTimeout(() => tidy(e.target), 2200); }), { rootMargin: '0px 0px -9% 0px' });
const tidy = e => { if (e._t) { e.textContent = e._t; e._t = null; } e.classList.remove('rv', 'cv', 'vis', 'spl'); e.style.removeProperty('--d'); };
function settle() { all('.rv,.cv,.spl').forEach(e => { seen.unobserve(e); tidy(e); }); }
HS.settle = settle;
if (!quiet()) {
  const below = e => e.getBoundingClientRect().top > innerHeight * 1.02;
  all('.band h2').filter(e => below(e) && !e.children.length).forEach(e => { words(e, true); e.classList.add('spl'); all('.w', e).forEach((w, i) => w.style.setProperty('--d', i * .07 + 's')); seen.observe(e); });
  all('.fw').filter(below).forEach((e, i) => { e.classList.add('cv'); e.style.setProperty('--d', i * .12 + 's'); seen.observe(e); });
  for (const q of ['#services .row>*', '.kinds li', '#steps li', '.qa details', '#form>*', '.slate', '.head p', '#promote .t>p']) all(q).filter(below).forEach(e => { const i = [...e.parentElement.children].indexOf(e); e.classList.add('rv'); e.style.setProperty('--d', (i % 6) * .07 + 's'); seen.observe(e); });
}
/* lines that fill with light, the moving strip, the leaning covers, the deep sky */
let fillOn = false, stripX = 0, sv = 0, py = scrollY; const fill = $('fill'), strip = $('strip'), films = D.querySelector('.films'), skyw = $('skyw');
HS.refill = () => { words(fill, false); fillOn = true; }; HS.refill(); strip.append(strip.firstElementChild.cloneNode(true), strip.firstElementChild.cloneNode(true));
const seesaw = new Set(), vis = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seesaw.add(e.target) : seesaw.delete(e.target))); [fill, strip, films, skyw].forEach(e => vis.observe(e));
function lean() { const w = films.clientWidth; if (films.scrollWidth <= w + 4) return; all('.film', films).forEach(f => { const b = f.getBoundingClientRect(), k = clamp((b.left + b.width / 2 - innerWidth / 2) / innerWidth, -1, 1); f.style.setProperty('--ry', (-k * 16).toFixed(1) + 'deg'); }); }
films.addEventListener('scroll', () => { if (!quiet()) lean(); }, { passive: true });
/* desktop: drag the films row; pointer ring, light and pictures */
if (fine) {
  let x0 = null, s0 = 0; films.addEventListener('pointerdown', e => { if (films.scrollWidth > films.clientWidth + 4 && e.pointerType === 'mouse') { x0 = e.clientX; s0 = films.scrollLeft; } }); addEventListener('pointermove', e => { if (x0 === null) return; if (Math.abs(e.clientX - x0) > 5) films.classList.add('drag'); films.scrollLeft = s0 - (e.clientX - x0); }); addEventListener('pointerup', () => { x0 = null; setTimeout(() => films.classList.remove('drag')); });
  all('.film').forEach(f => { f.addEventListener('pointermove', e => { if (quiet() || !S.cursor) return; const b = f.querySelector('figure').getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; f.style.cssText = `--ry:${((x - .5) * 12).toFixed(1)}deg;--rx:${((.5 - y) * 9).toFixed(1)}deg;--mx:${x * 100}%;--my:${y * 100}%;--go:1`; }); f.addEventListener('pointerleave', () => { f.style.cssText = ''; }); });
  all('.nav a.l,.nav .btn,.first .btn').forEach(a => { const t = a.textContent, r = el('<span class="roll"><span></span></span>'); r.dataset.t = t; r.firstChild.textContent = t; a.replaceChildren(r); });
  const cur = el('<div id="cur" aria-hidden="true"></div>'), glow = el('<div id="glow" aria-hidden="true"></div>'), peek = el('<div id="peek" aria-hidden="true"></div>'); D.body.append(glow, peek, cur); const rows = all('#services .row'); rows.forEach(r => { const i = D.createElement('img'); i.alt = ''; r._p = i; peek.append(i); });
  let mx = -999, my = -999, cx = 0, cy = 0, gx = 0, gy = 0, mag = null, moved = 0;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; moved = performance.now(); if (cx === 0) { cx = gx = mx; cy = gy = my; } const t = e.target.closest ? e.target : D.body, on = S.cursor && !quiet(), tag = t.closest('a.film') ? 'Play' : t.closest('#pin') && !t.closest('.panel,button') && HS.block ? 'Drag' : t.closest('[data-cur]') ? t.closest('[data-cur]').dataset.cur : ''; cur.className = (on ? 'on ' : '') + (tag ? 'tag' : t.closest('a,button,label,summary,select') ? 'big' : ''); if (tag) cur.textContent = tag; glow.hidden = !on;
    const row = on && t.closest('#services .row h3') && t.closest('.row'); peek.classList.toggle('on', !!row); if (row) rows.forEach(r => { if (r === row && !r._p.src) r._p.src = r.dataset.pic; r._p.classList.toggle('on', r === row); });
    const b = on && t.closest('.btn'); if (mag && mag !== b) { mag.style.translate = ''; mag = null; } if (b) { mag = b; const q = b.getBoundingClientRect(); b.style.translate = `${((mx - q.left - q.width / 2) * .14).toFixed(1)}px ${((my - q.top - q.height / 2) * .22).toFixed(1)}px`; } }, { passive: true });
  D.addEventListener('pointerleave', () => { cur.className = ''; peek.classList.remove('on'); });
  HS.point = () => { if (performance.now() - moved > 1500) return; cx += (mx - cx) * .22; cy += (my - cy) * .22; gx += (mx - gx) * .07; gy += (my - gy) * .07; cur.style.transform = `translate(${cx}px,${cy}px)`; glow.style.transform = `translate(${gx}px,${gy}px)`; peek.style.transform = `translate(${gx * .4 + cx * .6}px,${gy * .4 + cy * .6}px)`; };
}
D.addEventListener('pointerdown', e => { const b = e.target.closest('.btn'); if (!b || HS.calm) return; const q = b.getBoundingClientRect(), s = D.createElement('span'); s.className = 'rip'; const z = q.width * 2.2; s.style.cssText = `left:${e.clientX - q.left}px;top:${e.clientY - q.top}px;width:${z}px;height:${z}px`; b.append(s); setTimeout(() => s.remove(), 650); });
D.addEventListener('click', e => { if (e.target.closest('button,a,label,summary')) HS.tick(); });

/* ---------- weather over the film ---------- */
const fx = D.createElement('canvas'); fx.className = 'sky-fx'; fx.setAttribute('aria-hidden', 'true'); const g = fx.getContext('2d'), stages = [D.querySelector('#top .stage'), D.querySelector('#end .stage')]; let P = [], kind = '', FW = 0, FH = 0, shot = null;
const dot = c => { const q = D.createElement('canvas'); q.width = q.height = 32; const x = q.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, c); r.addColorStop(.35, c); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 32, 32); return q; }, puff = (() => { const q = D.createElement('canvas'); q.width = q.height = 256; const x = q.getContext('2d'); for (let i = 0; i < 26; i++) { const X = 60 + Math.random() * 136, Y = 90 + Math.random() * 76, r = 26 + Math.random() * 44, k = x.createRadialGradient(X, Y, 0, X, Y, r); k.addColorStop(0, 'rgba(225,232,245,.16)'); k.addColorStop(1, 'rgba(225,232,245,0)'); x.fillStyle = k; x.fillRect(0, 0, 256, 256); } return q; })(); let flake = dot('#fff'), spark = dot('#ffb489');
const wx = () => S.weather === 'auto' ? ({ night: 'stars', sunset: 'sparks' }[R.dataset.mood] || 'snow') : S.weather;
function seed(k) { kind = k; const n = { snow: innerWidth < 700 ? 42 : 100, stars: innerWidth < 700 ? 60 : 130, sparks: innerWidth < 700 ? 26 : 54, mist: 6 }[k] || 0; P = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75, s: Math.random() * 6.28 })); }
function sky(ms, dt, dy) {
  const top = stages[0].parentElement.getBoundingClientRect().bottom > innerHeight * .2 && HS.film > .02, end = stages[1].getBoundingClientRect().top < innerHeight, st = top ? stages[0] : end ? stages[1] : null, k = wx(); if (!st || k === 'off' || quiet()) { if (fx.parentElement) fx.remove(); return; }
  if (fx.parentElement !== st) { st.append(fx); FW = 0; } if (k !== kind) seed(k); if (st.clientWidth !== FW || st.clientHeight !== FH) { FW = fx.width = st.clientWidth; FH = fx.height = st.clientHeight; }
  g.clearRect(0, 0, FW, FH); fx.style.opacity = top ? HS.film : 1; const t = ms / 1000, blow = clamp(((HS.mouse || .5) - .5) * 2, -1, 1);
  for (const p of P) { if (k === 'snow') { p.y += (dt * (.02 + .05 * p.z)) - dy / FH * .22 * p.z; p.x += dt * (.012 * Math.sin(t * .6 + p.s) + .03 * blow * p.z + .008); const r = 1.2 + 3.6 * p.z * p.z; g.globalAlpha = .25 + .55 * p.z; g.drawImage(flake, p.x * FW - r, p.y * FH - r, r * 2, r * 2); }
    else if (k === 'sparks') { p.y -= dt * (.02 + .045 * p.z) + dy / FH * .15 * p.z; p.x += dt * .018 * Math.sin(t * .9 + p.s) + dt * .02 * blow; const r = 1 + 2.6 * p.z; g.globalAlpha = (.35 + .5 * p.z) * (.55 + .45 * Math.sin(t * 2.2 + p.s)); g.drawImage(spark, p.x * FW - r, p.y * FH - r, r * 2, r * 2); }
    else if (k === 'stars') { const r = .7 + 1.5 * p.z * p.z; g.globalAlpha = Math.max(0, (.35 + .65 * Math.sin(t * (.6 + p.z) + p.s)) * (1 - p.y)); g.drawImage(flake, p.x * FW - r, p.y * FH * .46 - r, r * 2, r * 2); }
    else { p.x += dt * .012 * (.4 + p.z) * (blow >= 0 ? 1 : -1); const w = FW * (.7 + p.z * .8) + 260; g.globalAlpha = .5; g.drawImage(puff, p.x * (FW + w) - w, FH * (.34 + .5 * p.y) - w * .25, w, w * .5); }
    if (p.y > 1.04) p.y = -.04; if (p.y < -.05) p.y = 1.03; if (p.x > 1.04) p.x = -.04; if (p.x < -.05) p.x = 1.03; }
  if (k === 'stars') { if (!shot && Math.random() < dt * .12) shot = { x: Math.random() * .7 + .2, y: Math.random() * .16 + .04, l: 0 }; if (shot) { shot.l += dt * 1.5; const a = Math.sin(Math.min(1, shot.l) * 3.14), x = (shot.x - shot.l * .2) * FW, y = (shot.y + shot.l * .1) * FH, q = g.createLinearGradient(x, y, x + 90, y - 45); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = a; g.strokeStyle = q; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90, y - 45); g.stroke(); if (shot.l > 1) shot = null; } } g.globalAlpha = 1;
}
addEventListener('pointermove', e => { HS.mouse = e.clientX / innerWidth; }, { passive: true });
addEventListener('hs-mood', () => { spark = dot(HS.moods[R.dataset.mood] || '#ffb489'); if (menu) paint(); });

/* ---------- one loop for all of it ---------- */
let last = performance.now(), slow = 0, frames = 0, manual = 'lite' in HS.saved('look', {});
function loop(ms) {
  requestAnimationFrame(loop); if (D.hidden) { last = ms; return; } const gap = ms - last, dt = Math.min(.05, gap / 1000), y = scrollY, dy = y - py; last = ms; py = y; sv += (dy - sv) * .15;
  /* a phone that can't keep up gets the light mode by itself */
  if (!manual && !S.lite && Math.abs(dy) > .5 && gap < 400) { frames++; if (gap > 42) slow++; if (frames === 120) { if (slow > 66 && !navigator.webdriver) { S.lite = true; look(); } frames = slow = 0; } }
  sky(ms, dt, clamp(dy, -60, 60)); if (HS.point) HS.point();
  if (quiet()) { if (fillOn && fill.dataset.done !== '1') { fill.dataset.done = '1'; all('span', fill).forEach(s => { s.style.opacity = 1; }); } return; }
  if (seesaw.has(strip)) { const w = strip.firstElementChild.offsetWidth; stripX = (stripX - (1.1 + Math.min(24, Math.abs(sv)) * .55) * (sv < -1 ? -1 : 1) * dt * 60 + w * 4) % w; const tf = `translate3d(${stripX - w}px,0,0) skewX(${clamp(-sv * .35, -9, 9).toFixed(2)}deg)`; for (const c of strip.children) c.style.transform = tf; }
  if (seesaw.has(fill)) { fill.dataset.done = ''; const b = fill.getBoundingClientRect(), k = clamp((innerHeight * .86 - b.top) / (b.height + innerHeight * .32)), W = all('span', fill), n = W.length; W.forEach((s, i) => { s.style.opacity = clamp(.16 + (k * (n + 4) - i) * .34, .16, 1).toFixed(2); }); }
  if (seesaw.has(skyw)) { const b = skyw.getBoundingClientRect(); skyw.style.setProperty('--py', clamp((b.top + b.height / 2 - innerHeight / 2) / innerHeight, -1, 1).toFixed(3)); }
}
requestAnimationFrame(loop);

/* ---------- keys ---------- */
let kd; const keysheet = () => { if (!kd) kd = dialog(`<dialog class="dlg" id="keys" aria-labelledby="ky-t"><div class="top"><h2 id="ky-t">Shortcuts</h2><button class="txt" type="button" data-x>Close</button></div><dl class="keys">${[['/', 'Search'], ['M', 'Menu'], ['A', 'Ask a question'], ['B', 'Book'], ['W', 'Our work'], ['T', 'Try it'], ['S', 'Sound'], ['1 to 4', 'Change the light'], ['← →', 'Turn the mountain, or change film'], ['?', 'This list'], ['Esc', 'Close']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></dialog>`); kd.showModal(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!all('dialog[open]').length) open(true); return; } if (!S.keys || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || all('dialog[open]').length) return; const k = e.key.toLowerCase(), f = { '/': () => open(true), m: () => open(), a: () => ask(), b: () => go('book'), w: () => go('work'), t: () => go('try'), s: () => { sound(!S.sound); note(S.sound ? 'Sound on' : 'Sound off'); }, '?': keysheet, 1: () => HS.relight('first'), 2: () => HS.relight('day'), 3: () => HS.relight('sunset'), 4: () => HS.relight('night') }[k]; if (f) { e.preventDefault(); f(); } });

/* ---------- install and offline, on the hosted site ---------- */
let prompt0 = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt0 = e; if ($('inst')) $('inst').hidden = false; });
if (hosted && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- heavier parts, a screen or two before they are seen ---------- */
const lazy = (id, f) => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '120% 0px' }).observe($(id)); let tools, feats;
HS.tools = () => tools || (tools = HS.js('tools.js')); HS.feats = () => feats || (feats = HS.js('features.js')); lazy('try', HS.tools); lazy('pack', HS.feats);

/* ---------- buttons on the page that need this file ---------- */
window.PLUS = async b => {
  if (b.dataset.copy) return copy(b.dataset.copy); if (b.matches('a.film')) return play(b.closest('.fw').dataset.id); const f = b.closest('.fw') && FILMS().find(x => x.id === b.closest('.fw').dataset.id);
  switch (b.dataset.plus) {
    case 'menu': return open(); case 'keys': menu.close(); return keysheet(); case 'like': return like(f); case 'same': return same(f); case 'share': return share(f.title, SITE + '#film-' + f.id);
    case 'any': { const L = FILMS(); return play(L[Math.floor(Math.random() * L.length)].id); } case 'pick': return pick(); case 'vcard': return vcard(); case 'share-site': return share('Hilly Studios', SITE);
    case 'poster': { const p = await poster(); save(p, pname()); return note('Poster saved'); } case 'poster-share': { const p = await poster(); try { await navigator.share({ files: [new File([p], pname(), { type: 'image/jpeg' })] }); } catch (e) { if (e.name !== 'AbortError') { save(p, pname()); note('Poster saved'); } } return; }
    case 'install': if (prompt0) { prompt0.prompt(); prompt0 = null; $('inst').hidden = true; } return;
    case 'reset': Object.assign(S, DEF); if (ac && wind) wind.gain.value = 0; HS.relight(''); HS.still(false); await speak('en'); look(); return note('Back to how it was');
  }
};
Object.assign(HS, { go, play, pick, open, poster, sound, look, share, copy, vcard, ask, keysheet, dialog, el, draft, date, fine, hosted, hourLight, tr });

/* ---------- links straight to a film or the chat ---------- */
function hash() { const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('film-') && $(h)) { go('work'); if (hosted) play(h.slice(5)); } if (h === 'ask') ask(); if (h === 'menu') open(); } addEventListener('hashchange', hash); if (location.hash) setTimeout(hash, 300);
look(); if (S.lang !== 'en') speak(S.lang); if (S.sound) { const f = () => { if (S.sound) sound(true); }; addEventListener('pointerdown', f, { once: true }); }
all('#qa details').forEach(d => { d._en = d.textContent.toLowerCase(); }); R.dataset.up = '1';
})();
