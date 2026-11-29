// Home hero: a simulated browser that plays each extension end to end, in a loop.
// To add an extension: add a .pick button in index.html, its scene markup in #stage,
// and an entry in DEMOS below with { word, download, details, steps, play }.

const S = document.getElementById('stage');
const $ = sel => S.querySelector(sel);
const $$ = sel => [...S.querySelectorAll(sel)];
const W = 820, H = 560;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- sample data (from the extension's own demo screenshots) ----------
const LEADS = [
  ['Daylight Dental South Austin', '4.8', '1,300', '+1 512-548-8584', '', 'No website', 'warn'],
  ['Emergency Dentist of Austin', '4.6', '0', '+1 512-961-6200', '', 'Down', 'bad'],
  ['ATX Family Dental', '5.0', '35', '+1 512-717-3147', 'hello@example2.com', 'OK', ''],
  ['38th Street Dental', '4.4', '88', '+1 737-260-5523', '', 'OK', ''],
  ['Austin Dental Works', '5.0', '35', '+1 512-877-9822', 'info@example4.com', 'OK', ''],
  ['Breeze Dental', '4.8', '4', '+1 512-745-8825', 'team@example5.com', 'OK', ''],
  ['Tech Ridge Dental', '3.9', '0', '+1 512-821-2394', '', 'OK', ''],
  ['Ideal Dental Central Austin', '3.2', '35', '+1 512-451-0101', 'care@example7.com', 'No HTTPS', 'warn'],
  ['Austin Lifetime Dental', '3.2', '1,300', '+1 512-835-1924', '', 'OK', ''],
];
const check = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>';
$('.m-list').innerHTML = LEADS.map(l => `<div class="m-item"><div><b>${l[0]}</b><small><em>${l[1]} ★</em> (${l[2]}) · Dentist</small></div><span class="ok">${check}</span></div>`).join('');
$('.d-rows').innerHTML = LEADS.map(l => `<div class="d-row"><b>${l[0]}</b><span>★ ${l[1]}</span><span class="ph">${l[3]}</span><span class="${l[4] ? 'em' : 'no'}">${l[4] || '—'}</span><span class="badge ${l[6]}">${l[5]}</span></div>`).join('');
const sheetRows = [['Company', 'Rating', 'Phone', 'Email', 'Website'], ...LEADS.map(l => [l[0], l[1], l[3], l[4], l[5]])];
$('.s-body').innerHTML = Array.from({ length: 14 }, (_, i) => {
  const r = sheetRows[i];
  return `<div class="s-r${i === 0 ? ' head' : ''}"><i>${i + 1}</i>${[0, 1, 2, 3, 4].map(c => `<span>${r ? r[c] : ''}</span>`).join('')}</div>`;
}).join('');

// ---------- engine ----------
let run = 0;
class Stopped extends Error {}
const sleep = (ms, id) => new Promise((ok, no) => setTimeout(() => (id === run ? ok() : no(new Stopped())), reduce ? 0 : ms));

function fit() {
  const s = S.parentElement.clientWidth / W;
  S.style.transform = `scale(${s})`;
  S.parentElement.style.height = H * s + 'px';
  S.dataset.s = s;
}
addEventListener('resize', fit); fit();

const cursor = $('#cursor');
function at(el) {
  const s = +S.dataset.s, r = el.getBoundingClientRect(), b = S.getBoundingClientRect();
  return [(r.left - b.left + r.width / 2) / s, (r.top - b.top + r.height / 2) / s];
}
function park(x = 560, y = 380) { cursor.style.transform = `translate(${x}px, ${y}px)`; }

function tools(w) {
  return {
    async click(el) {
      const [x, y] = at(el);
      cursor.style.transform = `translate(${x}px, ${y}px)`;
      await w(800);
      cursor.classList.add('down'); el.classList.add('pressed');
      await w(170);
      cursor.classList.remove('down'); el.classList.remove('pressed');
      await w(160);
    },
    async type(el, text) { el.textContent = ''; for (const ch of text) { el.textContent += ch; await w(55); } },
    async count(els, to, ms) {
      const n = Math.max(1, Math.round(ms / 60));
      for (let i = 1; i <= n; i++) { els.forEach((e, k) => (e.textContent = Math.round(to[k] * i / n))); await w(60); }
    },
    async stagger(els, cls, ms) { for (const e of els) { e.classList.add(cls); await w(ms); } },
  };
}

function scene(name) { $$('.scene').forEach(s => s.classList.toggle('on', s.dataset.scene === name)); }
function tab(title, fav, url) { $('#tabtitle').textContent = title; $('#fav').className = 'fav ' + fav; $('#url').innerHTML = url; }
function pop(id, open) { $('#' + id).classList.toggle('open', open); $('#x-' + id.slice(4)).classList.toggle('active', open); }
let toastTimer;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1400); }
function resetStage() {
  $$('.in, .got, .gone, .open, .on, .show, .active, .sel').forEach(e => e.classList.remove('in', 'got', 'gone', 'open', 'on', 'show', 'active', 'sel'));
  $('.m-list').style.transform = ''; $('.m-q').textContent = '';
}

// ---------- the demos ----------
const DEMOS = {
  ls: {
    word: 'find leads.',
    download: ['Download Lead Scraper', 'https://github.com/renthelautomations/google-maps-lead-scraper/releases/latest'],
    details: 'lead-scraper.html',
    steps: ['Search Google Maps', 'Open Lead Scraper', 'Start scraping', 'Open the dashboard', 'Download the leads', 'Copy for Sheets', 'Paste into Google Sheets'],
    async play(w, step) {
      const t = tools(w);
      tab('Google Maps', 'maps', '<b>google.com</b>/maps'); scene('maps');
      $('.p-dot').className = 'p-dot'; $('.p-state').textContent = 'Ready'; $('.p-note').textContent = 'Open a Maps search, then start.';
      $$('.c-leads, .c-emails, .c-phones').forEach(e => (e.textContent = '0'));
      $('.p-start').classList.remove('stop'); $('.p-start span').textContent = 'Start scraping';

      step(0); await w(700);
      await t.click($('.m-search'));
      await t.type($('.m-q'), 'dentist in austin tx');
      $('#url').innerHTML = '<b>google.com</b>/maps/search/dentist+in+austin+tx';
      await w(250);
      await t.stagger($$('.m-item'), 'in', 70);
      await t.stagger($$('.pin'), 'in', 50);
      await w(600);

      step(1);
      await t.click($('#x-ls')); pop('pop-ls', true); await w(900);

      step(2);
      await t.click($('.p-start'));
      $('.p-start').classList.add('stop'); $('.p-start span').textContent = 'Stop';
      $('.p-dot').className = 'p-dot busy'; $('.p-state').textContent = 'Scraping…'; $('.p-note').textContent = 'Reading results and checking websites.';
      park(470, 300);
      const items = $$('.m-item');
      await Promise.all([
        t.count([$('.c-leads'), $('.c-emails'), $('.c-phones')], [23, 10, 23], 3800),
        (async () => { for (let i = 0; i < items.length; i++) { items[i].classList.add('got'); $('.m-list').style.transform = `translateY(${-Math.max(0, i - 4) * 58}px)`; await w(420); } })(),
      ]);
      $('.p-start').classList.remove('stop'); $('.p-start span').textContent = 'Start scraping';
      $('.p-dot').className = 'p-dot ok'; $('.p-state').textContent = 'Done'; $('.p-note').textContent = 'Added 23 new leads. Export them below.';
      await w(900);

      step(3);
      await t.click($('.p-dash')); pop('pop-ls', false);
      tab('Dashboard · Lead Scraper', 'dash', '<b>chrome-extension</b>://lead-scraper/dashboard'); scene('dash');
      park(600, 420); await w(300);
      await t.stagger($$('.d-row'), 'in', 90);
      await w(1300);

      step(4);
      await t.click($('#x-ls')); pop('pop-ls', true); await w(700);
      await t.click($('.p-csv')); toast('leads.csv downloaded'); await w(1300);

      step(5);
      await t.click($('.p-copy')); toast('23 rows copied'); await w(1300);
      pop('pop-ls', false);

      step(6);
      tab('Leads - Google Sheets', 'sheets', '<b>docs.google.com</b>/spreadsheets/d/leads'); scene('sheets'); await w(500);
      const a1 = $('.s-r span');
      await t.click(a1); $('.s-r').classList.add('sel');
      $('#kbd').classList.add('show'); await w(650); $('#kbd').classList.remove('show');
      $('.s-r').classList.remove('sel');
      await t.stagger($$('.s-r').slice(0, sheetRows.length), 'in', 110);
      park(640, 470);
      await w(2400);
    },
  },

  ab: {
    word: 'block ads.',
    download: ['Download Ad Blocker', 'https://github.com/renthelautomations/ad-popup-blocker/releases/latest'],
    details: 'ad-blocker.html',
    steps: ['A page full of junk', 'Open Ad Blocker', 'Turn it on', 'Scam pages get flagged'],
    async play(w, step) {
      const t = tools(w);
      tab('MovieSite', 'movie', '<b>moviesite.test</b>/watch/free-movie'); scene('movie');
      $('.a-state').textContent = 'Not protected'; $('.a-ads').textContent = '0'; $('.a-pops').textContent = '0';

      step(0); await w(900);
      $('.mv-notif').classList.add('in'); await w(700);
      $('.mv-pop').classList.add('in'); await w(1400);

      step(1);
      await t.click($('#x-ab')); pop('pop-ab', true); await w(900);

      step(2);
      await t.click($('.a-toggle')); $('.a-toggle').classList.add('on'); $('.a-state').textContent = 'Protected';
      const junk = [$('.mv-pop'), $('.mv-notif'), $('.mv-cookie'), ...$$('.mv-ad'), $('.mv-banner')];
      await Promise.all([t.count([$('.a-ads'), $('.a-pops')], [11, 7], 2000), t.stagger(junk, 'gone', 320)]);
      await w(900);
      await t.click($('.mv-video')); pop('pop-ab', false); await w(1300);

      step(3);
      tab('Verify you are human', 'scam', '<b>free-movies.xyz</b>/verify'); scene('scam'); park(520, 420); await w(800);
      $('.sc-warn').classList.add('in'); await w(2800);
    },
  },
};

// ---------- controller ----------
const ORDER = Object.keys(DEMOS);
const picks = [...document.querySelectorAll('.pick')];
const word = document.getElementById('word');
const caption = document.getElementById('caption');
const dl = document.getElementById('dl'), details = document.getElementById('details');

function setActive(id) {
  const d = DEMOS[id];
  picks.forEach(p => { const on = p.dataset.id === id; p.setAttribute('aria-selected', on); p.tabIndex = on ? 0 : -1; if (on) p.querySelector('.prog i').style.width = '0'; });
  if (word.textContent !== d.word) {
    word.classList.add('out');
    setTimeout(() => { word.textContent = d.word; word.classList.remove('out'); }, reduce ? 0 : 300);
  }
  dl.textContent = d.download[0]; dl.href = d.download[1]; details.href = d.details;
}

async function play(id) {
  const my = ++run;
  const w = ms => sleep(ms, my);
  const d = DEMOS[id];
  resetStage(); park(); setActive(id);
  const bar = picks.find(p => p.dataset.id === id).querySelector('.prog i');
  const step = i => { caption.textContent = d.steps[i]; bar.style.width = ((i + 1) / d.steps.length) * 100 + '%'; };
  try {
    await d.play(w, step);
    if (reduce) return; // show the finished state, no loop
    await w(600);
    play(ORDER[(ORDER.indexOf(id) + 1) % ORDER.length]);
  } catch (e) { if (!(e instanceof Stopped)) throw e; }
}

picks.forEach((p, i) => {
  p.addEventListener('click', () => play(p.dataset.id));
  p.addEventListener('keydown', e => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (k) { const n = picks[(i + k + picks.length) % picks.length]; n.focus(); play(n.dataset.id); e.preventDefault(); }
  });
});

// entrances
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
document.querySelectorAll('.fade, .grow').forEach(el => io.observe(el));

(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fit(); play(ORDER[0]); });
