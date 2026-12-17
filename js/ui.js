// ===== 여러 화면이 같이 쓰는 조각들 =====
import { h, nav } from './core/router.js';
import { animalById, animalImg } from './data/animals.js';
import { emotionById } from './data/emotions.js';
import { prettyDate } from './core/date.js';
import { DOT_STEPS, STEPS } from './diary.js';
import { TALK_CARD, stampById, reviewById } from './data/prompts.js';

// 동물 친구 + 말풍선. say(글자)로 말을 바꿀 수 있습니다.
export function buddy(animalId, text, { wave = false, size } = {}) {
  const a = animalById(animalId);
  const bubble = h('div.bubble', { role: 'status' }, text);
  const img = h('img', { src: animalImg(a.id), alt: a.name, style: size ? { width: size, height: size } : null });
  const el = h('div.buddy' + (wave ? '.wave' : ''), img, bubble);
  el.say = t => {
    bubble.textContent = t;
    el.classList.remove('wave'); void el.offsetWidth; el.classList.add('wave');
  };
  return el;
}

// 진행 점 (기분 → 문장 → 글 → 그림 → 내일)
export function dots(step) {
  const i = DOT_STEPS.indexOf(step);
  if (i < 0) return h('div');
  return h('div.dots', { 'aria-label': `${DOT_STEPS.length}단계 중 ${i + 1}단계` },
    DOT_STEPS.map((_, k) => h('span' + (k < i ? '.done' : k === i ? '.now' : ''))));
}

// 이전 단계로. 이어 쓰기로 바로 들어와 지나온 길이 없으면 앞 단계 화면을 엽니다.
export function goPrev(step) {
  if (nav.canBack) return nav.back();
  const prev = STEPS[STEPS.indexOf(step) - 1];
  return prev ? nav.replace(prev) : nav.home();
}

// 일기 쓰기 한 단계의 틀: 위(이전, 처음으로) / 가운데 / 아래(진행 점, 다음)
export function stepFrame(step, { body, next, nextLabel = '다음 ▶', extra }) {
  const nextBtn = next ? h('button.btn.btn-primary.btn-big', { onclick: next }, nextLabel) : null;
  const el = h('section',
    h('div.screen-head',
      h('button.btn', { onclick: () => goPrev(step), 'aria-label': '이전 단계' }, '◀ 이전'),
      h('div', { style: { flex: 1 } }),
      h('button.btn.btn-ghost', { onclick: () => nav.home() }, '처음으로'),
    ),
    h('div.screen-body', body),
    h('div.screen-foot', dots(step), h('div.foot-right', extra, nextBtn)),
  );
  el.nextBtn = nextBtn;
  return el;
}

// 도움이 필요할 수 있는 일기인지 (감정 강조, 조용한 확인 표시에 씀)
export const needsCare = e => emotionById(e?.emotion)?.group === 'care' || !!e?.tomorrow?.talk;

// 칭찬 도장 모양
export function stampMark(id, { small = false } = {}) {
  const s = stampById(id);
  if (!s) return null;
  return h('span.stamp' + (small ? '.stamp-sm' : ''), { style: { '--stamp': s.color } }, s.text);
}

const hhmm = t => new Date(t).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

// 일기 한 편 보여 주기
//   mode 'student' : 학생 "내 오늘 일기"
//   mode 'teacher' : 교사 모드 (감정 강조, 제출 시각)
//   mode 'big'     : 크게 보기(전자칠판 미러링). 감정, 내일 목표, 교사 표시를 넣지 않음 (T-08)
export function entryView(e, { mode = 'student' } = {}) {
  const teacher = mode === 'teacher', big = mode === 'big';
  const a = animalById(e.animal);
  const emo = emotionById(e.emotion);
  const drawingUrl = e.drawing ? URL.createObjectURL(e.drawing) : null;
  const care = teacher && needsCare(e);
  const t = e.teacher;
  return h('article.entry' + (care ? '.care' : '') + (big ? '.entry-big' : ''),
    h('header.entry-head',
      h('img.entry-animal', { src: animalImg(a.id), alt: '' }),
      h('div',
        h('p.entry-date', big ? `${prettyDate(e.date)} · 오늘의 동물 ${a.name}` : `${prettyDate(e.date)} · ${e.no}번 · 오늘의 동물 ${a.name}`),
        !big && emo && h('p.entry-emotion', { style: { background: emo.color } }, `${emo.face} ${emo.name}`),
        e.reason && h('p.entry-reason', `왜 ${a.name}? “${e.reason.text}”`),
      ),
      !big && t?.stamp && h('div.entry-stamp', stampMark(t.stamp)),
    ),
    h('div.entry-sentences', e.sentences.map(s => h('p', s))),
    e.text && h('p.entry-text', e.text),
    drawingUrl && h('img.entry-drawing', { src: drawingUrl, alt: '오늘 그린 그림' }),
    !big && e.review && h('p.entry-review', `🔁 지난 목표 돌아보기: "${e.review.goal}" → ${reviewById(e.review.result)?.label || ''}`),
    !big && e.tomorrow && h('div.entry-goal',
      h('span.entry-goal-label', '🌱 내일 목표'), h('span', e.tomorrow.text),
      teacher && e.tomorrow.talk && h('span.care-tag', `“${TALK_CARD}”를 골랐어요`)),
    !big && !teacher && t?.comment && h('div.entry-comment', h('span.entry-comment-label', '🧑‍🏫 선생님 한마디'), h('p', t.comment)),
    teacher && h('p.entry-meta', `제출 ${hhmm(e.submittedAt)}` + (e.editedAt ? ` · 학생이 고침 ${hhmm(e.editedAt)}` : '') +
      (t?.checkedAt ? ` · 확인 ${hhmm(t.checkedAt)}` : ' · 아직 확인 전')),
  );
}

// 글자 수 막대 (D-04)
export function counter(max) {
  const bar = h('span.counter-fill');
  const label = h('span.counter-label');
  const el = h('div.counter', h('div.counter-bar', bar), label);
  el.set = n => {
    bar.style.width = `${Math.min(100, (n / max) * 100)}%`;
    el.classList.toggle('full', n >= max);
    label.textContent = n >= max ? `${max}자를 다 썼어요!` : `${n} / ${max}`;
  };
  el.set(0);
  return el;
}
