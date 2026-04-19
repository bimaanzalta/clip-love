import type { TranscriptSegment } from '../../src/modules/hook-detection';

export const interviewTranscript: TranscriptSegment[] = [
  { id: 'i1', start: 0, end: 8, speaker: 'Interviewer', text: 'You have been coaching athletes for 20 years. What is the biggest myth in training?' },
  { id: 'i2', start: 8, end: 22, speaker: 'Guest', text: 'Unpopular opinion: most experts are wrong about recovery. They are telling you to rest when you should be moving.' },
  { id: 'i3', start: 22, end: 34, speaker: 'Guest', text: 'When I first started, I believed what everyone said. A few years ago I realized the entire industry is lying to beginners.' },
  { id: 'i4', start: 34, end: 46, speaker: 'Interviewer', text: 'That is a bold claim. What changed your mind?' },
  { id: 'i5', start: 46, end: 60, speaker: 'Guest', text: 'I tracked 200 clients over three years. The ones who followed conventional wisdom got injured 42% more often.' },
  { id: 'i6', start: 60, end: 74, speaker: 'Guest', text: 'Here is why: your body adapts to stress, not to comfort. That is the real reason pros recover faster.' },
  { id: 'i7', start: 74, end: 82, speaker: 'Interviewer', text: 'So what should someone do differently tomorrow morning?' },
  { id: 'i8', start: 82, end: 96, speaker: 'Guest', text: 'Walk for 20 minutes before coffee. It sounds boring, but it changed everything for the clients who stuck with it.' },
];
