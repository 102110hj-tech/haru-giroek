// ===== 마음 기록장 시작 파일 =====
import { register, start, nav, h } from './core/router.js';
import { createIdle } from './core/idle.js';
import { onDayChange, todayKey } from './core/date.js';
import { getSettings, askPersist, pruneMoods } from './core/store.js';
import { current, loadDraft } from './diary.js';
import { setup } from './screens/setup.js';
import { home } from './screens/home.js';
import { animal, reason, feeling } from './screens/pick.js';
import { blanks, write } from './screens/write.js';
import { draw } from './screens/draw.js';
import { tomorrow, done, mine } from './screens/finish.js';
import { teacherLogin, teacher, bigview, wrapup } from './screens/teacher.js';
import { guess } from './screens/guess.js';
import { review } from './screens/review.js';
import { calendar } from './screens/calendar.js';

// ----- 화면 등록 -----
register('setup', setup);
register('home', home);
register('guess', guess);
register('calendar', calendar);
register('done', done);
register('mine', mine);
register('teacher-login', teacherLogin);
register('teacher', teacher);
register('bigview', bigview);
register('wrapup', wrapup);

// 일기 쓰기 단계: 쓰는 중인 일기가 없으면(제출 뒤 뒤로 가기 등) 처음 화면으로
const steps = { review, animal, reason, feeling, blanks, write, draw, tomorrow };
for (const [name, screen] of Object.entries(steps)) {
  register(name, {
    ...screen,
    async render(params, n) {
      if (!current() && !(await loadDraft())) { setTimeout(() => nav.home()); return h('section'); }
      return screen.render(params, n);
    },
  });
}

// ----- 자동 처음 화면 복귀 (S-05): 학생이 쓰는 화면에서만 -----
const NO_IDLE = new Set(['home', 'setup', 'teacher-login', 'teacher', 'bigview', 'wrapup']);
const idle = createIdle({ seconds: 120, onIdle: () => nav.home() });
nav.onChange(name => (NO_IDLE.has(name) ? idle.disable() : idle.enable()));

// ----- 자정이 지나면 처음 화면으로 (그날 기준은 자정) -----
onDayChange(() => { if (!NO_IDLE.has(nav.current) || nav.current === 'home') nav.home(); });

// ----- 안드로이드 뒤로 가기 버튼: 앱이 꺼지지 않고 이전 화면으로 -----
history.pushState({ haru: 1 }, '');
window.addEventListener('popstate', () => {
  history.pushState({ haru: 1 }, '');
  if (nav.canBack) nav.back();
});

// ----- 시작 -----
askPersist().catch(() => {});
pruneMoods(todayKey()).catch(() => {});             // 두 달 지난 기분 기록 정리 (C-04)
const settings = await getSettings();
const needSetup = !settings?.password || !settings?.studentNo;
start(document.getElementById('app'), 'home', needSetup ? 'setup' : 'home');

// ----- 오프라인용 서비스 워커 (PWA) -----
// 개발용 PC 주소(localhost)에서는 고친 파일이 바로 보이도록 켜지 않습니다. (시험할 때는 주소 끝에 ?pwa)
const devHost = ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && (!devHost || location.search.includes('pwa'))) {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('서비스 워커 등록 실패', err));
}
