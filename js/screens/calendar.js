// ===== 내 기분 달력 (C-01 ~ C-06): 학생 본인 화면에서만 =====
// 이번 달과 지난달만 볼 수 있어요. 날짜 칸에 그날의 동물 + 감정 표정.
// 날짜를 누르면 동물, 감정, 내일 목표, 목표 돌아보기 결과 (일기 글과 그림은 없음).
import { h, nav } from '../core/router.js';
import { todayKey, parseKey, dayKey, prettyDate } from '../core/date.js';
import { animalById, animalImg } from '../data/animals.js';
import { EMOTIONS, emotionById } from '../data/emotions.js';
import { reviewById, TALK_CARD } from '../data/prompts.js';
import { allMoods } from '../moods.js';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

function monthGrid(year, month, byDate, onPick) {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const today = todayKey();
  const cells = [];
  for (let i = 0; i < first.getDay(); i++) cells.push(h('div.cal-cell.cal-empty'));
  for (let d = 1; d <= days; d++) {
    const key = dayKey(new Date(year, month, d));
    const m = byDate.get(key);
    const emo = m && emotionById(m.emotion);
    cells.push(h('button.cal-cell' + (m ? '.has' : '') + (key === today ? '.today' : ''), {
      disabled: !m,
      style: emo ? { background: emo.color } : null,
      'aria-label': m ? `${d}일 ${animalById(m.animal)?.name} ${emo?.name || ''}` : `${d}일`,
      onclick: m ? () => onPick(m) : null,
    },
      h('span.cal-day', String(d)),
      m && h('img.cal-animal', { src: animalImg(m.animal, true), alt: '' }),
      emo && h('span.cal-face', emo.face),
    ));
  }
  return h('div.cal-grid', WEEK.map(w => h('div.cal-week', w)), cells);
}

// 이번 달 감정을 표정별 개수로 (C-03)
function emotionBars(moods) {
  const count = new Map();
  moods.forEach(m => count.set(m.emotion, (count.get(m.emotion) || 0) + 1));
  const max = Math.max(1, ...count.values());
  const rows = EMOTIONS.filter(e => count.get(e.id)).map(e => h('div.bar-row',
    h('span.bar-label', `${e.face} ${e.name}`),
    h('span.bar-track', h('span.bar-fill', { style: { width: `${(count.get(e.id) / max) * 100}%`, background: e.color } })),
    h('span.bar-num', `${count.get(e.id)}번`),
  ));
  return h('div.card.cal-bars', rows.length ? rows : h('p.hint', '이 달에는 아직 기록이 없어요.'));
}

function dayDetail(m) {
  const a = animalById(m.animal);
  const emo = emotionById(m.emotion);
  const r = m.review && reviewById(m.review.result);
  return h('div.card.cal-detail',
    h('img.cal-detail-animal', { src: animalImg(m.animal), alt: '' }),
    h('div',
      h('p.entry-date', prettyDate(m.date)),
      h('p.cal-detail-line', `오늘의 동물: ${a?.name}`),
      emo && h('p.cal-detail-line', `기분: ${emo.face} ${emo.name}`),
      m.goal && h('p.cal-detail-line', `🌱 내일 목표: ${m.goal === TALK_CARD ? '선생님께 이야기하기' : m.goal}`),
      r && h('p.cal-detail-line', `돌아보기: ${r.label}`),
    ),
  );
}

export const calendar = {
  layout: { book: 'spread', fill: true },      // 왼쪽 달력, 오른쪽 설명
  async render({ offset = 0 } = {}) {
    const moods = await allMoods();
    const byDate = new Map(moods.map(m => [m.date, m]));
    const t = parseKey(todayKey());
    const view = new Date(t.getFullYear(), t.getMonth() - offset, 1);
    const y = view.getFullYear(), mo = view.getMonth();
    const prefix = `${y}-${String(mo + 1).padStart(2, '0')}-`;
    const monthMoods = moods.filter(m => m.date.startsWith(prefix));

    const detail = h('div.cal-detail-wrap', h('p.hint', '날짜를 누르면 그날을 볼 수 있어요.'));
    const pick = m => detail.replaceChildren(dayDetail(m));

    return h('section.calendar-screen',
      h('div.screen-head',
        h('button.btn', { onclick: () => nav.home() }, '◀ 처음으로'),
        h('div.cal-nav',
          h('button.btn', { disabled: offset >= 1, onclick: () => nav.replace('calendar', { offset: 1 }), 'aria-label': '지난달' }, '◀'),
          h('h1.subtitle', `📅 ${mo + 1}월 내 기분`),
          h('button.btn', { disabled: offset <= 0, onclick: () => nav.replace('calendar', { offset: 0 }), 'aria-label': '이번 달' }, '▶'),
        ),
        h('div', { style: { width: '120px' } }),
      ),
      h('div.screen-body.scroll-body.cal-body',
        h('div.cal-main', monthGrid(y, mo, byDate, pick)),
        h('div.cal-side', detail, emotionBars(monthMoods)),
      ),
    );
  },
};
