import type { Clip, HookSuggestion, Project } from '@/types';

export const mockProjects: Project[] = [
  {
    id: 'p_01',
    title: 'Founder on raising their first million',
    source: 'https://youtu.be/example01',
    createdAt: '2026-04-17T15:20:00Z',
    durationSeconds: 3420,
    status: 'ready',
    clipsCount: 6,
  },
  {
    id: 'p_02',
    title: 'Athlete debunks recovery myths',
    source: 'https://youtu.be/example02',
    createdAt: '2026-04-16T09:00:00Z',
    durationSeconds: 2780,
    status: 'ready',
    clipsCount: 4,
  },
  {
    id: 'p_03',
    title: 'When I lost everything — full interview',
    source: 'https://youtu.be/example03',
    createdAt: '2026-04-15T19:12:00Z',
    durationSeconds: 4120,
    status: 'processing',
    clipsCount: 0,
  },
  {
    id: 'p_04',
    title: 'Contrarian marketing principles',
    source: 'https://youtu.be/example04',
    createdAt: '2026-04-12T11:45:00Z',
    durationSeconds: 1980,
    status: 'ready',
    clipsCount: 3,
  },
];

export const mockHooks: HookSuggestion[] = [
  {
    id: 'h_01',
    start: 142,
    end: 178,
    score: 8.6,
    title: 'The truth about raising your first $1M',
    hookText:
      "Here's the truth nobody tells you about raising your first million dollars — it nearly destroyed me.",
    signals: {
      curiosity: 0.88,
      emotion: 0.62,
      controversy: 0.35,
      clarity: 0.9,
      standalone: 0.85,
      storytelling: 0.6,
    },
  },
  {
    id: 'h_02',
    start: 364,
    end: 402,
    score: 8.1,
    title: 'Urgency without desperation',
    hookText:
      'The trick is showing urgency without desperation. When I figured that out, we closed in 11 days.',
    signals: {
      curiosity: 0.72,
      emotion: 0.4,
      controversy: 0.25,
      clarity: 0.95,
      standalone: 0.9,
      storytelling: 0.7,
    },
  },
  {
    id: 'h_03',
    start: 612,
    end: 658,
    score: 7.4,
    title: 'Most experts are wrong about recovery',
    hookText:
      'Unpopular opinion: most experts are wrong about recovery. They are telling you to rest when you should be moving.',
    signals: {
      curiosity: 0.65,
      emotion: 0.35,
      controversy: 0.82,
      clarity: 0.8,
      standalone: 0.78,
      storytelling: 0.3,
    },
  },
  {
    id: 'h_04',
    start: 890,
    end: 928,
    score: 6.9,
    title: 'The night before the wire',
    hookText:
      "You won't believe what one investor did the night before the wire — I will never forget it.",
    signals: {
      curiosity: 0.85,
      emotion: 0.7,
      controversy: 0.2,
      clarity: 0.75,
      standalone: 0.6,
      storytelling: 0.68,
    },
  },
  {
    id: 'h_05',
    start: 1120,
    end: 1160,
    score: 6.3,
    title: 'Why I lost two co-founders',
    hookText:
      'I lost two co-founders in six months and I was terrified we would miss payroll the next week.',
    signals: {
      curiosity: 0.55,
      emotion: 0.78,
      controversy: 0.3,
      clarity: 0.82,
      standalone: 0.7,
      storytelling: 0.85,
    },
  },
];

export const mockClips: Clip[] = [
  {
    id: 'c_01',
    projectId: 'p_01',
    title: 'The truth about raising your first $1M',
    start: 142,
    end: 178,
    score: 8.6,
    createdAt: '2026-04-17T15:40:00Z',
  },
  {
    id: 'c_02',
    projectId: 'p_01',
    title: 'Urgency without desperation',
    start: 364,
    end: 402,
    score: 8.1,
    createdAt: '2026-04-17T15:41:00Z',
  },
  {
    id: 'c_03',
    projectId: 'p_02',
    title: 'Most experts are wrong about recovery',
    start: 612,
    end: 658,
    score: 7.4,
    createdAt: '2026-04-16T09:30:00Z',
  },
  {
    id: 'c_04',
    projectId: 'p_01',
    title: 'The night before the wire',
    start: 890,
    end: 928,
    score: 6.9,
    createdAt: '2026-04-17T15:42:00Z',
  },
  {
    id: 'c_05',
    projectId: 'p_04',
    title: 'Stop marketing like a follower',
    start: 220,
    end: 262,
    score: 7.8,
    createdAt: '2026-04-12T12:05:00Z',
  },
  {
    id: 'c_06',
    projectId: 'p_02',
    title: 'Walk 20 minutes before coffee',
    start: 1420,
    end: 1452,
    score: 6.5,
    createdAt: '2026-04-16T09:31:00Z',
  },
];

export const mockVideoDurationSeconds = 1820;
