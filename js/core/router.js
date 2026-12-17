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
  if (dir === 'back') el.classList.add('back-in');

  const old = currentEl;
  if (old && !first) {
    old.classList.add('leaving');
    old.addEventListener('animationend', () => old.remove(), { once: true });
    setTimeout(() => old.remove(), 400);   // 애니메이션이 꺼진 기기 대비
  }
  root.append(el);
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
