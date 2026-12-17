// ===== 오늘 마무리 파일 만들기 (T-10) =====
// 일기 한 편을 그림까지 들어 있는 HTML 파일 1개로 만듭니다.
//   - 어느 기기에서나 브라우저로 열려 읽을 수 있고, 인쇄 메뉴로 PDF로 바꿀 수 있어요.
//   - 파일 안의 <script id="haru-data">에 정리된 데이터를 넣어, 교사 PC 모아 보기가 읽습니다.
//   - 기분 달력은 넣지 않습니다 (C-05).
import { animalById, animalImg } from './data/animals.js';
import { emotionById } from './data/emotions.js';
import { TALK_CARD, stampById, reviewById } from './data/prompts.js';
import { prettyDate } from './core/date.js';
import { needsCare } from './ui.js';

export const FILE_VERSION = 1;

export const fileName = e => `마음기록장_${e.date}_${String(e.no).padStart(2, '0')}번.html`;

const blobToDataUrl = blob => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});
const urlToDataUrl = async url => blobToDataUrl(await (await fetch(url)).blob());

// CSS 변수(var(--emo-joy))를 실제 색 글자(#fff0b8)로
function realColor(c) {
  const m = /^var\((--[\w-]+)\)$/.exec(c || '');
  return m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() : c;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const hhmm = t => (t ? new Date(t).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '');

// 모아 보기가 읽는 데이터
export async function buildData(e) {
  const a = animalById(e.animal);
  const emo = emotionById(e.emotion);
  const stamp = stampById(e.teacher?.stamp);
  const review = e.review && reviewById(e.review.result);
  return {
    app: 'haru-giroek', version: FILE_VERSION,
    date: e.date, no: e.no,
    animal: { id: a.id, name: a.name, img: await urlToDataUrl(animalImg(a.id, true)) },
    reason: e.reason?.text || '',
    emotion: emo ? { id: emo.id, name: emo.name, face: emo.face, color: realColor(emo.color), care: emo.group === 'care' } : null,
    care: needsCare(e),
    sentences: e.sentences || [],
    text: e.text || '',
    drawing: e.drawing ? await blobToDataUrl(e.drawing) : null,
    tomorrow: e.tomorrow ? { text: e.tomorrow.text, talk: e.tomorrow.text === TALK_CARD } : null,
    review: e.review ? { goal: e.review.goal, when: e.review.when, result: e.review.result, label: review?.label || '' } : null,
    teacher: e.teacher?.checkedAt ? {
      comment: e.teacher.comment || '',
      stamp: stamp ? { text: stamp.text, color: stamp.color } : null,
      checkedAt: e.teacher.checkedAt,
    } : null,
    submittedAt: e.submittedAt, editedAt: e.editedAt || null,
  };
}

// 파일 한 개 (사람이 읽는 화면 + 데이터)
export async function buildFile(e) {
  const d = await buildData(e);
  const bigAnimal = await urlToDataUrl(animalImg(d.animal.id));
  const json = JSON.stringify(d).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>마음 기록장 ${esc(d.date)} ${esc(d.no)}번</title>
<style>
body{margin:0;background:#fff8ee;color:#4a3b30;font-family:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;line-height:1.6}
main{max-width:760px;margin:24px auto;padding:28px;background:#fffdf9;border:3px solid ${d.care ? '#e9a23b' : '#f0dcc6'};border-radius:24px}
header{display:flex;gap:18px;align-items:center}
header img{width:120px;height:120px;object-fit:contain}
.meta{color:#7d6a5a;font-size:15px;margin:0}
.emo{display:inline-block;padding:4px 14px;border-radius:999px;font-weight:700;margin:6px 0}
.sent p{font-size:22px;font-weight:700;margin:6px 0}
.text{background:#fff3e6;border-radius:14px;padding:12px 16px;font-size:18px;white-space:pre-wrap}
.draw{display:block;max-width:100%;border:2px solid #f0dcc6;border-radius:14px;margin:14px auto;background:#fff}
.goal{background:#e6f4ea;border-radius:14px;padding:10px 16px;font-weight:700}
.talk{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;background:#fdf0d9;border:2px solid #e9a23b;font-size:14px}
.teacher{margin-top:14px;background:#e8f1fb;border-radius:14px;padding:10px 16px}
.stamp{float:right;width:84px;height:84px;border-radius:50%;border:4px double;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:900;transform:rotate(-12deg);word-break:keep-all;padding:4px;box-sizing:border-box}
.foot{color:#7d6a5a;font-size:13px;margin-top:16px}
@media print{body{background:#fff}main{margin:0;border-width:1px}}
</style></head><body><main>
<header><img src="${bigAnimal}" alt="${esc(d.animal.name)}">
<div>
<p class="meta">${esc(prettyDate(d.date))} · ${esc(d.no)}번 · 오늘의 동물 ${esc(d.animal.name)}</p>
${d.emotion ? `<span class="emo" style="background:${esc(d.emotion.color)}">${esc(d.emotion.face)} ${esc(d.emotion.name)}</span>` : ''}
${d.reason ? `<p class="meta">왜 ${esc(d.animal.name)}? “${esc(d.reason)}”</p>` : ''}
</div></header>
${d.review ? `<p class="meta">🔁 지난 목표 돌아보기: “${esc(d.review.goal)}” → ${esc(d.review.label)}</p>` : ''}
<div class="sent">${d.sentences.map(s => `<p>${esc(s)}</p>`).join('')}</div>
${d.text ? `<p class="text">${esc(d.text)}</p>` : ''}
${d.drawing ? `<img class="draw" src="${d.drawing}" alt="그림">` : ''}
${d.tomorrow ? `<p class="goal">🌱 내일 목표: ${esc(d.tomorrow.text)}${d.tomorrow.talk ? '<span class="talk">선생님께 이야기하고 싶어요</span>' : ''}</p>` : ''}
${d.teacher ? `<div class="teacher">${d.teacher.stamp ? `<span class="stamp" style="color:${esc(d.teacher.stamp.color)};border-color:${esc(d.teacher.stamp.color)}">${esc(d.teacher.stamp.text)}</span>` : ''}<b>🧑‍🏫 선생님 한마디</b><p>${esc(d.teacher.comment) || '(확인했어요)'}</p></div>` : ''}
<p class="foot">제출 ${esc(hhmm(d.submittedAt))}${d.editedAt ? ` · 고침 ${esc(hhmm(d.editedAt))}` : ''}${d.teacher ? ` · 선생님 확인 ${esc(hhmm(d.teacher.checkedAt))}` : ' · 선생님 확인 전'}</p>
</main>
<script type="application/json" id="haru-data">${json}</script>
</body></html>`;
  return new File([html], fileName(e), { type: 'text/html' });
}

// 공유 창(퀵 쉐어)을 열 수 있는 기기인지
export function canShareFile(file) {
  try { return !!navigator.share && !!navigator.canShare && navigator.canShare({ files: [file] }); }
  catch { return false; }
}

// ① 선생님 PC로 보내기: 안드로이드 공유 창 → 퀵 쉐어. 취소하면 false
export async function shareFile(file) {
  try { await navigator.share({ files: [file], title: file.name }); return true; }
  catch (err) { if (err?.name === 'AbortError') return false; throw err; }
}

// ② 태블릿에 저장: 다운로드 폴더로
export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
