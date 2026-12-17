// ===== 처음 화면 =====
// 아직 안 썼으면 [오늘 일기 쓰기], 쓰던 중이면 [이어 쓰기], 다 썼으면 [내 일기 보기].
// 오른쪽 아래 자물쇠를 1.5초 길게 누르면 교사 모드 (T-01).
import { h, nav } from '../core/router.js';
import { getSettings } from '../core/store.js';
import { todayKey, prettyDate } from '../core/date.js';
import { loadDraft, startDraft, todayStatus, canStudentEdit, isChecked } from "../diary.js";
import { pendingReview } from "./review.js";
import { needsCare } from '../ui.js';

const HOLD_MS = 1500;

function teacherCorner() {
  let timer = null;
  const btn = h('button.teacher-lock', { 'aria-label': '교사 모드 (길게 누르기)' }, '🔒');
  const start = e => {
    e.preventDefault();
    btn.classList.add('holding');
    timer = setTimeout(() => { btn.classList.remove('holding'); nav.go('teacher-login'); }, HOLD_MS);
  };
  const stop = () => { clearTimeout(timer); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  return btn;
}

export const home = {
  noBook: true,                // 처음 화면은 영상 배경이라 일기장 배경을 쓰지 않아요
  async render() {
    const s = await getSettings();
    const no = s.studentNo;
    const [draft, { entry, mood }] = await Promise.all([loadDraft(), todayStatus()]);

    // 오늘 고른 동물이 있으면 동물 맞히기를 거칩니다 (S-04).
    // 그래서 처음 화면에는 오늘 고른 동물 그림을 보여 주지 않습니다 (정답이 보이면 안 되니까요).
    const open = next => nav.go('guess', { next });

    // 기분 달력 (C-01, C-06): 오늘 동물을 이미 골랐으면 동물 맞히기를 거쳐서 열립니다
    const todayAnimal = entry?.animal || draft?.animal || mood?.animal;
    const calendarBtn = !s.moodOff && h("button.btn.btn-big", { onclick: () => (todayAnimal ? open("calendar") : nav.go("calendar")) }, "📅 기분 달력");

    let main;
    if (!entry && !draft && mood) {
      // 오늘 마무리로 일기 파일을 선생님께 보낸 뒤 (T-10): 다시 쓰지 않고 달력만 볼 수 있어요
      main = [
        h("p.home-state", "오늘 일기를 다 썼어요! 선생님이 잘 받았어요. 🎉"),
        h("div.btn-row", calendarBtn),
      ];
    } else if (entry && !draft) {
      main = [
        h("p.home-state", "오늘 일기를 다 썼어요! 🎉"),
        h('div.btn-row',
          h('button.btn.btn-primary.btn-big', { onclick: () => open('mine') }, '📖 내 일기 보기'),
          // 선생님이 확인하기 전에만 고칠 수 있어요 (D-07)
          canStudentEdit(entry) && h('button.btn.btn-big', { onclick: () => open('edit') }, '✏️ 고치기'),
          calendarBtn,
        ),
      ];
    } else if (draft) {
      // 아직 동물을 안 골랐으면 맞힐 것이 없으니 바로 이어 쓰기
      const resume = () => (draft.animal ? open('resume') : nav.go(draft.step || 'animal'));
      main = [
        h("p.home-state", draft.editing ? '일기를 고치던 중이에요.' : '쓰던 일기가 있어요.'),
        h('div.btn-row',
          h('button.btn.btn-primary.btn-big', { onclick: resume }, draft.editing ? '✏️ 이어 고치기' : '✏️ 이어 쓰기'),
          entry && h('button.btn.btn-big', { onclick: () => open('mine') }, '📖 내 일기 보기'),
          calendarBtn,
        ),
      ];
    } else {
      main = [
        h('div.btn-row',
          h("button.btn.btn-primary.btn-big", {
            onclick: async () => {
              await startDraft(no);
              nav.go((await pendingReview()) ? "review" : "animal");      // 전에 세운 목표가 있으면 먼저 돌아보기
            },
          }, "✏️ 오늘 일기 쓰기"),
          calendarBtn,
        ),
      ];
    }

    // 조용한 확인 표시 (T-13): 도움이 필요할 수 있는데 선생님이 아직 반응하지 않은 일기
    const quiet = s.quietMark !== false && entry && needsCare(entry) && !isChecked(entry);

    // 배경 영상: 영상 속 "마음 기록장" 제목은 그대로 두고, 영상 속 [시작하기] 자리를 인사 카드로 덮습니다.
    // .home-stage 는 영상과 같은 16:9 비율로 화면을 꽉 채워서, 가로·세로 어느 쪽이든 카드가 같은 자리에 놓입니다.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const video = h("video.home-video", {
      src: "assets/video/home.mp4", poster: "assets/video/home-poster.webp",
      autoplay: !still, loop: true, muted: true, playsinline: true, preload: "auto",
      "aria-hidden": "true", tabindex: "-1", disablepictureinpicture: true,
    });
    video.muted = true;                                  // 안드로이드 자동 재생 조건
    if (!still) video.play?.().catch(() => {});

    return h("section.home",
      h("div.home-stage",
        video,
        h("div.home-card",
          h("h1.home-hello", `${no}번 친구, 안녕?`),
          ...main,
        ),
      ),
      h("span.home-date", prettyDate(todayKey())),
      quiet && h("span.quiet-mark", { "aria-hidden": "true" }, "🍃"),
      teacherCorner(),
    );
  },
};
