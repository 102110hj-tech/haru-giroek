// ===== 감정 7가지 (PRD 10장) =====
// group: 'good'(긍정) / 'calm'(중립) / 'care'(주의 - 교사 화면 강조)
// reply: 감정을 골랐을 때 동물 친구의 반응 (H-03)

export const EMOTIONS = [
  { id: 'joy',     name: '기쁨', face: '😄', color: 'var(--emo-joy)',     group: 'good', reply: '와, 기뻤구나! 나도 기뻐!' },
  { id: 'happy',   name: '행복', face: '🥰', color: 'var(--emo-happy)',   group: 'good', reply: '행복한 하루였구나. 듣기만 해도 좋다!' },
  { id: 'excited', name: '신남', face: '🤩', color: 'var(--emo-excited)', group: 'good', reply: '와, 신나겠다! 무슨 일이 있었어?' },
  { id: 'calm',    name: '보통', face: '🙂', color: 'var(--emo-calm)',    group: 'calm', reply: '그런 날도 있지. 오늘 이야기 들려줄래?' },
  { id: 'sad',     name: '슬픔', face: '😢', color: 'var(--emo-sad)',     group: 'care', reply: '그랬구나, 괜찮아. 이야기해 줄래?' },
  { id: 'angry',   name: '화남', face: '😠', color: 'var(--emo-angry)',   group: 'care', reply: '화가 났구나. 무슨 일이 있었는지 말해 줄래?' },
  { id: 'worry',   name: '걱정', face: '😟', color: 'var(--emo-worry)',   group: 'care', reply: '걱정이 있었구나. 내가 들어 줄게.' },
];

export const emotionById = id => EMOTIONS.find(e => e.id === id);
export const isCareEmotion = id => emotionById(id)?.group === 'care';
