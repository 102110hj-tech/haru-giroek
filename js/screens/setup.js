// ===== 처음 설정 (T-02): 교사 비밀번호 + 이 태블릿의 학생 번호 =====
// 실명은 받지 않습니다. 학생 번호는 교사 모드에서 나중에 바꿀 수 있습니다.
import { h, nav } from '../core/router.js';
import { saveSettings, getSettings } from '../core/store.js';
import { makeHash } from '../core/password.js';

export const STUDENT_COUNT = 20;

export const setup = {
  render(params = {}) {
    const changeOnly = params.changeNumber;          // 교사 모드에서 번호만 바꿀 때
    let chosen = null;

    const msg = h('p.hint.form-msg', { role: 'alert' });
    const pw1 = h('input.field', { type: 'password', autocomplete: 'new-password', placeholder: '비밀번호 (4글자 이상)', 'aria-label': '교사 비밀번호' });
    const pw2 = h('input.field', { type: 'password', autocomplete: 'new-password', placeholder: '한 번 더', 'aria-label': '교사 비밀번호 확인' });

    const numBtns = Array.from({ length: STUDENT_COUNT }, (_, i) => {
      const n = i + 1;
      return h('button.num-btn', {
        onclick: e => {
          chosen = n;
          numBtns.forEach(b => b.classList.remove('selected'));
          e.currentTarget.classList.add('selected');
        },
      }, String(n));
    });

    getSettings().then(s => {
      if (s?.studentNo) { chosen = s.studentNo; numBtns[s.studentNo - 1]?.classList.add('selected'); }
    });

    async function save() {
      msg.textContent = '';
      if (!changeOnly) {
        if (pw1.value.length < 4) { msg.textContent = '비밀번호는 4글자 이상으로 정해 주세요.'; return; }
        if (pw1.value !== pw2.value) { msg.textContent = '두 비밀번호가 달라요. 다시 확인해 주세요.'; return; }
      }
      if (!chosen) { msg.textContent = '이 태블릿을 쓸 학생 번호를 골라 주세요.'; return; }
      const patch = { studentNo: chosen };
      if (!changeOnly) Object.assign(patch, { password: await makeHash(pw1.value), setupAt: Date.now() });
      await saveSettings(patch);
      changeOnly ? nav.back() : nav.home();
    }

    return h('section.teacher-screen',
      h('div.screen-head',
        changeOnly ? h('button.btn', { onclick: () => nav.back() }, '◀ 이전') : null,
        h('h1.subtitle', { style: { flex: 1 } }, changeOnly ? '학생 번호 바꾸기' : '선생님 처음 설정'),
      ),
      h('div.screen-body.setup-body',
        !changeOnly && h('div.card.setup-card',
          h('h2.card-title', '① 교사 비밀번호'),
          h('p.hint', '교사 모드를 열 때 써요. 이 태블릿 안에 원문이 아닌 해시로만 저장돼요.'),
          pw1, pw2,
        ),
        h('div.card.setup-card',
          h('h2.card-title', changeOnly ? '이 태블릿의 학생 번호' : '② 이 태블릿의 학생 번호'),
          h('p.hint', '학생 이름은 저장하지 않아요. 번호만 정해요.'),
          h('div.num-grid', numBtns),
        ),
      ),
      // 저장 버튼은 일기장 아래에 늘 보이게 (내용이 길어도 가려지지 않게)
      h('div.screen-foot.setup-foot',
        msg,
        h('button.btn.btn-primary.btn-big', { onclick: () => save().catch(e => { msg.textContent = '저장하지 못했어요: ' + e.message; }) }, '저장하기'),
      ),
    );
  },
};
