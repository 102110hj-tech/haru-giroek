// ===== 동물 맞히기 (S-04) =====
// 같은 날 다시 들어오면 오늘 고른 동물을 찾아야 내 일기가 열립니다.
// 틀리면 꾸중 없이 다시. 3번 틀리면 "선생님께 말해 줘"를 보이고 오늘은 잠급니다 (교사 모드에서 풀기).
import { h, nav } from '../core/router.js';
import { ANIMALS, animalImg } from '../data/animals.js';
import { GUESS_TRIES } from '../data/prompts.js';
import { getSettings, saveSettings } from '../core/store.js';
import { todayKey } from '../core/date.js';
import { loadDraft, todayStatus, editToday } from "../diary.js";

// 맞혔을 때 갈 곳
async function proceed(next) {
  if (next === 'edit') { await editToday(); return nav.replace('animal'); }
  if (next === 'resume') { const d = await loadDraft(); return nav.replace(d?.step || 'animal'); }
  if (next === "calendar") return nav.replace("calendar");
  return nav.replace("mine");
}

function lockedView() {
  return h('section',
    h('div.screen-head', h('button.btn', { onclick: () => nav.home() }, '◀ 처음으로')),
    h('div.screen-body',
      h('p.title', '🙋'),
      h('h1.subtitle', '선생님께 말해 줘!'),
      h('p.hint', '선생님이 열어 주시면 다시 볼 수 있어요.'),
    ),
  );
}

export const guess = {
  async render({ next = 'mine' }) {
    const s = await getSettings();
    if (s.guessLock === todayKey()) return lockedView();

    const [{ entry, mood }, draft] = await Promise.all([todayStatus(), loadDraft()]);
    const answer = next === "resume" ? draft?.animal : (entry?.animal || draft?.animal || mood?.animal);
    if (!answer) { setTimeout(() => proceed(next)); return h('section'); }

    let wrong = 0;
    const msg = h('p.subtitle.guess-msg', { role: 'status' }, '오늘 고른 동물 친구를 찾아 줘!');
    const el = h('section',
      h('div.screen-head',
        h('button.btn', { onclick: () => nav.home() }, '◀ 처음으로'),
        h('div', { style: { flex: 1 } }, msg),
      ),
      h('div.screen-body',
        h('div.animal-grid',
          ANIMALS.map(a => h('button.animal-card', {
            onclick: async ev => {
              if (a.id === answer) return proceed(next);
              wrong++;
              ev.currentTarget.classList.add('nope');
              if (wrong >= GUESS_TRIES) {
                await saveSettings({ guessLock: todayKey() });
                el.replaceChildren(el.querySelector(".book-bg"), ...lockedView().childNodes);   // 일기장 배경은 남겨요
                return;
              }
              msg.textContent = '음, 이 친구는 아니야. 다시 찾아볼까?';
            },
          }, h('img', { src: animalImg(a.id), alt: '' }), a.name)),
        ),
      ),
    );
    return el;
  },
};
