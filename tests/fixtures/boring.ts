import type { TranscriptSegment } from '../../src/modules/hook-detection';

export const boringTranscript: TranscriptSegment[] = [
  { id: 'b1', start: 0, end: 10, text: 'So, uh, like I said, it kinda depends, I guess. Anyway.' },
  { id: 'b2', start: 10, end: 22, text: 'Yeah, it probably is fine. Maybe we should look into it later at some point.' },
  { id: 'b3', start: 22, end: 34, text: 'He told her that they had that thing going on, you know the one we talked about earlier.' },
  { id: 'b4', start: 34, end: 46, text: 'Right, so like, it sorta, kinda works that way, but also maybe not. Um.' },
  { id: 'b5', start: 46, end: 58, text: 'Going back to what I mentioned, I think, possibly, sort of, we could continue.' },
];
