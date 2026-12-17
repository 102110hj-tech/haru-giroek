// ===== 빈칸 문장 → 더 쓰고 싶은 말 =====
import { h, nav } from '../core/router.js';
import { SENTENCES, SLOTS, TEXT_MAX } from '../data/prompts.js';
import { josa } from '../data/animals.js';
import { current, update } from '../diary.js';
import { stepFrame, counter } from '../ui.js';

const slotOrder = SENTENCES.flatMap(s => s.filter(p => typeof p !== 'string').map(p => p.slot));

// ----- 빈칸 문장 (D-03) -----
export const blanks = {
  async render() {
    const d = current();
    await update({ step: 'blanks' });
    const filled = { ...d.blanks };
    let active = slotOrder.find(s => !filled[s]) || slotOrder[0];

    const sentenceBox = h('div.sentences');
    const askEl = h('p.subtitle.slot-ask');
    const optionBox = h('div.word-grid');

    function paint() {
      sentenceBox.replaceChildren(...SENTENCES.map(parts => h('p.sentence', parts.map(p => {
        if (typeof p === 'string') return p;
        const word = filled[p.slot];
        const chip = h('button.blank' + (word ? '.filled' : '') + (p.slot === active ? '.active' : ''), {
          onclick: () => { active = p.slot; paint(); },
          'aria-label': word ? `${word} (바꾸려면 누르기)` : `${SLOTS[p.slot].ask} 고르기`,
        }, word || SLOTS[p.slot].ask);
        return [chip, word && p.josa ? josa(word, p.josa[0], p.josa[1]) : ''];
      }))));
      askEl.textContent = SLOTS[active].ask;
      optionBox.replaceChildren(...SLOTS[active].options.map(([icon, word]) =>
        h('button.word-btn' + (filled[active] === word ? '.selected' : ''), {
          onclick: async () => {
            filled[active] = word;
            await update({ blanks: { ...filled } });
            const nextEmpty = slotOrder.find(s => !filled[s]);
            if (nextEmpty) active = nextEmpty;
            paint();
          },
        }, h('span.word-icon', { 'aria-hidden': 'true' }, icon), word)));
      frame.nextBtn.disabled = slotOrder.some(s => !filled[s]);
    }

    const frame = stepFrame('blanks', {
      body: [h('p.hint', '빈칸을 눌러 낱말을 골라 문장을 완성해요.'), sentenceBox, askEl, optionBox],
      next: () => nav.go('write'),
    });
    paint();
    return frame;
  },
};

// ----- 더 쓰고 싶은 말 (D-04): 150자, 건너뛸 수 있음 -----
export const write = {
  layout: { book: 'page', fill: true },          // 글 쓰는 칸을 크게 쓰려고 일기장을 화면 가득
  async render() {
    const d = current();
    await update({ step: 'write' });
    const count = counter(TEXT_MAX);
    let saveTimer = null;
    const area = h('textarea.writing', {
      maxlength: TEXT_MAX, rows: 5,
      placeholder: '오늘 있었던 일을 더 써 볼까? (안 써도 괜찮아요)',
      'aria-label': '더 쓰고 싶은 말',
      oninput: () => {
        count.set(area.value.length);
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => update({ text: area.value }), 500);
      },
    });
    area.value = d.text || '';
    count.set(area.value.length);

    const go = async () => {
      clearTimeout(saveTimer);
      await update({ text: area.value.trim().slice(0, TEXT_MAX) });
      nav.go('draw');
    };
    // 아무것도 안 썼으면 [건너뛸래요], 쓰기 시작하면 [다음]
    const frame = stepFrame('write', {
      body: [h('p.subtitle', '더 쓰고 싶은 말이 있니?'), area, count],
      next: go,
    });
    const syncLabel = () => { frame.nextBtn.textContent = area.value.trim() ? '다음 ▶' : '건너뛸래요 ▶'; };
    area.addEventListener('input', syncLabel);
    syncLabel();
    return frame;
  },
};
