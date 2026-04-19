export type NeonTone = 'purple' | 'cyan' | 'pink';

export interface HookSuggestion {
  id: string;
  start: number;
  end: number;
  score: number;
  title?: string;
  hookText: string;
  reason?: string;
  sourceSegmentIds?: string[];
  signals: {
    curiosity: number;
    emotion: number;
    controversy: number;
    clarity: number;
    standalone: number;
    storytelling: number;
  };
}

export interface Project {
  id: string;
  title: string;
  source: string;
  createdAt: string;
  durationSeconds: number;
  status: 'ready' | 'processing' | 'queued';
  clipsCount: number;
}

export interface Clip {
  id: string;
  projectId: string;
  title: string;
  start: number;
  end: number;
  score: number;
  createdAt: string;
}
