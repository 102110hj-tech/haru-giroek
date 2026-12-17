// ===== 저장 모듈 (태블릿 안의 IndexedDB) =====
// 모든 저장은 이 파일만 거칩니다. 나중에 저장 방식을 바꿀 때 이 파일만 고치면 됩니다 (PRD 12.1).
// 외부로 아무것도 보내지 않습니다.
//
// 저장 칸(store)
//   settings : 설정 한 묶음        (key: 'main')  → 학생 번호, 교사 비밀번호 해시, 문구 등
//   entries  : 오늘 일기            (key: 'YYYY-MM-DD') → 마무리하면 지웁니다
//   moods    : 기분 기록 (달력용)   (key: 'YYYY-MM-DD') → 두 달 보관, 가장 최근 1개는 남김
//   drafts   : 쓰던 중인 일기 임시본 (key: 'current')

import { keepFromKey } from './date.js';

const DB_NAME = 'haru-giroek';
const DB_VERSION = 1;
const STORES = ['settings', 'entries', 'moods', 'drafts'];

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function tx(storeName, mode, work) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, mode);
    const store = t.objectStore(storeName);
    let result;
    Promise.resolve(work(store)).then(r => { result = r; });
    t.oncomplete = () => resolve(result instanceof IDBRequest ? result.result : result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export const get = (store, key) => tx(store, 'readonly', s => s.get(key));
export const put = (store, key, value) => tx(store, 'readwrite', s => { s.put(value, key); });
export const del = (store, key) => tx(store, 'readwrite', s => { s.delete(key); });
export const clear = store => tx(store, 'readwrite', s => { s.clear(); });

// 칸 안의 모든 [key, value] 를 key 순서대로
export async function entriesOf(store) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const out = [];
    const req = db.transaction(store).objectStore(store).openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (cur) { out.push([cur.key, cur.value]); cur.continue(); } else resolve(out);
    };
    req.onerror = () => reject(req.error);
  });
}

// ----- 설정 -----
export const getSettings = async () => (await get('settings', 'main')) || null;
export async function saveSettings(patch) {
  const cur = (await getSettings()) || {};
  const next = { ...cur, ...patch };
  await put('settings', 'main', next);
  return next;
}

// ----- 기분 기록 정리: 지난달 1일보다 오래된 것은 지우되, 가장 최근 1개는 남긴다 (C-04) -----
export async function pruneMoods(today) {
  const all = await entriesOf('moods');
  if (all.length <= 1) return 0;
  const keepFrom = keepFromKey(today);
  const latestKey = all[all.length - 1][0];
  let removed = 0;
  for (const [key] of all) {
    if (key < keepFrom && key !== latestKey) { await del('moods', key); removed++; }
  }
  return removed;
}

// ----- 크롬에 "이 앱의 저장 공간을 지우지 말아 주세요" 요청 (PRD 12장) -----
export async function askPersist() {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
