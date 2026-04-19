import type { TranscriptSegment } from '../../modules/hook-detection';

export interface DemoTranscript {
  title: string;
  durationSeconds: number;
  contentType: string;
  segments: TranscriptSegment[];
}

const founderTranscript: DemoTranscript = {
  title: 'Founder on raising their first million',
  durationSeconds: 3420,
  contentType: 'podcast',
  segments: [
    { id: 's01', start: 0, end: 7, speaker: 'Host', text: 'Welcome back to Founder Fuel. Today we have an incredible guest.' },
    { id: 's02', start: 7, end: 18, speaker: 'Host', text: 'He bootstrapped his company to $300K ARR before raising his first round. Please welcome Marcus.' },
    { id: 's03', start: 18, end: 30, speaker: 'Guest', text: 'Thanks for having me. It has been a wild ride, honestly. I still cannot believe we made it.' },
    { id: 's04', start: 30, end: 52, speaker: 'Guest', text: 'Here is the truth nobody tells you about raising your first million dollars — it nearly destroyed me. I lost 20 pounds, my co-founder quit, and I almost shut the company down the week before we closed.' },
    { id: 's05', start: 52, end: 74, speaker: 'Guest', text: 'Investors will smile in your face, say the deck is great, and ghost you the next morning. I counted 78 no-replies in my inbox. Seventy-eight.' },
    { id: 's06', start: 74, end: 96, speaker: 'Guest', text: 'The trick is showing urgency without desperation. When I finally figured that out, we closed the round in 11 days. Same investors who ghosted me were suddenly calling back.' },
    { id: 's07', start: 96, end: 118, speaker: 'Host', text: 'That is remarkable. What changed in your pitch?' },
    { id: 's08', start: 118, end: 142, speaker: 'Guest', text: 'I stopped begging for a meeting and started sharing results. Revenue numbers, growth rate, one killer customer quote. That is it. Three lines. Nothing else.' },
    { id: 's09', start: 142, end: 178, speaker: 'Guest', text: 'Unpopular opinion: most investors are not smarter than you. They are pattern-matching on confidence signals. Show them momentum and they will convince themselves. Your job is not to persuade — it is to create the right conditions for them to feel safe saying yes.' },
    { id: 's10', start: 178, end: 210, speaker: 'Guest', text: 'The night before the wire hit, one investor called me at 2 AM. He said his partner pulled out. I sat in my car for an hour just staring at my phone. I had already told my team we were funded.' },
    { id: 's11', start: 210, end: 240, speaker: 'Host', text: 'What did you do?' },
    { id: 's12', start: 240, end: 278, speaker: 'Guest', text: 'I called my lead investor, told them exactly what happened. No spin. And she said — this is the part that still gets me — she said "that is why we bet on you. You do not hide from hard things." She covered the gap overnight.' },
    { id: 's13', start: 278, end: 310, speaker: 'Guest', text: 'I lost two co-founders in six months during that period. I was terrified we would miss payroll the next week. I have never told anyone this publicly before.' },
    { id: 's14', start: 310, end: 345, speaker: 'Guest', text: 'Resilience is not about not breaking. It is about how fast you reassemble. I broke every single week that year. The company survived because I showed up the next Monday anyway.' },
    { id: 's15', start: 345, end: 380, speaker: 'Guest', text: 'If you are a founder listening right now and you are in the dark place — it does not mean you are failing. It means you care. That caring is your edge. Do not let anyone strip that from you.' },
    { id: 's16', start: 380, end: 420, speaker: 'Host', text: 'That is powerful. Let us talk about what changed post-funding. What surprised you most?' },
    { id: 's17', start: 420, end: 460, speaker: 'Guest', text: 'Money does not solve problems. It amplifies them. We had three product bets running before the raise. After funding, we had seven. Every one of them half-baked. We nearly burned the whole thing down chasing too many things at once.' },
    { id: 's18', start: 460, end: 500, speaker: 'Guest', text: 'The best decision I made after funding was firing myself from engineering. It was the hardest thing I have ever done professionally. I loved writing code. But the company needed a CEO, not a coder.' },
    { id: 's19', start: 500, end: 540, speaker: 'Host', text: 'How did you know it was time?' },
    { id: 's20', start: 540, end: 580, speaker: 'Guest', text: 'My head of product quit and said: "You are the bottleneck, Marcus." That one sentence changed my life. I went home and wrote a list of every decision I made that week. There were 47. That is insane. A CEO should make five decisions a week, max.' },
  ],
};

const athleteTranscript: DemoTranscript = {
  title: 'Athlete debunks recovery myths',
  durationSeconds: 2780,
  contentType: 'interview',
  segments: [
    { id: 'a01', start: 0, end: 10, speaker: 'Host', text: 'Today we are sitting down with Olympic sprinter Keisha Okafor. Thanks for joining us.' },
    { id: 'a02', start: 10, end: 28, speaker: 'Guest', text: 'Happy to be here. I want to talk about something that has been eating at me for years: the recovery myths that are actually slowing athletes down.' },
    { id: 'a03', start: 28, end: 58, speaker: 'Guest', text: 'Unpopular opinion: most experts are completely wrong about rest. They are telling you to take a full day off when you should be moving. Active recovery at low intensity accelerates healing by 40% compared to passive rest. The science is clear. The coaching culture is behind.' },
    { id: 'a04', start: 58, end: 88, speaker: 'Guest', text: 'I was told my entire career that ice baths were essential. I used them for 8 years. Then I read the actual research and nearly had a breakdown. Ice baths suppress the inflammatory response your body NEEDS to get stronger. I was literally slowing my own adaptation.' },
    { id: 'a05', start: 88, end: 120, speaker: 'Host', text: 'That sounds like it would upset a lot of coaches.' },
    { id: 'a06', start: 120, end: 155, speaker: 'Guest', text: 'It does. And here is what nobody wants to say out loud: a lot of coaching advice exists to make athletes feel like they are doing something. Ritual over result. The suffering of an ice bath feels productive. That does not mean it is.' },
    { id: 'a07', start: 155, end: 190, speaker: 'Guest', text: 'The single highest-leverage recovery tool is sleep. Not supplements, not cold plunges, not compression boots. Eight to nine hours, consistent schedule, dark room. That is it. Everything else is noise.' },
    { id: 'a08', start: 190, end: 225, speaker: 'Guest', text: 'I went from a personal best of 10.94 to 10.81 in six months. The only thing I changed was my sleep protocol. Same training, same nutrition, same coach. Just sleep.' },
    { id: 'a09', start: 225, end: 265, speaker: 'Host', text: 'Incredible. What about nutrition — are there myths there too?' },
    { id: 'a10', start: 265, end: 305, speaker: 'Guest', text: 'The protein myth is the biggest one in sports. Athletes are chronically under-eating carbohydrates and over-indexing on protein. Muscle is built during recovery. Recovery runs on carbohydrates. If you are cutting carbs to lose weight and wondering why your performance is tanking — there is your answer.' },
  ],
};

const generalTranscript: DemoTranscript = {
  title: 'Long-form content analysis',
  durationSeconds: 2400,
  contentType: 'podcast',
  segments: [
    { id: 'g01', start: 0, end: 15, speaker: 'Host', text: 'Welcome to the show. Today we are getting into a topic that changed how I think about everything.' },
    { id: 'g02', start: 15, end: 45, speaker: 'Guest', text: 'Here is something that will challenge you: the most successful people are not the most talented ones. They are the ones who learned to make talent irrelevant through systems and consistency.' },
    { id: 'g03', start: 45, end: 78, speaker: 'Guest', text: 'I spent ten years chasing talent. Then I met someone who was objectively less talented than me in every measurable way, and they were ten times more successful. That destroyed my identity. I had to rebuild from zero.' },
    { id: 'g04', start: 78, end: 112, speaker: 'Guest', text: 'The uncomfortable truth nobody wants to hear: most failure is a systems failure, not a talent failure. You are not bad at this. You have bad systems. That is a completely different problem with a completely different solution.' },
    { id: 'g05', start: 112, end: 145, speaker: 'Host', text: 'How do you build better systems when you are already overwhelmed?' },
    { id: 'g06', start: 145, end: 180, speaker: 'Guest', text: 'You do not add. You subtract. Every week I ask myself: what is the one thing I am doing that if I stopped, nothing bad would happen? That thing goes. Most people are spending 60% of their time on things that produce zero meaningful output.' },
    { id: 'g07', start: 180, end: 215, speaker: 'Guest', text: 'I was working 80 hours a week and making less than someone working 30 hours in my industry. When I finally tracked my actual output versus my time spent, I nearly quit. The ratio was embarrassing.' },
    { id: 'g08', start: 215, end: 250, speaker: 'Guest', text: 'Consistency over intensity. Every single time. The person who writes 500 words a day will outlast and outproduce the person who writes 5000 words once a month. The math is obvious. The execution is hard.' },
    { id: 'g09', start: 250, end: 288, speaker: 'Host', text: 'What is your single best piece of advice for someone starting out?' },
    { id: 'g10', start: 288, end: 330, speaker: 'Guest', text: 'Start before you are ready. Every expert you admire started when they were not ready. The readiness you are waiting for will never arrive. It gets created by starting. This is the most important thing I can tell you and also the hardest to actually believe until you live it.' },
  ],
};

const DOMAIN_MAP: Record<string, DemoTranscript> = {
  youtube: founderTranscript,
  youtu: founderTranscript,
  tiktok: athleteTranscript,
  instagram: athleteTranscript,
  spotify: founderTranscript,
  buzzsprout: founderTranscript,
  anchor: founderTranscript,
  podcast: generalTranscript,
};

export const pickTranscript = (url: string): DemoTranscript => {
  const lower = url.toLowerCase();
  for (const [key, transcript] of Object.entries(DOMAIN_MAP)) {
    if (lower.includes(key)) return transcript;
  }
  return generalTranscript;
};
