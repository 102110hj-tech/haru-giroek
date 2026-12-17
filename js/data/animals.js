// ===== 동물 친구 20종 =====
// id: 그림 파일 이름 (assets/animals/<id>.webp, 작은 그림은 assets/animals/small/<id>.webp)
// name: 학생에게 보이는 이름
// like: "왜 이 동물을 골랐어?"의 동물별 이유 낱말 → "오늘 나도 ○○처럼 <like>"
// (그림의 표정은 참고일 뿐, 학생에게 감정을 정해 주지 않습니다.)

export const ANIMALS = [
  { id: 'cat',      name: '고양이',   like: '뾰로통했어' },
  { id: 'squirrel', name: '다람쥐',   like: '신났어' },
  { id: 'sloth',    name: '나무늘보', like: '느긋했어' },
  { id: 'tiger',    name: '호랑이',   like: '설렜어' },
  { id: 'puppy',    name: '강아지',   like: '신나게 뛰었어' },
  { id: 'rabbit',   name: '토끼',     like: '깜짝 놀랐어' },
  { id: 'bear',     name: '곰',       like: '졸렸어' },
  { id: 'redpanda', name: '레서판다', like: '반갑게 인사했어' },
  { id: 'fox',      name: '여우',     like: '으쓱했어' },
  { id: 'penguin',  name: '펭귄',     like: '뿌듯했어' },
  { id: 'koala',    name: '코알라',   like: '시무룩했어' },
  { id: 'otter',    name: '수달',     like: '많이 웃었어' },
  { id: 'lion',     name: '사자',     like: '힘이 넘쳤어' },
  { id: 'hedgehog', name: '고슴도치', like: '걱정됐어' },
  { id: 'pig',      name: '돼지',     like: '행복했어' },
  { id: 'deer',     name: '아기 사슴', like: '수줍었어' },
  { id: 'monkey',   name: '원숭이',   like: '궁금했어' },
  { id: 'panda',    name: '판다',     like: '평온했어' },
  { id: 'elephant', name: '코끼리',   like: '반가웠어' },
  { id: 'sheep',    name: '양',       like: '포근했어' },
];

export const animalById = id => ANIMALS.find(a => a.id === id);
export const animalImg = (id, small = false) => `assets/animals/${small ? 'small/' : ''}${id}.webp`;

// 받침이 있으면 '이', 없으면 '가' 같은 조사 고르기 (예: 곰이 / 고양이가)
export function josa(word, withBatchim, without) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return without;
  return code % 28 ? withBatchim : without;
}
