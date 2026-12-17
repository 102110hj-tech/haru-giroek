// ===== 학생 화면의 문구와 선택지 =====
// 선생님이 문구를 바꾸고 싶으면 이 파일을 고치면 됩니다.
// (2단계 이후에는 교사 설정 화면에서 바꿀 수 있게 할 예정)

import { josa } from './animals.js';

// ----- 왜 이 동물을 골랐어? (A-05) -----
export const REASONS = [
  { id: 'face', text: () => '표정이 내 기분이랑 닮았어' },
  { id: 'like', text: a => `오늘 나도 ${a.name}처럼 ${a.like}` },
  { id: 'want', text: a => `${a.name}처럼 되고 싶어` },
  { id: 'love', text: a => `그냥 ${a.name}${josa(a.name, '이', '가')} 좋아` },
];
export const REASON_MAX = 30;

// ----- 빈칸 문장 (D-03) -----
// 문장은 글자와 빈칸({ slot })으로 이루어집니다. josa: [받침 있을 때, 없을 때]
export const SENTENCES = [
  ['오늘 나는 ', { slot: 'place' }, '에서 ', { slot: 'act', josa: ['을', '를'] }, ' 했어요.'],
  ['오늘 ', { slot: 'who' }, ' 시간을 보냈어요.'],
  ['그때 나는 ', { slot: 'feel' }, '.'],
];

export const SLOTS = {
  place: { ask: '어디에서?', options: [
    ['🏫', '교실'], ['⚽', '운동장'], ['🏠', '집'], ['📚', '도서관'],
    ['🛝', '놀이터'], ['🍚', '급식실'], ['🤸', '체육관'], ['🌳', '공원'],
  ] },
  act: { ask: '무엇을?', options: [
    ['✏️', '공부'], ['🎲', '놀이'], ['🏃', '운동'], ['🖍️', '그림 그리기'],
    ['📖', '책 읽기'], ['🧱', '블록 놀이'], ['🎵', '노래'], ['✂️', '만들기'],
  ] },
  who: { ask: '누구랑?', options: [
    ['🧒', '친구랑'], ['👨‍👩‍👧', '가족이랑'], ['🧑‍🏫', '선생님이랑'], ['👶', '동생이랑'],
    ['🧑', '언니·오빠·형·누나랑'], ['👫', '반 친구들이랑'], ['🙂', '혼자서'],
  ] },
  feel: { ask: '기분이 어땠어?', options: [
    ['😆', '즐거웠어요'], ['😎', '뿌듯했어요'], ['🤩', '신났어요'], ['😌', '편안했어요'],
    ['😕', '아쉬웠어요'], ['😢', '속상했어요'], ['😨', '무서웠어요'], ['😐', '심심했어요'],
  ] },
};

// 고른 낱말로 완성된 문장 만들기
export function sentenceText(parts, blanks) {
  return parts.map(p => {
    if (typeof p === 'string') return p;
    const word = blanks[p.slot];
    if (!word) return '___';
    return p.josa ? word + josa(word, p.josa[0], p.josa[1]) : word;
  }).join('');
}
export const allSentences = blanks => SENTENCES.map(s => sentenceText(s, blanks));

export const TEXT_MAX = 150;

// ----- 내일 이어가기 (N-02, PRD 6.6 표) -----
export const TALK_CARD = '선생님께 이야기하고 싶어요';
export const TOMORROW = {
  keep: {
    ask: '이 좋은 기분, 내일도 이어 가려면 어떻게 하면 좋을까?',
    cards: ['오늘처럼 친구랑 같이 놀기', '고마운 사람에게 고맙다고 말하기', '내일도 웃으며 인사하기', '좋아하는 일 또 하기'],
  },
  better: {
    ask: '내일을 조금 더 신나는 날로 만들려면 뭘 해 볼까?',
    cards: ['새로운 친구에게 말 걸기', '수업 시간에 손 들어 보기', '좋아하는 놀이 하기', '일찍 자고 일찍 일어나기'],
  },
  heal: {
    ask: '내일은 기분이 좀 나아지면 좋겠다. 어떻게 하면 좋을까?',
    cards: [TALK_CARD, '가족에게 마음 이야기하기', '좋아하는 것 하면서 쉬기', '친구에게 같이 놀자고 하기', '푹 자기'],
  },
  cool: {
    ask: '화가 났었구나. 내일 또 화가 나면 어떻게 해 볼까?',
    cards: [TALK_CARD, '숨 크게 세 번 쉬기', '잠깐 쉬었다가 말하기', '내 마음을 말로 이야기하기', '화해하기'],
  },
};
export function tomorrowKind(emotionId) {
  if (['joy', 'happy', 'excited'].includes(emotionId)) return 'keep';
  if (emotionId === 'calm') return 'better';
  if (emotionId === 'angry') return 'cool';
  return 'heal';                                   // sad, worry
}
export const GOAL_MAX = 30;

// ----- 동물 친구의 칭찬 (D-08) -----
export const PRAISE = [
  '오늘 일기 다 썼구나! 정말 멋져!',
  '와, 끝까지 다 썼네! 최고야!',
  '오늘 이야기 들려줘서 고마워!',
];
export const CHEER = '좋아, 내일 꼭 해 보자! 내가 응원할게!';

// ===================== 교사용 (2단계) =====================

// ----- 추천 응답 문구 (T-06, PRD 10장): 위로 / 공감 / 축하 각 3개 이상 -----
export const TEACHER_PHRASES = {
  comfort: {
    label: '💛 위로', for: ['sad', 'worry'],
    lines: ['마음이 힘들었구나, 선생님이 옆에 있어.', '이야기해 줘서 고마워. 언제든 선생님한테 와.', '속상한 마음도 괜찮아. 내일은 더 웃을 수 있을 거야.'],
  },
  empathy: {
    label: '🤝 공감', for: ['angry', 'calm'],
    lines: ['그런 일이 있었구나. 네 마음 이해해.', '마음을 솔직하게 써 줘서 고마워.', '오늘 하루도 수고 많았어!'],
  },
  celebrate: {
    label: '🎉 축하', for: ['joy', 'happy', 'excited'],
    lines: ['와, 정말 좋은 하루였구나!', '네가 행복하니 선생님도 행복해!', '멋진 하루였네! 내일도 기대돼!'],
  },
};
export const phraseTypeFor = emotionId =>
  Object.keys(TEACHER_PHRASES).find(k => TEACHER_PHRASES[k].for.includes(emotionId)) || 'empathy';

// 내일 목표 응원 (T-06)
export const goalCheer = goal => goal === TALK_CARD
  ? '선생님한테 이야기하고 싶다고 해 줘서 고마워. 이따가 꼭 이야기하자!'
  : `내일 "${goal}", 선생님도 응원할게!`;

// ----- 칭찬 도장 (T-07) -----
export const STAMPS = [
  { id: 'great',  text: '참 잘했어요', color: '#d0473a' },
  { id: 'cool',   text: '멋져요',     color: '#e07b1e' },
  { id: 'best',   text: '최고예요',   color: '#c23b7a' },
  { id: 'cheer',  text: '힘내요',     color: '#3a7fc2' },
  { id: 'thanks', text: '고마워요',   color: '#3a9a5b' },
  { id: 'love',   text: '사랑해요',   color: '#b4436e' },
];
export const stampById = id => STAMPS.find(s => s.id === id);

// ----- 동물 맞히기 (S-04) -----
export const GUESS_TRIES = 3;

// ===================== 3단계 =====================

// ----- 목표 돌아보기 (N-05, N-08) -----
// when: 'yesterday'(어제) / 'last'(이틀 이상 전: 주말, 방학)
export function reviewAsk(goal, when) {
  const head = when === 'yesterday' ? '어제' : '오랜만이야! 지난번에';
  if (goal === TALK_CARD) return `${head} 선생님께 이야기하고 싶다고 했지? 선생님이랑 이야기해 봤니?`;
  return `${head} "${goal}" 하기로 했지? 해 봤니?`;
}
export const REVIEW_ANSWERS = [
  { id: 'did',    label: '😄 해 봤어요',     reply: '와, 정말 해 봤구나! 멋지다!' },
  { id: 'little', label: '🙂 조금 해 봤어요', reply: '조금이라도 해 본 게 대단해!' },
  { id: 'not',    label: '😌 못 했어요',     reply: '괜찮아, 오늘 또 해 보면 돼!' },
];
export const reviewById = id => REVIEW_ANSWERS.find(r => r.id === id);
