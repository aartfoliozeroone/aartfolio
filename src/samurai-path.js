// samurai.mp4 belgilari (soniya) va katana uchining yo'li (kadr ichida 0..1, teng vaqtli)
const f = n => n / 24;
export const SAM_MARKS = { hold: f(108), windup: f(121), cut: [f(133), f(141)], end: f(177) };
export const SAM_TIP = [[.090, .070], [.105, .20], [.150, .33], [.225, .45], [.330, .565], [.460, .68], [.600, .795], [.745, .90], [.865, .98]];
// telefon videosi kadrning faqat o'rtasi: [chap, o'ng]
export const SAM_CROP_S = [230 / 1280, 1050 / 1280];
