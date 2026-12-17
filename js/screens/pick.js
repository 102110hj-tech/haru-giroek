// ===== 동물 고르기 → 왜 골랐어? → 인사 + 기분 고르기 =====
import { h, nav } from '../core/router.js';
import { ANIMALS, animalById, animalImg } from '../data/animals.js';
import { EMOTIONS, emotionById } from '../data/emotions.js';
import { REASONS, REASON_MAX } from '../data/prompts.js';
import { current, update } from '../diary.js';
import { buddy, stepFrame, goPrev } from '../ui.js';

// ----- 오늘의 동물 고르기 (A-01 ~ A-03) -----
export const animal = {
  layout: { book: 'none', scene: 'meadow' },
  async render() {
    const d = current();
    await update({ step: 'animal' });
    return h('section',
      h('div.screen-head',
        h('button.btn', { onclick: () => goPrev('animal') }, '◀ 이전'),
        h('h1.subtitle', { style: { flex: 1 } }, '오늘 내 기분이랑 닮은 동물 친구는 누구야?'),
      ),
      h('div.screen-body',
        h('div.animal-grid',
          ANIMALS.map(a => h('button.animal-card' + (d.animal === a.id ? '.selected' : ''), {
            onclick: async () => {
              // 동물을 바꾸면 고른 이유도 다시 고릅니다
              await update(d.animal === a.id ? { animal: a.id } : { animal: a.id, reason: null });
              nav.go('reason');
            },
          }, h('img', { src: animalImg(a.id, false), alt: '' }), a.name)),
        ),
      ),
    );
  },
};

// ----- 왜 이 동물을 골랐어? (A-05) -----
export const reason = {
  layout: { book: 'spread' },                     // 펼친 두 쪽: 왼쪽 동물, 오른쪽 말풍선
  async render() {
    const d = current();
    await update({ step: 'reason' });
    const a = animalById(d.animal);
    const b = buddy(a.id, `왜 나를 골랐어?`, { wave: true });

    const choose = async r => { await update({ reason: r }); nav.go('feeling'); };

    const input = h('input.field', { type: 'text', maxlength: REASON_MAX, placeholder: `${REASON_MAX}자까지 쓸 수 있어요`, 'aria-label': '고른 이유 직접 쓰기' });
    const own = h('div.own-input.hidden',
      input,
      h('button.btn.btn-primary', { onclick: () => {
        const t = input.value.trim();
        if (!t) { b.say('어떤 이유인지 써 줄래?'); input.focus(); return; }
        choose({ id: 'custom', text: t });
      } }, '이걸로 할래'),
    );
    if (d.reason?.id === 'custom') input.value = d.reason.text;

    return h('section',
      h('div.screen-head',
        h('button.btn', { onclick: () => goPrev('reason') }, '◀ 다시 고를래'),
        h('div', { style: { flex: 1 } }),
        h('button.btn.btn-ghost', { onclick: () => nav.home() }, '처음으로'),
      ),
      h('div.screen-body',
        b,
        h('div.choice-list',
          REASONS.map(r => h('button.choice' + (d.reason?.id === r.id ? '.selected' : ''), {
            onclick: () => choose({ id: r.id, text: r.text(a) }),
          }, r.text(a))),
          h('button.choice.choice-own' + (d.reason?.id === 'custom' ? '.selected' : ''), {
            onclick: () => { own.classList.remove('hidden'); input.focus(); },
          }, '✏️ 내가 쓸래'),
        ),
        own,
      ),
    );
  },
};

// ----- 동물 친구 인사 + 기분 고르기 (H-01 ~ H-03) -----
export const feeling = {
  async render() {
    const d = current();
    await update({ step: 'feeling' });
    const a = animalById(d.animal);
    const b = buddy(a.id, '안녕! 오늘 하루는 어땠니?', { wave: true });

    const frame = stepFrame('feeling', {
      body: [
        b,
        h('div.emotion-grid',
          EMOTIONS.map(e => h('button.emotion-btn' + (d.emotion === e.id ? '.selected' : ''), {
            style: { background: e.color },
            'aria-pressed': d.emotion === e.id ? 'true' : 'false',
            onclick: async ev => {
              frame.querySelectorAll('.emotion-btn').forEach(x => { x.classList.remove('selected'); x.setAttribute('aria-pressed', 'false'); });
              ev.currentTarget.classList.add('selected'); ev.currentTarget.setAttribute('aria-pressed', 'true');
              b.say(e.reply);
              await update({ emotion: e.id });
              frame.nextBtn.disabled = false;
            },
          }, h('span.face', { 'aria-hidden': 'true' }, e.face), e.name)),
        ),
      ],
      next: () => nav.go('blanks'),
    });
    frame.nextBtn.disabled = !d.emotion;
    if (d.emotion) b.say(emotionById(d.emotion).reply);
    return frame;
  },
};
