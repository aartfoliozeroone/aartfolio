// samurai.mp4 belgilari (soniya) va katana uchining yo'li (kadr ichida 0..1, teng vaqtli)
const f = n => n / 24;
export const SAM_MARKS = { landed: f(64), hold: [f(141), f(209)], windup: f(209), cut: [f(221), f(229)], end: f(265) };
export const SAM_TIP = [[.090, .070], [.105, .20], [.150, .33], [.225, .45], [.330, .565], [.460, .68], [.600, .795], [.745, .90], [.865, .98]];
// telefon videosi kadrning faqat o'rtasi: [chap, o'ng]
export const SAM_CROP_S = [230 / 1280, 1050 / 1280];
