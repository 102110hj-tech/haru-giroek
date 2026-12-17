// ===== 내일 이어가기 → 제출 → 내 오늘 일기 =====
import { h, nav } from '../core/router.js';
import { animalById } from '../data/animals.js';
import { TOMORROW, tomorrowKind, TALK_CARD, GOAL_MAX, PRAISE, CHEER } from '../data/prompts.js';
import { current, update, submit, todayEntry, editToday, canStudentEdit } from '../diary.js';
import { buddy, stepFrame, entryView } from '../ui.js';
import { getSettings } from '../core/store.js';

// ----- 내일 이어가기 (N-01 ~ N-06): 건너뛸 수 없음 -----
export const tomorrow = {
  layout: { book: 'spread' },
  async render() {
    const d = current();
    await update({ step: 'tomorrow' });
    const kind = tomorrowKind(d.emotion);
    const q = TOMORROW[kind];
    const b = buddy(d.animal, q.ask);
    let picked = d.tomorrow?.kind === kind ? d.tomorrow : null;

    const input = h('input.field', { type: 'text', maxlength: GOAL_MAX, placeholder: `${GOAL_MAX}자까지 쓸 수 있어요`, 'aria-label': '내일 목표 직접 쓰기' });
    const own = h('div.own-input.hidden', input);
    if (picked?.custom) { input.value = picked.text; own.classList.remove('hidden'); }

    const cards = q.cards.map(text => h('button.choice' + (picked && !picked.custom && picked.text === text ? '.selected' : '') + (text === TALK_CARD ? '.choice-talk' : ''), {
      onclick: ev => select({ text, custom: false }, ev.currentTarget),
    }, text === TALK_CARD ? `🙋 ${text}` : text));
    const ownBtn = h('button.choice.choice-own' + (picked?.custom ? '.selected' : ''), {
      onclick: ev => { own.classList.remove('hidden'); input.focus(); select(null, ev.currentTarget); },
    }, '✏️ 내가 쓸래');

    function select(p, el) {
      [...cards, ownBtn].forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
      picked = p;
      if (p) { own.classList.add('hidden'); b.say(p.text === TALK_CARD ? '좋아, 선생님께 꼭 이야기해 보자. 용기 내 줘서 고마워!' : CHEER); }
      sync();
    }
    function sync() {
      const ok = picked || (!own.classList.contains('hidden') && input.value.trim());
      frame.nextBtn.disabled = !ok;
    }
    input.addEventListener('input', () => { picked = null; sync(); });

    const frame = stepFrame('tomorrow', {
      body: [b, h('div.choice-list', cards, ownBtn), own],
      nextLabel: '다 썼어요! ✨',
      next: async () => {
        const goal = picked || { text: input.value.trim(), custom: true };
        await update({ tomorrow: { kind, text: goal.text, custom: !!goal.custom, talk: goal.text === TALK_CARD } });
        await submit();
        nav.go('done', { animal: d.animal });
      },
    });
    sync();
    return frame;
  },
};

// ----- 제출 완료: 동물 친구의 칭찬 (D-08) -----
export const done = {
  render({ animal }) {
    const a = animalById(animal);
    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    return h('section.done',
      h('div.screen-body',
        h('div.confetti', { 'aria-hidden': 'true' }, '🎉 ⭐ 🎈 ⭐ 🎉'),
        buddy(a.id, praise, { wave: true, size: '260px' }),
        h('div.btn-row',
          h('button.btn.btn-primary.btn-big', { onclick: () => nav.replace('mine') }, '📖 내 일기 보기'),
          h('button.btn.btn-big', { onclick: () => nav.home() }, '끝내기'),
        ),
      ),
    );
  },
};

// ----- 내 오늘 일기 (M-01 ~ M-03) -----
export const mine = {
  layout: { book: 'page', fill: true },
  async render() {
    const [e, s] = await Promise.all([todayEntry(), getSettings()]);
    if (!e) { setTimeout(() => nav.home()); return h('section'); }
    return h('section',
      h('div.screen-head',
        h('h1.subtitle', { style: { flex: 1, textAlign: 'left' } }, '📖 내 오늘 일기'),
        canStudentEdit(e)
          ? h('button.btn', { onclick: async () => { await editToday(); nav.go('animal'); } }, '✏️ 고치기')
          : h('span.hint', '선생님이 확인했어요 ✓'),
        s?.moodOff ? null : h('button.btn', { onclick: () => nav.go('calendar') }, '📅 기분 달력'),
        h('button.btn.btn-primary', { onclick: () => nav.home() }, '끝내기'),
      ),
      h('div.screen-body.scroll-body', entryView(e)),
    );
  },
};
