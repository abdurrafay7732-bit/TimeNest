export const CATS = {
  letter: { label: 'Letter to the future', icon: 'envelope', hue: '#b9a8f0' },
  dream: { label: 'Dream', icon: 'star', hue: '#9f8cf0' },
  goal: { label: 'Goal', icon: 'target', hue: '#c9a24d' },
  prediction: { label: 'Prediction', icon: 'eye', hue: '#8fb8f0' },
  memory: { label: 'Memory', icon: 'photo', hue: '#e6a8c8' },
  graduation: { label: 'Graduation Day', icon: 'cap', hue: '#c9a24d' },
  birthday_18: { label: '18th Birthday', icon: 'cake', hue: '#e6a8c8' },
  birthday_21: { label: '21st Birthday', icon: 'cake', hue: '#b9a8f0' },
  anniversary: { label: 'Wedding Anniversary', icon: 'ring', hue: '#e8c872' },
  career: { label: 'Career Achievement', icon: 'briefcase', hue: '#8fd0c8' },
  future_goal: { label: 'Future Goal', icon: 'target', hue: '#9f8cf0' },
  other: { label: 'Special Occasion', icon: 'sparkle', hue: '#d5cdf5' },
};

export const TYPES = {
  personal: { label: 'For myself', hint: 'A letter, goal or memory for your future self.' },
  message: { label: 'For someone else', hint: 'A message delivered to a friend or family member by email.' },
  milestone: { label: 'Milestone', hint: 'Mark a special life event with a themed capsule.' },
};

export const TYPE_CATS = {
  personal: ['letter', 'dream', 'goal', 'prediction', 'memory'],
  message: ['letter', 'memory', 'other'],
  milestone: ['graduation', 'birthday_18', 'birthday_21', 'anniversary', 'career', 'future_goal', 'other'],
};

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '-';

export const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const fmtSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export const errMsg = (e) => {
  const d = e?.response?.data;
  if (d?.errors) return Object.values(d.errors).flat()[0];
  return d?.message || e?.message || 'Something went wrong.';
};
