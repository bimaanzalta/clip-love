/**
 * Lexical data powering the phrase-based signal rules.
 *
 * This file is pure data. Tune it without touching the scoring code.
 * Phrases are substring-matched (case-insensitive); patterns are regex.
 */

export interface LexicalGroup {
  readonly phrases: readonly string[];
  readonly patterns: readonly RegExp[];
}

export const curiosityLex: LexicalGroup = {
  phrases: [
    // English
    "here's why",
    "here's the truth",
    'the real reason',
    'nobody tells you',
    'nobody talks about',
    "what they don't tell you",
    'the secret',
    'the trick is',
    "you won't believe",
    'wait until you hear',
    'most people think',
    'turns out',
    'the crazy part',
    'plot twist',
    'the real question is',
    'few people realize',
    // Indonesian
    'ini rahasianya',
    'ini yang sebenarnya',
    'tidak banyak yang tahu',
    'fakta yang jarang',
    'siapa sangka',
    'ternyata',
    'yang sebenarnya terjadi',
    'kebenaran yang',
    'rahasia yang',
    'hal yang tidak banyak orang tahu',
    'yang jarang diketahui',
    'trik yang',
    'tidak akan kamu percaya',
    'kebanyakan orang mengira',
    'alasan sebenarnya',
  ],
  patterns: [
    /\b(how|why|what) (i|we|you) (went|got|made|lost|earned|built|learned)\b/i,
    /\bthe (real|only|hidden|dirty) (reason|truth|secret)\b/i,
    /\byou(?:'| a)?re (doing|thinking about) .+ wrong\b/i,
    // Indonesian patterns
    /\b(bagaimana|kenapa|mengapa|apa) (saya|aku|kita|kamu) (bisa|berhasil|gagal|kehilangan|mendapat|membangun)\b/i,
    /\bini (alasan|rahasia|cara|fakta) yang\b/i,
  ],
};

export const emotionLex: LexicalGroup = {
  phrases: [
    // English
    'i cried',
    'i was terrified',
    'i was devastated',
    'i broke down',
    'i lost everything',
    'it destroyed me',
    'destroyed me',
    'nearly destroyed',
    'it was the worst',
    'it was the best',
    'i will never forget',
    'it changed my life',
    'the happiest moment',
    'the darkest moment',
    // Indonesian
    'saya menangis',
    'aku menangis',
    'saya hancur',
    'aku hancur',
    'menghancurkan saya',
    'menghancurkan aku',
    'saya takut',
    'saya ketakutan',
    'hampir menyerah',
    'tidak bisa percaya',
    'mengubah hidup saya',
    'mengubah hidup aku',
    'tidak akan pernah lupa',
    'momen terburuk',
    'momen terbaik',
    'paling bahagia',
    'paling sedih',
    'sangat menyesal',
    'saya kehilangan segalanya',
    'hampir menghancurkan',
    'bikin saya nangis',
    'bikin aku nangis',
  ],
  patterns: [
    /\b(amazing|incredible|insane|terrible|horrible|awful|brutal|beautiful|heartbreaking)\b/i,
    /[!?]{2,}/,
    // Indonesian emotion adjectives/intensifiers
    /\b(luar biasa|mengejutkan|menakjubkan|mengerikan|menyedihkan|memilukan|mengharukan)\b/i,
    /\b(sangat|banget|parah|gila|gilak|beneran)\b/i,
  ],
};

export const controversyLex: LexicalGroup = {
  phrases: [
    // English
    'everyone is wrong',
    "that's a lie",
    'unpopular opinion',
    'hot take',
    'controversial take',
    'i disagree',
    'this is a scam',
    "it's all a scam",
    'the industry is broken',
    'they are lying',
    'nobody will say this',
    // Indonesian
    'pendapat kontroversial',
    'banyak yang salah',
    'semua orang salah',
    'kebohongan besar',
    'ini bohong',
    'mitos yang salah',
    'industri ini rusak',
    'tidak ada yang mau bilang',
    'kenyataan pahit',
    'yang tidak mau diakui',
    'fakta yang disembunyikan',
    'selama ini salah',
    'ternyata salah semua',
    'saya tidak setuju',
    'berani jujur',
  ],
  patterns: [
    /\b(banned|illegal|overrated|overhyped|fraud|fake|scam)\b/i,
    /\bmost (people|experts|coaches) are (wrong|clueless|lying)\b/i,
    // Indonesian patterns
    /\b(kebanyakan|mayoritas) (orang|ahli|pakar|pelatih) (salah|keliru|bohong)\b/i,
    /\b(dilarang|penipuan|palsu|hoaks|mitos)\b/i,
  ],
};

export const storytellingLex: LexicalGroup = {
  phrases: [
    // English
    'when i was',
    'a few years ago',
    'last year',
    'growing up',
    'the first time i',
    'i remember when',
    'one day',
    'picture this',
    // Indonesian
    'waktu itu',
    'dulu saya',
    'dulu aku',
    'saat itu',
    'beberapa tahun lalu',
    'tahun lalu',
    'pertama kali saya',
    'pertama kali aku',
    'saya ingat ketika',
    'aku ingat ketika',
    'suatu hari',
    'bayangkan',
    'cerita ini dimulai',
    'ketika saya masih',
    'ketika aku masih',
    'saat saya',
    'saat aku',
    'dulu waktu',
  ],
  patterns: [
    /\bi (went|did|tried|decided|realized|found out|ended up)\b/i,
    /\bwhen (i|we) (first|finally|started)\b/i,
    // Indonesian patterns
    /\b(saya|aku) (pernah|dulu|waktu itu|akhirnya|memutuskan|menyadari|menemukan)\b/i,
    /\b(ketika|saat|waktu) (saya|aku|kita) (pertama|mulai|baru)\b/i,
  ],
};

export const firstPersonPattern = /\bi\b/i;

export const strongClaimPatterns: readonly RegExp[] = [
  /\b(\$|\€|£|Rp\.?)\s?\d[\d,.]*\s?(k|m|bn|jt|juta|miliar|million|billion|ribu|thousand)?\b/i,
  /\b\d{2,}\s?(%|persen|percent)\b/i,
  /\b(first|only|fastest|biggest|best|worst)\b/i,
  /\b(in|under|within) \d+\s?(seconds|minutes|days|weeks|months|years)\b/i,
  // Indonesian
  /\b(pertama|satu-satunya|tercepat|terbesar|terbaik|terburuk|terbanyak)\b/i,
  /\b(dalam|kurang dari|hanya) \d+\s?(detik|menit|jam|hari|minggu|bulan|tahun)\b/i,
];

export const questionHookPatterns: readonly RegExp[] = [
  /^(what|why|how|who|when|where) .+\?/i,
  /\?(?=\s|$)/,
  // Indonesian question openers
  /^(apa|kenapa|mengapa|bagaimana|siapa|kapan|dimana) .+\?/i,
];

export const vagueReferencePatterns: readonly RegExp[] = [
  /^\s*(so|anyway|right|yeah|ok(ay)?|then|and),?\s+/i,
  /\b(as i (said|mentioned)|like i said|going back to what)\b/i,
  /\b(that (thing|guy|one)|this thing|you know the one)\b/i,
  // Indonesian vague openers
  /^\s*(jadi|terus|nah|ya|oke|iya,?\s+(jadi|terus)?),?\s+/i,
  /\b(seperti yang (saya|aku) (bilang|sebut)|tadi kan|balik lagi ke)\b/i,
];

export const weakWordingPatterns: readonly RegExp[] = [
  /\b(kinda|sorta|maybe|i guess|probably|i think)\b/i,
  /\b(uh+|um+|like,?)\b/i,
  // Indonesian filler / weak words
  /\b(kayak|kayaknya|gitulah|gituuu|emm+|hmm+|ehm+|ya ya|entah kenapa|sebenarnya sih|pokoknya)\b/i,
  /\b(mungkin aja|kayak gitu|semacam itu|ntah deh)\b/i,
];

export const pronounLeadPatterns: readonly RegExp[] = [
  /^\s*(he|she|they|it|them|this|that|those|these) /i,
  // Indonesian pronoun leads (without a named subject)
  /^\s*(dia|beliau|mereka|itu|ini) /i,
];
