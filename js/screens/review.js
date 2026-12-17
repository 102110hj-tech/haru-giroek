// ===== 목표 돌아보기 (N-05, N-08) =====
// 오늘 일기를 시작할 때, 전에 세운 내일 목표가 있으면 그 목표를 세운 날의 동물이 묻습니다.
// 어제 썼으면 "어제", 이틀 이상 지났으면(주말, 방학) "지난번". 점수나 연속 기록은 없습니다.
import { h, nav } from '../core/router.js';
import { goalWhen } from '../core/date.js';
import { reviewAsk, REVIEW_ANSWERS, reviewById } from '../data/prompts.js';
import { current, update } from '../diary.js';
import { lastMoodBefore } from '../moods.js';
import { buddy } from '../ui.js';

// 돌아볼 목표가 있으면 { mood, when }, 없으면 null
export async function pendingReview() {
  const mood = await lastMoodBefore();
  if (!mood?.goal) return null;
  const when = goalWhen(mood.date);
  return when ? { mood, when } : null;
}

export const review = {
  layout: { book: 'none', scene: 'meadow' },     // 들판 배경
  async render() {
    const d = current();
    const p = await pendingReview();
    if (!p) { setTimeout(() => nav.replace('animal')); return h('section'); }
    await update({ step: 'review' });

    const { mood, when } = p;
    const b = buddy(mood.animal, reviewAsk(mood.goal, when), { wave: true });
    let picked = d.review?.result || null;

    const go = h('button.btn.btn-primary.btn-big', {
      disabled: !picked,
      onclick: () => nav.go('animal'),
    }, '오늘 일기 쓰러 가기 ▶');

    const buttons = REVIEW_ANSWERS.map(r => h('button.choice' + (picked === r.id ? '.selected' : ''), {
      onclick: async ev => {
        buttons.forEach(x => x.classList.remove('selected'));
        ev.currentTarget.classList.add('selected');
        picked = r.id;
        b.say(r.reply);
        await update({ review: { date: mood.date, goal: mood.goal, when, result: r.id } });
        go.disabled = false;
      },
    }, r.label));
    if (picked) b.say(reviewById(picked).reply);

    return h('section',
      h('div.screen-head', h('button.btn', { onclick: () => nav.home() }, '◀ 처음으로')),
      h('div.screen-body',
        b,
        h('div.choice-list.review-list', buttons),
        h('div.btn-row', go),
      ),
    );
  },
};
