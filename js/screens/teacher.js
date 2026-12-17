// ===== 교사 모드 =====
// 1단계: 비밀번호, 일기 읽기, 번호 바꾸기
// 2단계: 반응(추천 문구·단축 버튼·직접 쓰기), 칭찬 도장, 확인 잠금/풀기, 크게 보기, 동물 맞히기 잠금 풀기, 설정
// 오늘 마무리(파일 저장 후 정리)는 3단계에서 이 화면에 붙입니다.
import { h, nav } from '../core/router.js';
import { getSettings, saveSettings } from '../core/store.js';
import { checkPassword } from '../core/password.js';
import { todayKey, prettyDate } from '../core/date.js';
import { allEntries, saveTeacher, deleteEntry, isChecked, discardDraft } from '../diary.js';
import { entryView, stampMark } from '../ui.js';
import { TEACHER_PHRASES, phraseTypeFor, goalCheer, STAMPS } from '../data/prompts.js';
import { buildFile, canShareFile, shareFile, downloadFile } from '../wrapup-file.js';
import { saveMood, clearMoods, keepLatestMood } from '../moods.js';
import { get } from '../core/store.js';

// 교사 모드를 나가면 다음에 다시 비밀번호를 묻습니다.
export const teacherLogin = {
  render() {
    const msg = h('p.hint.form-msg', { role: 'alert' });
    const pw = h('input.field', { type: 'password', autocomplete: 'current-password', placeholder: '교사 비밀번호', 'aria-label': '교사 비밀번호' });
    let tries = 0;
    const go = async () => {
      const s = await getSettings();
      if (await checkPassword(pw.value, s.password)) {
        nav.replace('teacher');
      } else {
        tries++;
        pw.value = '';
        msg.textContent = tries >= 3 ? '비밀번호가 맞지 않아요. 학생이라면 선생님께 말해 줘!' : '비밀번호가 맞지 않아요.';
        pw.focus();
      }
    };
    pw.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => pw.focus(), 300);
    return h('section.teacher-screen',
      h('div.screen-head', h('button.btn', { onclick: () => nav.home() }, '◀ 학생 화면으로')),
      h('div.screen-body',
        h('h1.subtitle', '🔒 교사 모드'),
        h('div.card.login-card', pw, msg, h('button.btn.btn-primary', { onclick: go }, '열기')),
      ),
    );
  },
};

// 두 번 눌러야 실행되는 버튼 (지우기 등)
function twoTapButton(label, armedLabel, action, cls = '') {
  let armed = null;
  const btn = h('button.btn' + cls, {
    onclick: async () => {
      if (!armed) {
        btn.textContent = armedLabel; btn.classList.add('armed');
        armed = setTimeout(() => { armed = null; btn.textContent = label; btn.classList.remove('armed'); }, 3000);
        return;
      }
      clearTimeout(armed); armed = null;
      await action();
    },
  }, label);
  return btn;
}

// 일기 한 편 + 반응 패널. 저장하면 이 묶음만 다시 그립니다.
function entryWithReaction(entry) {
  const wrap = h('div.entry-block');

  function paint(e) {
    const t = e.teacher || {};
    const type = phraseTypeFor(e.emotion);
    const status = h('span.save-status', { role: 'status' });

    const comment = h('textarea.field.comment-box', { rows: 2, placeholder: '선생님 한마디 (직접 쓰거나 아래 문구를 눌러요)', 'aria-label': '선생님 한마디' });
    comment.value = t.comment || '';

    const save = async patch => {
      const next = await saveTeacher(e.date, patch);
      paint(next);
      wrap.querySelector('.save-status').textContent = '저장했어요 ✓';
    };

    // 추천 문구: 누르면 입력칸에 들어가고, 고쳐서 저장할 수 있어요 (T-06)
    const suggestions = [
      ...TEACHER_PHRASES[type].lines,
      e.tomorrow && goalCheer(e.tomorrow.text),
    ].filter(Boolean).map(line => h('button.phrase', {
      onclick: () => { comment.value = comment.value ? `${comment.value} ${line}` : line; comment.focus(); },
    }, line));

    // 단축 버튼: 한 번 누르면 바로 저장 (T-05)
    const quick = Object.entries(TEACHER_PHRASES).map(([k, p]) => h('button.btn.btn-soft' + (k === type ? '.suggested' : ''), {
      onclick: () => save({ comment: p.lines[0] }),
    }, p.label));

    const stamps = STAMPS.map(s => h('button.stamp-btn' + (t.stamp === s.id ? '.selected' : ''), {
      'aria-label': `도장 ${s.text}`, 'aria-pressed': t.stamp === s.id ? 'true' : 'false',
      onclick: () => save({ stamp: t.stamp === s.id ? null : s.id }),
    }, stampMark(s.id, { small: true })));

    const panel = h('div.reaction',
      h('div.reaction-row', h('span.reaction-label', '단축 반응'), quick),
      h('div.reaction-row', h('span.reaction-label', '추천 문구'), h('div.phrases', suggestions)),
      h('div.reaction-row.comment-row', comment,
        h('button.btn.btn-primary', { onclick: () => save({ comment: comment.value.trim() }) }, '한마디 저장')),
      h('div.reaction-row', h('span.reaction-label', '칭찬 도장'), h('div.stamps', stamps)),
      h('div.reaction-row.reaction-foot',
        h('button.btn', { onclick: () => nav.go('bigview', { date: e.date }) }, '📺 크게 보기'),
        h('button.btn', { onclick: () => nav.go('wrapup', { date: e.date }) }, '🌙 오늘 마무리'),
        isChecked(e) && (t.unlocked
          ? h('span.hint', '학생이 다시 고칠 수 있어요')
          : h('button.btn', { onclick: () => save({ unlocked: true }) }, '✏️ 학생이 고칠 수 있게 풀기')),
        !isChecked(e) && h('button.btn', { onclick: () => save({}) }, '✓ 확인만 하기'),
        h('div', { style: { flex: 1 } }),
        status,
        twoTapButton('🗑️ 일기 지우기', '한 번 더 누르면 지워져요', async () => { await deleteEntry(e.date); wrap.remove(); }, '.btn-ghost'),
      ),
    );
    wrap.replaceChildren(entryView(e, { mode: 'teacher' }), panel);
  }
  paint(entry);
  return wrap;
}

export const teacher = {
  layout: { book: 'page', fill: true, scroll: true },
  async render() {
    const [s, entries] = await Promise.all([getSettings(), allEntries()]);
    const today = todayKey();
    const todays = entries.filter(e => e.date === today);
    const older = entries.filter(e => e.date !== today);
    const guessLocked = s.guessLock === today;

    const quietToggle = h('button.btn', {
      'aria-pressed': s.quietMark !== false ? 'true' : 'false',
      onclick: async () => {
        const on = !(s.quietMark !== false);
        Object.assign(s, await saveSettings({ quietMark: on }));
        quietToggle.textContent = `조용한 확인 표시: ${on ? '켜짐' : '꺼짐'}`;
        quietToggle.setAttribute('aria-pressed', String(on));
      },
    }, `조용한 확인 표시: ${s.quietMark !== false ? '켜짐' : '꺼짐'}`);

    const moodToggle = h('button.btn', {
      onclick: async () => {
        const off = !s.moodOff;
        Object.assign(s, await saveSettings({ moodOff: off }));
        if (off) await keepLatestMood();
        moodToggle.textContent = `기분 기록: ${off ? '꺼짐' : '켜짐'}`;
      },
    }, `기분 기록: ${s.moodOff ? '꺼짐' : '켜짐'}`);

    return h('section.teacher-screen',
      h('div.screen-head',
        h('h1.subtitle', { style: { flex: 1, textAlign: 'left' } }, `교사 모드 · ${s.studentNo}번 태블릿`),
        h('button.btn.btn-primary', { onclick: () => nav.home() }, '잠그고 나가기'),
      ),
      h('div.screen-body.scroll-body',
        // 전날 일기가 남아 있으면 먼저 저장과 정리를 안내 (T-11)
        older.length > 0 && h('div.card.notice',
          h('p', `📦 마무리하지 않은 지난 일기가 ${older.length}편 있어요. 파일로 보내고 정리해 주세요.`),
          h('button.btn.btn-primary', { onclick: () => nav.go('wrapup', { date: older[0].date }) }, '마무리하기'),
        ),
        guessLocked && h('div.card.notice',
          h('p', '🔐 학생이 동물 맞히기를 3번 틀려서 오늘 일기가 잠겨 있어요.'),
          h('button.btn.btn-primary', { onclick: async () => { await saveSettings({ guessLock: null }); nav.replace('teacher'); } }, '잠금 풀기'),
        ),
        h('h2.section-title', `오늘 (${prettyDate(today)})`),
        todays.length ? todays.map(entryWithReaction) : h('p.hint', '오늘은 아직 제출한 일기가 없어요.'),
        older.length > 0 && h('h2.section-title', '마무리하지 않은 지난 일기'),
        older.map(entryWithReaction),
        h('h2.section-title', '설정'),
        h('div.card.settings-card',
          h('button.btn', { onclick: () => nav.go('setup', { changeNumber: true }) }, '학생 번호 바꾸기'),
          quietToggle,
          moodToggle,
          twoTapButton('기분 기록 모두 지우기', '한 번 더 누르면 모두 지워져요', async () => { await clearMoods(); nav.replace('teacher'); }),
          h('p.hint', '조용한 확인 표시: 어려운 감정이나 "선생님께 이야기하고 싶어요"를 고른 학생의 처음 화면 구석에 작은 나뭇잎이 떠요. 선생님이 반응하면 사라져요.'),
          h('p.hint', '기분 기록: 학생의 기분 달력과 목표 돌아보기에 쓰는 기록이에요 (동물, 기분, 내일 목표만. 글과 그림은 없어요). 선생님 화면에서는 내용을 보여 주지 않아요. 끄면 달력이 사라지고, 목표 돌아보기를 위한 가장 최근 기록 1개만 남겨요.'),
        ),
      ),
    );
  },
};

// ----- 크게 보기 (T-08): 전자칠판 미러링용. 교사 메뉴·감정·내일 목표 없이 일기만 -----
export const bigview = {
  layout: { book: 'page' },                      // 일기 길이에 맞춰 일기장 크기가 바뀌어요
  async render({ date }) {
    const e = (await allEntries()).find(x => x.date === date);
    if (!e) { setTimeout(() => nav.back()); return h('section'); }
    return h('section.bigview',
      h('div.screen-head',
        h('div', { style: { flex: 1 } }),
        h('button.btn', { onclick: () => nav.back(), 'aria-label': '크게 보기 닫기' }, '✕ 닫기'),
      ),
      h('div.screen-body', entryView(e, { mode: 'big' })),
    );
  },
};

// ----- 오늘 마무리 (T-10, T-11) -----
// ① 파일 만들기 → ② 선생님 PC로 보내기(퀵 쉐어) 또는 태블릿에 저장 → ③ "보냈어요" 확인 → 앱에서 일기 삭제
// 기분 기록(동물, 감정, 내일 목표)은 남겨서 달력과 목표 돌아보기에 씁니다.
export const wrapup = {
  layout: { book: 'page', fill: true, scroll: true },
  async render({ date }) {
    const e = (await allEntries()).find(x => x.date === date);
    if (!e) { setTimeout(() => nav.back()); return h('section'); }
    const file = await buildFile(e);
    const shareOk = canShareFile(file);
    const kb = Math.max(1, Math.round(file.size / 1024));

    const status = h('p.hint.wrap-status', { role: 'status' });
    const confirmBox = h('div.card.wrap-confirm.hidden');
    let how = null;

    function askConfirm(kind) {
      how = kind;
      confirmBox.replaceChildren(
        h('p.wrap-q', kind === 'share'
          ? '선생님 PC에 파일이 도착했나요? 도착한 것을 확인한 뒤 눌러 주세요.'
          : '태블릿 다운로드 폴더에 저장했어요. USB 케이블로 PC에 옮긴 뒤, 태블릿 다운로드 폴더의 파일은 지워 주세요.'),
        twoTapButton(kind === 'share' ? '✓ 보냈어요, 앱에서 지우기' : '✓ 저장했어요, 앱에서 지우기', '한 번 더 누르면 지워져요', finish, '.btn-primary'),
        h('p.hint', '아직이면 위 버튼으로 다시 보내면 돼요. 지우기 전까지 일기는 앱에 그대로 있어요.'),
      );
      confirmBox.classList.remove('hidden');
    }

    async function finish() {
      await saveMood(e);                                  // 기분 기록은 남깁니다
      await deleteEntry(e.date, { keepMood: true });
      const d = await get('drafts', 'current');           // 그날 고치던 임시본도 정리
      if (d?.date === e.date) await discardDraft();
      el.querySelector(".book-inner").replaceChildren(   // 일기장 안쪽만 바꿔요
        h('div.screen-body',
          h('p.title', '🌙'),
          h('h1.subtitle', `${prettyDate(e.date)} 일기를 정리했어요.`),
          h('p.hint', how === 'share' ? '파일은 선생님 PC에 있어요.' : '파일은 태블릿 다운로드 폴더에 있어요. PC로 옮긴 뒤 지워 주세요.'),
          h('button.btn.btn-primary.btn-big', { onclick: () => nav.replace('teacher') }, '교사 모드로'),
        ),
      );
    }

    const el = h('section.teacher-screen',
      h('div.screen-head',
        h('button.btn', { onclick: () => nav.back() }, '◀ 교사 모드'),
        h('h1.subtitle', { style: { flex: 1, textAlign: 'left' } }, `🌙 오늘 마무리 · ${prettyDate(e.date)}`),
      ),
      h('div.screen-body.scroll-body',
        h('div.card.wrap-card',
          h('p.wrap-file', `📄 ${file.name}`, h('span.hint', ` (${kb}KB)`)),
          h('p.hint', '동물, 고른 이유, 기분, 문장, 글, 그림, 내일 목표, 목표 돌아보기, 선생님 반응이 들어가요. 기분 달력은 들어가지 않아요.'),
          h('div.btn-row',
            h('button.btn.btn-primary.btn-big', {
              disabled: !shareOk,
              onclick: async () => {
                status.textContent = '';
                try {
                  if (await shareFile(file)) askConfirm('share');
                  else status.textContent = '보내기를 취소했어요.';
                } catch (err) { status.textContent = `보내지 못했어요: ${err.message}`; }
              },
            }, '📤 선생님 PC로 보내기'),
            h('button.btn.btn-big', { onclick: () => { downloadFile(file); askConfirm('download'); } }, '💾 태블릿에 저장'),
          ),
          !shareOk && h('p.hint', '이 기기에서는 공유 창을 열 수 없어요. [태블릿에 저장] 후 USB 케이블로 옮겨 주세요.'),
          status,
        ),
        confirmBox,
        h('h2.section-title', '파일에 들어가는 일기'),
        entryView(e, { mode: 'teacher' }),
      ),
    );
    return el;
  },
};
