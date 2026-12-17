// ===== 교사 비밀번호 (T-01) =====
// 비밀번호 원문은 저장하지 않고, 크롬 내장 기능(PBKDF2)으로 만든 해시만 저장합니다.

const ITER = 150_000;
const enc = new TextEncoder();
const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function derive(password, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256);
}

export async function makeHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt, ITER);
  return { hash: toB64(bits), salt: toB64(salt), iter: ITER };
}

export async function checkPassword(password, saved) {
  if (!saved?.hash) return false;
  const bits = new Uint8Array(await derive(password, fromB64(saved.salt), saved.iter));
  const want = fromB64(saved.hash);
  if (bits.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ want[i];
  return diff === 0;
}
