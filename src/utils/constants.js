export const CATEGORIES = [
  'Technology & Programming',
  'Health & Fitness',
  'Arts & Entertainment',
  'Business & Finance',
  'Science & Education',
  'Lifestyle & Hobbies',
];

export const CATEGORY_ICONS = {
  'Technology & Programming': '💻',
  'Health & Fitness': '💪',
  'Arts & Entertainment': '🎨',
  'Business & Finance': '📈',
  'Science & Education': '🔬',
  'Lifestyle & Hobbies': '🌿',
};

/**
 * Starter communities shown alongside the ones users create in Firestore.
 * They use fixed ids, so posts and memberships attach to them like any other community.
 */
export const DEFAULT_COMMUNITIES = [
  {
    id: 'react-developers',
    name: 'React Developers',
    description: 'Share knowledge, ask questions and show off what you are building with React, Next.js and the modern frontend stack.',
    category: 'Technology & Programming',
    tags: ['react', 'javascript', 'nextjs', 'frontend'],
    memberCount: 0,
    isFeatured: true,
  },
  {
    id: 'ai-builders',
    name: 'AI Builders',
    description: 'LLMs, AI agents, RAG and automation. Swap prompts, architectures and lessons from shipping AI products.',
    category: 'Technology & Programming',
    tags: ['ai', 'llm', 'agents', 'rag'],
    memberCount: 0,
    isFeatured: true,
  },
  {
    id: 'dsa-leetcode',
    name: 'DSA & LeetCode',
    description: 'Daily problems, contest discussions and interview prep. Explain your approach and learn from others.',
    category: 'Science & Education',
    tags: ['dsa', 'leetcode', 'interviews'],
    memberCount: 0,
    isFeatured: true,
  },
  {
    id: 'fitness-wellness',
    name: 'Fitness & Wellness',
    description: 'A supportive space for workouts, nutrition, sleep and mental health. Share your journey and stay accountable.',
    category: 'Health & Fitness',
    tags: ['fitness', 'health', 'wellness'],
    memberCount: 0,
    isFeatured: true,
  },
  {
    id: 'digital-artists',
    name: 'Digital Artists',
    description: 'Showcase illustrations, 3D and UI work, get constructive feedback and connect with artists worldwide.',
    category: 'Arts & Entertainment',
    tags: ['art', 'design', 'illustration'],
    memberCount: 0,
    isFeatured: true,
  },
  {
    id: 'personal-finance',
    name: 'Personal Finance',
    description: 'Budgeting, investing basics and money habits. Practical, beginner-friendly discussions.',
    category: 'Business & Finance',
    tags: ['finance', 'investing', 'budgeting'],
    memberCount: 0,
    isFeatured: true,
  },
];

export const FEED_ALGORITHMS = {
  CHRONOLOGICAL: 'chronological',
  HOT: 'hot',
  BEST: 'best',
  CONTROVERSIAL: 'controversial',
};

export const REACTIONS = {
  LIKE: '👍',
  LOVE: '❤️',
  LAUGH: '😂',
  WOW: '😮',
  SAD: '😢',
  FIRE: '🔥',
};

export const POST_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  POLL: 'poll',
  LINK: 'link',
};
