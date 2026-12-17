// ===== 날짜 처리 =====
// "그날"의 기준은 자정입니다 (PRD 4.2). 날짜는 태블릿의 현지 시간 기준 'YYYY-MM-DD' 글자로 다룹니다.

export function dayKey(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const todayKey = () => dayKey(new Date());

// 'YYYY-MM-DD' → 그날 0시의 Date
export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// 두 날짜 사이가 며칠인지 (a → b). 서머타임과 상관없이 날짜 수만 셉니다.
export function daysBetween(aKey, bKey) {
  const a = parseKey(aKey), b = parseKey(bKey);
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}

// 목표 돌아보기 문구 고르기 (N-08): 어제면 'yesterday', 이틀 이상이면 'last'
export function goalWhen(lastKey, today = todayKey()) {
  const n = daysBetween(lastKey, today);
  if (n <= 0) return null;
  return n === 1 ? 'yesterday' : 'last';
}

// 기분 달력 보관: 이번 달과 지난달의 첫날 (이 날 이전 기록은 지웁니다)
export function keepFromKey(today = todayKey()) {
  const t = parseKey(today);
  return dayKey(new Date(t.getFullYear(), t.getMonth() - 1, 1));
}

// 자정이 지나 날짜가 바뀌면 알려 줍니다. (화면을 켜 둔 채 날이 바뀌는 경우)
export function onDayChange(callback) {
  let current = todayKey();
  const check = () => {
    const now = todayKey();
    if (now !== current) { const prev = current; current = now; callback(now, prev); }
  };
  const timer = setInterval(check, 30_000);
  document.addEventListener('visibilitychange', check);
  return () => { clearInterval(timer); document.removeEventListener('visibilitychange', check); };
}

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
export function prettyDate(key) {
  const d = parseKey(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`;
}
