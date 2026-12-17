// ===== 화면 전환 틀 =====
// 화면 하나는 { render(params, nav) → HTMLElement, leave?() } 모양의 객체입니다.
//   nav.go('이름', params)  : 다음 화면으로
//   nav.back()              : 이전 화면으로 (지나온 길을 기억합니다)
//   nav.home()              : 처음 화면으로 (지나온 길을 지웁니다)
// 주소창(URL)은 바꾸지 않습니다. 학생이 주소로 화면을 건너뛰지 못하게 하기 위해서입니다.

const screens = new Map();
let root = null;
let homeName = null;
let stack = [];          // [{ name, params }]
let currentEl = null;
let currentScreen = null;
const listeners = new Set();

export function register(name, screen) { screens.set(name, screen); }

// homeName: nav.home()이 돌아갈 처음 화면, firstName: 맨 처음 보여 줄 화면 (예: 처음 설정)
export function start(rootEl, homeScreen, firstName = homeScreen, params = {}) {
  root = rootEl; homeName = homeScreen;
  return show(firstName, params, 'forward', true);
}

export const nav = {
  go: (name, params = {}) => show(name, params, 'forward'),
  replace: (name, params = {}) => { stack.pop(); return show(name, params, 'forward'); },
  back: () => {
    if (stack.length < 2) return;
    stack.pop();
    const prev = stack.pop();
    return show(prev.name, prev.params, 'back');
  },
  home: (params = {}) => { stack = []; return show(homeName, params, 'back'); },
  get current() { return stack[stack.length - 1]?.name; },
  get canBack() { return stack.length > 1; },
  onChange: fn => { listeners.add(fn); return () => listeners.delete(fn); },
};

async function show(name, params, dir, first = false) {
  const screen = screens.get(name);
  if (!screen) throw new Error(`없는 화면: ${name}`);

  try { currentScreen?.leave?.(); } catch (e) { console.error(e); }

  const el = await screen.render(params, nav);
  el.classList.add('screen');
  dress(el, screen.layout || {});
  if (dir === 'back') el.classList.add('back-in');

  const old = currentEl;
  if (old && !first) {
    old.classList.add('leaving');
    old.addEventListener('animationend', () => old.remove(), { once: true });
    setTimeout(() => old.remove(), 400);   // 애니메이션이 꺼진 기기 대비
  }
  root.append(el);
  fitToPage(el);
  currentEl = el; currentScreen = screen;
  stack.push({ name, params });
  listeners.forEach(fn => fn(name, params));
  return el;
}

// ----- 화면을 짧게 만드는 도우미 -----
// h('div.card', { onclick }, '글자', 자식요소...)
export function h(tag, props, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (props && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) {
    children.unshift(props); props = null;
  }
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sv == null) continue;
        sk.startsWith('--') ? el.style.setProperty(sk, sv) : (el.style[sk] = sv);
      }
    }
    else if (k === 'class') el.className += ' ' + v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

// ----- 펼친 일기장 배경 (꾸밈만, 누를 수 없음) -----
// 표지, 왼쪽 줄 공책 + 오른쪽 모눈 공책, 가운데 스프링, 마스킹 테이프, 클립, 책갈피 끈, 옆 색인 탭, 연필 낙서
const DOODLE = {
  star: '<svg viewBox="0 0 40 40"><path d="M20 4l4.5 10.5L36 16l-8.6 7.6L30 35l-10-6-10 6 2.6-11.4L4 16l11.5-1.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  spark: '<svg viewBox="0 0 40 40"><path d="M20 4v32M4 20h32M9 9l22 22M31 9L9 31" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  cloud: '<svg viewBox="0 0 90 50"><path d="M20 42h52a14 14 0 0 0 0-28 20 20 0 0 0-37-4A15 15 0 0 0 20 42z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  plane: '<svg viewBox="0 0 90 70"><path d="M86 4L6 34l26 8 6 22 12-16 20 10z M32 42l54-38" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M38 64c-14 4-26 0-34-6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 6"/></svg>',
  clip: '<svg viewBox="0 0 40 100"><path d="M28 30V78a10 10 0 0 1-20 0V22a14 14 0 0 1 28 0v54" fill="none" stroke="#a89a8c" stroke-width="4" stroke-linecap="round"/><path d="M28 30V78a10 10 0 0 1-20 0V22a14 14 0 0 1 28 0v54" fill="none" stroke="#e9e2da" stroke-width="1.5" stroke-linecap="round"/></svg>',
};
function bookBackground(kind) {
  const el = document.createElement('div');
  el.className = 'book-bg ' + kind;
  el.setAttribute('aria-hidden', 'true');
  const pages = kind === 'spread'
    ? '<div class="book-page-paper lined left"></div><div class="book-page-paper grid right"></div><div class="book-spine"></div><div class="book-rings"><i></i><i></i><i></i></div>'
    : '<div class="book-page-paper lined single"></div><div class="book-margin"></div><div class="book-rings">' + '<i></i>'.repeat(7) + '</div>';
  el.innerHTML = `
    <div class="book-cover"></div>
    <div class="book-tab t1"></div><div class="book-tab t2"></div>
    ${pages}
    <div class="book-ribbon"></div>
    <div class="book-tape a"></div><div class="book-tape b"></div>
    <div class="book-doodle star">${DOODLE.star}</div>
    <div class="book-doodle cloud">${DOODLE.cloud}</div>
    <div class="book-doodle plane">${DOODLE.plane}</div>
    <div class="book-clip">${DOODLE.clip}</div>`;
  return el;
}

// ----- 화면 옷 입히기 -----
// layout.book : 'page'(한 장 공책, 기본) / 'spread'(펼친 두 쪽) / 'none'(일기장 없음)
// layout.fill : 일기장을 화면 가득 (그림판, 교사 화면처럼 내용이 큰 곳). 없으면 내용 크기에 맞춰 줄었다 늘었다
// layout.scene: 'meadow' 면 들판 그림 배경
// 위쪽 버튼 줄(.screen-head)은 일기장 바깥에 두고, 나머지 내용만 일기장 안에 넣습니다.
function dress(el, { book = 'page', fill = false, scene, scroll = false } = {}) {
  if (scroll) el.classList.add('scroll-screen');      // 원래 길어서 넘겨 보는 화면 (줄이지 않음)
  if (scene) el.classList.add('scene-' + scene);
  if (book === 'none') return;
  el.classList.add('book-screen', 'book-' + book);
  if (fill) el.classList.add('book-fill');
  const head = el.querySelector(':scope > .screen-head');
  const inner = document.createElement('div');
  inner.className = 'book-inner';
  for (const child of [...el.children]) if (child !== head) inner.append(child);
  const bookEl = document.createElement('div');
  bookEl.className = 'book';
  bookEl.append(bookBackground(book), inner);
  const wrap = document.createElement('div');
  wrap.className = 'book-wrap';
  wrap.append(bookEl);
  el.prepend(skyBackground());
  el.append(wrap);
}

// ----- 내용이 화면(일기장)보다 길면 살짝 줄여서 한눈에 보이게 -----
// 작은 태블릿이나 PC 창에서 아래 칸이 잘려 보이는 것을 막아요. 줄이는 한계는 70%이고,
// 그래도 길면 그때는 위아래로 넘겨 봐요. 교사 화면처럼 원래 넘겨 보는 화면과 그림판은 빼요.
const FIT_MIN = 0.7;
function fitToPage(el) {
  const body = el.querySelector('.book-inner > .screen-body') || el.querySelector(':scope > .screen-body');
  if (!body || el.classList.contains('scroll-screen') || body.querySelector('canvas')) return;
  let busy = false;
  const fit = () => {
    if (busy || !body.isConnected) return;
    busy = true;
    body.style.setProperty('--fit', '1');
    for (let i = 0; i < 3; i++) {                     // 칸 사이 간격은 줄지 않으니 두세 번 맞춰 봐요
      const room = body.clientHeight, need = body.scrollHeight;
      if (need <= room + 1) break;
      const cur = parseFloat(body.style.getPropertyValue('--fit')) || 1;
      body.style.setProperty('--fit', String(Math.max(FIT_MIN, cur * (room / need) * 0.99)));
    }
    requestAnimationFrame(() => { busy = false; });
  };
  requestAnimationFrame(fit);
  setTimeout(fit, 900);                               // 글꼴·그림이 늦게 뜬 뒤 한 번 더
  new ResizeObserver(fit).observe(body);
  new MutationObserver(fit).observe(body, { childList: true, subtree: true, characterData: true });
}

// ----- 일기장 뒤 하늘 배경: 파스텔 구름, 물방울, 비눗방울, 반짝이, 날리는 종이 (모두 천천히 움직여요) -----
const CLOUD_COLORS = { mint: '#cfeee2', pink: '#f9d3d8', blue: '#cfe4f3', cream: '#fbe9c9' };
function cloudSvg(color) {
  const c = CLOUD_COLORS[color];
  return `<svg viewBox="0 0 220 130" aria-hidden="true"><defs><linearGradient id="cg-${color}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0.85"/></linearGradient></defs>
    <g fill="url(#cg-${color})"><circle cx="70" cy="80" r="42"/><circle cx="112" cy="58" r="52"/><circle cx="160" cy="80" r="40"/>
    <circle cx="38" cy="98" r="28"/><circle cx="188" cy="100" r="26"/><rect x="38" y="84" width="150" height="42" rx="21"/></g></svg>`;
}
const DROP_SVG = '<svg viewBox="0 0 40 56" aria-hidden="true"><defs><radialGradient id="dg" cx="0.38" cy="0.62" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#d7ecfa"/><stop offset="1" stop-color="#a9cfe9"/></radialGradient></defs><path d="M20 2 C26 16 38 28 38 38 A18 18 0 0 1 2 38 C2 28 14 16 20 2Z" fill="url(#dg)" stroke="#9cc4e0" stroke-width="1.2"/><ellipse cx="13" cy="38" rx="4" ry="7" fill="#fff" opacity="0.85"/></svg>';
function skyBackground() {
  const sky = document.createElement('div');
  sky.className = 'book-sky';
  sky.setAttribute('aria-hidden', 'true');
  const clouds = [['mint', 'c1'], ['pink', 'c2'], ['blue', 'c3'], ['cream', 'c4'], ['blue', 'c5'], ['pink', 'c6'], ['mint', 'c7']];
  sky.innerHTML =
    clouds.map(([color, pos]) => `<div class="sky-cloud ${pos}">${cloudSvg(color)}</div>`).join('') +
    [1, 2, 3, 4].map(i => `<div class="sky-drop d${i}">${DROP_SVG}</div>`).join('') +
    [1, 2, 3, 4, 5, 6].map(i => `<i class="sky-bubble b${i}"></i>`).join('') +
    [1, 2, 3, 4, 5, 6, 7].map(i => `<i class="sky-spark s${i}">✦</i>`).join('') +
    [1, 2].map(i => `<i class="sky-paper p${i}"></i>`).join('');
  return sky;
}
