import type { TranscriptSegment } from '../../src/modules/hook-detection';

export const podcastTranscript: TranscriptSegment[] = [
  { id: 'p1', start: 0, end: 6, speaker: 'Host', text: 'Welcome back to the show. Today we have a special guest.' },
  { id: 'p2', start: 6, end: 14, speaker: 'Host', text: 'Before we start, can you tell listeners who you are and what you do?' },
  { id: 'p3', start: 14, end: 22, speaker: 'Guest', text: 'Sure, thanks for having me. I run a small fintech startup.' },
  { id: 'p4', start: 22, end: 34, speaker: 'Guest', text: "Here's the truth nobody tells you about raising your first million dollars: it nearly destroyed me." },
  { id: 'p5', start: 34, end: 46, speaker: 'Guest', text: 'I lost two co-founders in six months and I was terrified we would miss payroll the next week.' },
  { id: 'p6', start: 46, end: 58, speaker: 'Guest', text: 'Most people think fundraising is about the pitch. The real reason deals close has nothing to do with the deck.' },
  { id: 'p7', start: 58, end: 70, speaker: 'Host', text: 'So what actually makes investors say yes in that first meeting?' },
  { id: 'p8', start: 70, end: 84, speaker: 'Guest', text: 'The trick is showing urgency without desperation. When I finally figured that out, we closed our round in 11 days.' },
  { id: 'p9', start: 84, end: 94, speaker: 'Guest', text: 'You won’t believe what one investor did the night before the wire — I will never forget it.' },
  { id: 'p10', start: 94, end: 106, speaker: 'Host', text: 'That sounds intense. Let’s take a short break and come back to that story.' },
];
