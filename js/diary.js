// ===== 오늘 일기 (쓰는 중인 임시본 + 제출한 일기) =====
// 쓰는 중에는 단계가 바뀔 때마다 'drafts'에 임시 저장해서, 화면이 닫혀도 이어 쓸 수 있습니다 (D-06).
// 제출하면 'entries'에 날짜를 열쇠로 저장합니다. 개인 태블릿이라 하루에 한 편입니다 (D-01).

import { get, put, del, entriesOf } from './core/store.js';
import { todayKey } from './core/date.js';
import { allSentences } from './data/prompts.js';
import { saveMood, deleteMood, moodOf } from './moods.js';

// 쓰는 순서 (D-02). 진행 점은 feeling ~ tomorrow 다섯 단계에 보입니다.
export const STEPS = ['animal', 'reason', 'feeling', 'blanks', 'write', 'draw', 'tomorrow'];
export const DOT_STEPS = ['feeling', 'blanks', 'write', 'draw', 'tomorrow'];

let draft = null;

export const current = () => draft;

export async function loadDraft() {
  const d = await get('drafts', 'current');
  if (d && d.date === todayKey()) { draft = d; return d; }
  if (d) await del('drafts', 'current');           // 지난 날의 임시본은 버립니다
  draft = null;
  return null;
}

export async function startDraft(studentNo) {
  draft = {
    date: todayKey(), no: studentNo,
    animal: null, reason: null, emotion: null,
    review: null,                                    // 목표 돌아보기 결과 (N-05)
    blanks: {}, text: '', drawing: null, tomorrow: null,
    step: 'animal', startedAt: Date.now(),
  };
  await put('drafts', 'current', draft);
  return draft;
}

// 이미 제출한 오늘 일기를 고치기 (교사 확인 전, D-07)
export async function editToday() {
  const e = await todayEntry();
  if (!e) return null;
  draft = { ...e, step: 'animal', editing: true };
  await put('drafts', 'current', draft);
  return draft;
}

export async function update(patch) {
  if (!draft) throw new Error('쓰는 중인 일기가 없어요');
  Object.assign(draft, patch, { updatedAt: Date.now() });
  await put('drafts', 'current', draft);
  return draft;
}

export async function submit() {
  const { step, editing, ...rest } = draft;
  const prev = await todayEntry();
  const entry = {
    ...rest,
    sentences: allSentences(rest.blanks),
    submittedAt: prev?.submittedAt ?? Date.now(),
    editedAt: editing ? Date.now() : null,
    // 교사 반응은 남기고, 교사가 풀어 준 고치기는 한 번 고치면 다시 잠급니다
    teacher: prev?.teacher ? { ...prev.teacher, unlocked: false } : null,
  };
  await put('entries', entry.date, entry);
  await saveMood(entry);                            // 기분 달력용 기록 (글·그림 없이)
  await del('drafts', 'current');
  draft = null;
  return entry;
}

export async function discardDraft() { await del('drafts', 'current'); draft = null; }

export const todayEntry = () => get('entries', todayKey());
export const allEntries = async () => (await entriesOf('entries')).map(([, v]) => v).reverse();

// ===================== 교사 반응 (2단계) =====================
// entry.teacher = { comment, stamp, checkedAt, unlocked }
//   checkedAt 이 있으면 "교사가 확인함" → 학생은 고칠 수 없음 (D-07)
//   unlocked 가 true 면 교사가 다시 고칠 수 있게 풀어 준 것

export const isChecked = e => !!e?.teacher?.checkedAt;
export const canStudentEdit = e => !!e && (!isChecked(e) || !!e.teacher.unlocked);

export async function saveTeacher(date, patch) {
  const e = await get('entries', date);
  if (!e) return null;
  e.teacher = { comment: '', stamp: null, unlocked: false, ...(e.teacher || {}), ...patch, checkedAt: Date.now() };
  await put('entries', date, e);
  return e;
}

// keepMood: 오늘 마무리(파일로 보관)는 기분 기록을 남기고,
//           교사가 [일기 지우기]로 지우면 기분 기록도 지워서 학생이 다시 쓸 수 있게 합니다.
export async function deleteEntry(date, { keepMood = false } = {}) {
  await del('entries', date);
  if (!keepMood) await deleteMood(date);
}

// 오늘 일기를 다 썼는지: 일기가 있거나, 마무리로 일기는 지웠지만 오늘 기분 기록이 있으면
export async function todayStatus() {
  const [entry, mood] = await Promise.all([todayEntry(), moodOf(todayKey())]);
  return { entry, mood, sent: !entry && !!mood };
}
