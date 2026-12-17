// ===== 자동 처음 화면 복귀 (S-05) =====
// 아무것도 누르지 않고 정해진 시간이 지나면 처음 화면으로 돌아갑니다.
// 돌아가기 10초 전에 "곧 처음 화면으로 돌아가요" 안내를 띄우고, 화면을 누르면 다시 처음부터 셉니다.

export function createIdle({ seconds = 120, warnSeconds = 10, onIdle }) {
  let timer = null, warnTimer = null, tick = null, warnEl = null;
  let enabled = false;

  const hideWarn = () => { clearInterval(tick); warnEl?.remove(); warnEl = null; };

  const showWarn = () => {
    let left = warnSeconds;
    warnEl = document.createElement('div');
    warnEl.className = 'idle-warn';
    warnEl.setAttribute('role', 'status');
    const paint = () => { warnEl.textContent = `${left}초 뒤에 처음 화면으로 돌아가요. 계속하려면 화면을 눌러요!`; };
    paint();
    document.body.append(warnEl);
    tick = setInterval(() => { left--; if (left > 0) paint(); }, 1000);
  };

  const reset = () => {
    if (!enabled) return;
    clearTimeout(timer); clearTimeout(warnTimer); hideWarn();
    warnTimer = setTimeout(showWarn, Math.max(0, seconds - warnSeconds) * 1000);
    timer = setTimeout(() => { hideWarn(); onIdle(); }, seconds * 1000);
  };

  const events = ['pointerdown', 'keydown', 'input', 'wheel'];
  events.forEach(e => window.addEventListener(e, reset, { passive: true, capture: true }));

  return {
    // 학생이 쓰는 화면에서는 켜고, 처음 화면과 교사 모드에서는 끕니다.
    enable() { if (!enabled) { enabled = true; reset(); } },
    disable() { enabled = false; clearTimeout(timer); clearTimeout(warnTimer); hideWarn(); },
    setSeconds(s) { seconds = s; reset(); },
    get enabled() { return enabled; },
  };
}
