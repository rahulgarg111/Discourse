/** Converts Firestore Timestamps, Dates, numbers and ISO strings to milliseconds. */
export const toMillis = (value) => {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? 0 : t;
};

export const formatDate = (timestamp) => {
  const ms = toMillis(timestamp);
  if (!ms) return 'just now';
  const diffInMinutes = Math.floor((Date.now() - ms) / 60000);
  if (diffInMinutes < 1) return 'just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatNumber = (num = 0) => {
  const n = Number(num) || 0;
  if (Math.abs(n) >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
};

export const truncateText = (text = '', maxLength = 160) =>
  text.length <= maxLength ? text : `${text.slice(0, maxLength).trimEnd()}…`;

export const stripHtml = (html = '') => {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
};

/**
 * Post score. Older posts store `votes` as a number; newer ones keep a per-user
 * `voters` map ({ uid: 1 | -1 }) so each user can only vote once.
 */
export const getScore = (post) => {
  const base = typeof post.votes === 'number' ? post.votes : 0;
  const voters = post.voters || {};
  return base + Object.values(voters).reduce((sum, v) => sum + (Number(v) || 0), 0);
};

export const getReactionTotal = (post) =>
  Object.values(post.reactions || {}).reduce((sum, users) => sum + (Array.isArray(users) ? users.length : 0), 0);

export const calculateEngagementScore = (post) =>
  getScore(post) + (post.commentCount || 0) * 2 + getReactionTotal(post);

export const sortPostsByAlgorithm = (posts, algorithm) => {
  const ageHours = (p) => Math.max((Date.now() - toMillis(p.createdAt)) / 3600000, 0.1);
  switch (algorithm) {
    case 'hot':
      return [...posts].sort((a, b) =>
        (calculateEngagementScore(b) + 1) / Math.pow(ageHours(b) + 2, 1.5) -
        (calculateEngagementScore(a) + 1) / Math.pow(ageHours(a) + 2, 1.5));
    case 'best':
      return [...posts].sort((a, b) => calculateEngagementScore(b) - calculateEngagementScore(a));
    case 'controversial': {
      const split = (p) => {
        const values = Object.values(p.voters || {});
        const up = values.filter((v) => v > 0).length;
        const down = values.filter((v) => v < 0).length;
        return Math.min(up, down) * 2 + (p.commentCount || 0);
      };
      return [...posts].sort((a, b) => split(b) - split(a));
    }
    case 'chronological':
    default:
      return [...posts].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  }
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'U';

/** Stable colour per string, used for avatars and community icons. */
export const colorFor = (text = '') => {
  const palette = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return palette[hash % palette.length];
};

export const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
