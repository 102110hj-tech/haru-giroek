// ===== 기분 기록 (기분 달력, 목표 돌아보기용) =====
// 일기를 낼 때 그날의 동물, 감정, 내일 목표, 목표 돌아보기 결과만 'moods'에 남깁니다.
// 일기 글과 그림은 넣지 않습니다. 오늘 마무리로 일기를 지워도 이 기록은 남습니다.
// 이번 달 + 지난달만 두고 그보다 오래된 것은 지웁니다. 가장 최근 1개는 목표 돌아보기를 위해 남깁니다 (C-04).
import { get, put, del, clear, entriesOf, getSettings, pruneMoods } from './core/store.js';
import { todayKey } from './core/date.js';

export async function saveMood(entry) {
  const mood = {
    date: entry.date, animal: entry.animal, emotion: entry.emotion,
    goal: entry.tomorrow?.text || null,
    review: entry.review || null,                   // 이날 시작할 때 한 목표 돌아보기
  };
  await put('moods', entry.date, mood);
  const s = await getSettings();
  if (s?.moodOff) await keepLatestMood();           // 기분 기록을 끈 태블릿: 돌아보기용 1개만
  else await pruneMoods(todayKey());
  return mood;
}

export const moodOf = date => get('moods', date);
export const allMoods = async () => (await entriesOf('moods')).map(([, v]) => v);

// 오늘보다 앞선 가장 최근 기록 (목표 돌아보기에 씀)
export async function lastMoodBefore(today = todayKey()) {
  const all = await allMoods();
  for (let i = all.length - 1; i >= 0; i--) if (all[i].date < today) return all[i];
  return null;
}

export async function deleteMood(date) { await del('moods', date); }
export async function clearMoods() { await clear('moods'); }

export async function keepLatestMood() {
  const all = await entriesOf('moods');
  for (const [key] of all.slice(0, -1)) await del('moods', key);
}
