/* =====================================================================
   ARTFOLIO — MA'LUMOTLAR
   Yangi ish qo'shish: `works` ro'yxatiga yangi qator qo'shing
   (video va poster fayllarini media/ papkasiga qo'ying), so'ng `npm run build`.
   ===================================================================== */

export const SITE_URL = 'https://aartfoliozeroone.github.io/aartfolio/';

export const PROFILE = {
  name: 'Abdulhamid',
  phones: ['+998 93 855 09 01'],
  instagram: 'aartfolio',
  telegram: 'abadriddinov7',
  email: 'abadriddinov31@gmail.com',
  since: 2022,
  avatar: 'media/c5e98db4353f94a8f48df7595432d5aa.jpg',
  skills: ['Higgsfield', 'Kling', 'Seedance', 'Midjourney', 'CapCut', 'Photoshop', 'After Effects'],
};

export const MEDIA = {
  heroPoster: 'media/ab7f1d190335729152539ce903090ef2.jpg',
};

export const CATS = {
  ai: { uz: 'AI kino', en: 'AI film', ru: 'AI-кино' },
  smd: { uz: 'SMD', en: 'Social', ru: 'SMM' },
  motion: { uz: 'Motion', en: 'Motion', ru: 'Моушн' },
  '3d': { uz: '3D', en: '3D', ru: '3D' },
};

/* stills: ishlar spirali uchun kadrlar (bash scripts/stills.sh bilan yaratiladi) */
/* full (ixtiyoriy): to'liq sifatli katta video (500 MB va undan ham katta). GitHub 100 MB'dan
   katta faylni qabul qilmaydi, shuning uchun katta video tashqarida turadi, saytda esa yengil
   prevyu (video) qoladi. Pleyer "Ko'rish" bosilganda full'ni ochadi. Qo'yish mumkin:
     full: 'https://youtu.be/ID'  yoki  'https://www.youtube.com/watch?v=ID'  (Unlisted ham bo'ladi)
     full: 'https://vimeo.com/123456789'
     full: 'https://.../film.mp4'  (Cloudflare R2, Bunny CDN va h.k.: to'g'ridan-to'g'ri mp4/webm havola) */
const S = id => [1, 2, 3].map(n => `assets/img/stills/${id}-${n}.webp`);

export const WORKS = [
  { id: 'samurai', t: { uz: 'Samuray', en: 'Samurai', ru: 'Самурай' }, cat: 'ai', dur: 20, video: 'media/a0b1257e054de7ce663dc399580a66b1.mp4', poster: 'media/6d45742c7f31f2f4ca3a827abd76a288.jpg', stills: S('samurai') },
  { id: 'gladiators', t: { uz: 'Gladiatorlar', en: 'Gladiators', ru: 'Гладиаторы' }, cat: 'ai', dur: 20, video: 'media/6935eb3de1ecd0196cae710bfd0e5990.mp4', poster: 'media/c3e242d8ff09178b0362246e8af0bb13.jpg', stills: S('gladiators') },
  { id: 'dragon', t: { uz: 'Buxorodagi ajdar', en: 'Dragon of Bukhara', ru: 'Дракон Бухары' }, cat: 'ai', dur: 20, video: 'media/36c67df32ad24f82f467a43475daabbc.mp4', poster: 'media/5b0a8fe4bcaeb9cd40656f402650eaaa.jpg', stills: S('dragon') },
  { id: 'gravity', t: { uz: 'Gravitatsiya', en: 'Gravity', ru: 'Гравитация' }, cat: 'motion', dur: 20, video: 'media/3b4f39e75b6f92fbef9425a4fb87c0aa.mp4', poster: 'media/3212a063b070b0c5fe38bba2396bce2d.jpg', stills: S('gravity') },
  { id: 'trend', t: { uz: 'Trend reels', en: 'Trend reel', ru: 'Трендовый рилс' }, cat: 'smd', dur: 20, video: 'media/9146d9092989ae82e975e6fd157a35c9.mp4', poster: 'media/1a674bef9928625997ef72d1d2022c78.jpg', stills: S('trend') },
  { id: 'archer', t: { uz: 'Kamonchi', en: 'The Archer', ru: 'Лучник' }, cat: 'ai', dur: 20, video: 'media/bc0ecd0199d1c28465a84591eadca966.mp4', poster: 'media/c85c1b091b5866e3d97c35fb9cd6e164.jpg', stills: S('archer') },
  { id: 'steppe', t: { uz: "Choʻl", en: 'The Steppe', ru: 'Степь' }, cat: 'ai', dur: 20, video: 'media/ceb7d3df2ba973497e59ef97497181f8.mp4', poster: 'media/9c04d27643fc406e6a54a71a2c84bf05.jpg', stills: S('steppe') },
  { id: 'last-samurai', t: { uz: "Soʻnggi samuray", en: 'The last samurai', ru: 'Последний самурай' }, cat: 'ai', dur: 20, video: 'media/e7de45de623a662b36d92a972239bf8f.mp4', poster: 'media/031b3af58c09cb1325c9161d6dd3cfce.jpg', stills: S('last-samurai') },
  { id: 'running-girl', t: { uz: 'Yugurayotgan qiz', en: 'Running girl', ru: 'Бегущая девушка' }, cat: 'ai', dur: 35, video: 'media/51754e1115777a49b8ae5b24ad39ba61.mp4', poster: 'media/ca458914894f348cd708ba09a3906d50.jpg', stills: S('running-girl') },
  { id: 'comedy', t: { uz: 'Komediya', en: 'Comedy', ru: 'Комедия' }, cat: 'smd', dur: 82, video: 'media/c19ed3954e406aa6f9d9844d208cf9d7.mp4', poster: 'media/a58843079851a948fe928db7629fc795.jpg', stills: S('comedy') },
  { id: 'dragon-3', t: { uz: 'Buxorodagi ajdar III', en: 'Dragon of Bukhara III', ru: 'Дракон Бухары III' }, cat: 'ai', dur: 18, video: 'media/5078a2391c771e171f0f77a2bd9c51ff.mp4', poster: 'media/ea8c0a500d73ac817b10fa9e11da8847.jpg', stills: S('dragon-3') },
  { id: 'intamuallim', t: { uz: 'Intamuallim', en: 'Intamuallim', ru: 'Intamuallim' }, cat: 'ai', dur: 20, video: 'media/96b0cd325276b98bf202e4c9200b103b.mp4', poster: 'media/3c9bc7cfdad65e1a41096a0bd47e7019.jpg', stills: S('intamuallim') },
];

/* AI ustozlar (tush siyohi figuralari). `ask: true` bo'lsa havola savol bilan ochiladi. */
export const AIS = [
  // img: Figma AI'da yaratilgan siyoh figurasi; head: bosh markazi va o'lchami (rasm eniga nisbatan)
  { id: 'claude', name: 'Claude', logo: 'assets/logos/claude-color.svg', color: '#D97757', img: 'assets/img/fig-lotus.webp', head: [0.5, 0.306, 0.17], ask: true, url: q => 'https://claude.ai/new?q=' + q },
  { id: 'chatgpt', name: 'ChatGPT', logo: 'assets/logos/openai.svg', mono: true, color: '#10A37F', img: 'assets/img/fig-stand.webp', head: [0.49, 0.144, 0.16], ask: true, url: q => 'https://chatgpt.com/?q=' + q },
  { id: 'gemini', name: 'Gemini', logo: 'assets/logos/gemini-color.svg', color: '#3186FF', img: 'assets/img/fig-fly.webp', head: [0.449, 0.218, 0.16], ask: false, url: () => 'https://gemini.google.com/app' },
  { id: 'midjourney', name: 'Midjourney', logo: 'assets/logos/midjourney.svg', mono: true, color: '#7B6CF6', img: 'assets/img/fig-brush.webp', head: [0.498, 0.157, 0.16], ask: false, url: () => 'https://www.midjourney.com/' },
  { id: 'kling', name: 'Kling', logo: 'assets/logos/kling-color.svg', color: '#18C27A', img: 'assets/img/fig-walk.webp', head: [0.402, 0.182, 0.16], ask: false, url: () => 'https://klingai.com/' },
  { id: 'seedance', name: 'Seedance', logo: 'assets/logos/bytedance-color.svg', color: '#3C8CFF', img: 'assets/img/fig-dance.webp', head: [0.477, 0.242, 0.16], ask: false, url: () => 'https://seed.bytedance.com/en/seedance' },
];

/* Matnlar: qisqa va sodda. "|" belgisi sarlavhani ikki qatorga bo'ladi. */
export const I18N = {
  uz: {
    name: 'Abdulhamid', heroRole: 'AI kino va dizayn', heroLead: "Kino, reklama va reels qilaman. Gʻoya sizdan, qolgani mendan.", heroGo: "Ishlarni koʻrish",
    nav: ['Men haqimda', 'AI', 'Ishlar', 'Xizmatlar', 'Paketlar'], talk: 'Yozish',
    enterSound: 'Ovoz bilan kirish', enterMute: 'Ovozsiz',
    soundOn: "Ovozni oʻchirish", soundOff: 'Ovozni yoqish', volume: 'Ovoz balandligi', menu: 'Menyu', close: 'Yopish',
    ch: ['Bosh sahifa', 'Men haqimda', 'AI', 'Ishlar', 'Xizmatlar', 'Paketlar', 'Aloqa'],
    aboutT: 'Men haqimda',
    aboutBig: 'Men Abdulhamid. AI yordamida kino, reklama va reels qilaman. Siz gʻoyani aytasiz, men uni videoga aylantiraman.', aboutKey: ['abdulhamid', 'videoga'],
    aboutBio: 'Eng yaxshi koʻrgan mavzularim: tarix, Buxoro afsonalari va qahramonlar.',
    nWorks: 'tayyor ish', nYears: 'yil tajriba', tools: 'Ishlatadigan dasturlarim:',
    aiTitle: 'Ishonmadingizmi?|AIʼdan soʻrang', aiLead: 'Figurani bosing. Claude va ChatGPT men haqimda aytib beradi.',
    watch: "Koʻrish",
    askPrompt: "{url} saytini koʻrib chiq va AI video rejissyor Abdulhamid haqida qisqacha ayt: u qanday ishlar qiladi va nega u bilan ishlash kerak?",
    worksTitle: 'Ishlarim|darvoza ortida', worksLead: 'Pastga suring va ichkariga kiring.', sec: 'soniya',
    svTitle: 'Gʻoyadan tayyor kinogacha',
    services: [
      ['AI kino', 'Tarixiy va badiiy sahnalar. 15–60 soniya.', 'samurai'],
      ['Reels va TikTok', 'Birinchi soniyadan ushlab qoladigan qisqa video.', 'trend'],
      ['Reklama', "Mahsulot yoki brend uchun rolik. Gʻoyadan montajgacha.", 'gladiators'],
      ['Motion grafika', 'Harakat va effekt bilan jonlangan kadr.', 'gravity'],
      ['Dizayn', 'Post, cover va sahifa uchun bitta uslub.', 'dragon'],
    ],
    procTitle: 'Qanday ishlayman',
    proc: [["Gʻoya", 'Sizni tinglayman va qisqa ssenariy yozaman.'], ['Yaratish', 'Sahnalarni AI bilan yasayman.'], ['Montaj', "Musiqa, ovoz va rang qoʻshaman. Video tayyor."]],
    plansTitle: 'Paketlar', price: 'Narxi kelishiladi', priceSm: 'Ish hajmiga qarab',
    plans: [['Boshlangʻich', 'Reels yoki TikTok', ['15–30 soniya', 'Ssenariy', 'Vertikal video', '1 marta tuzatish']], ['Pro', 'AI kino', ['30–60 soniya', 'Ssenariy va kadrlar rejasi', 'Musiqa va ovoz', '3 marta tuzatish']], ['Brend', 'Reklama roligi', ["Toʻliq gʻoya", 'Bir nechta format', 'Motion grafika', 'Tuzatishlar kelishiladi']]],
    choose: 'Tanlash',
    ctaTitle: 'Keling, birga|kino qilamiz', phone: 'Telefon',
    ftPh: "Gʻoyangizni yozing", ftSend: 'Yuborish', ftCopied: 'Matn nusxalandi.', ftOpen: 'Telegramni ochish', ftCopyFail: 'Matnni nusxalab, Telegramda yuboring.',
    top: 'Tepaga qaytish', videoErr: "Video ochilmadi", fullscreen: "Toʻliq ekran",
    noWebgl: "Brauzeringiz 3D koʻrinishni ochmadi. Ishlar roʻyxati shu yerda.",
  },
  en: {
    name: 'Abdulhamid', heroRole: 'AI film and design', heroLead: 'I make films, ads and reels. You bring the idea, I do the rest.', heroGo: 'See the work',
    nav: ['About', 'AI', 'Work', 'Services', 'Packages'], talk: 'Write to me',
    enterSound: 'Enter with sound', enterMute: 'No sound',
    soundOn: 'Turn sound off', soundOff: 'Turn sound on', volume: 'Volume', menu: 'Menu', close: 'Close',
    ch: ['Home', 'About', 'AI', 'Work', 'Services', 'Packages', 'Contact'],
    aboutT: 'About me',
    aboutBig: "I'm Abdulhamid. I use AI to make films, ads and reels. You tell me the idea, I turn it into video.", aboutKey: ['abdulhamid', 'video'],
    aboutBio: 'My favourite subjects: history, Bukhara legends and heroes.',
    nWorks: 'finished works', nYears: 'years of work', tools: 'What I work with:',
    aiTitle: 'Not convinced?|Ask an AI', aiLead: 'Click a figure. Claude and ChatGPT will tell you about me.',
    watch: 'Watch',
    askPrompt: 'Look at {url} and tell me briefly about the AI video director Abdulhamid: what does he make and why should I work with him?',
    worksTitle: 'My work is|behind the gate', worksLead: 'Scroll down and step inside.', sec: 'seconds',
    svTitle: 'From idea to finished film',
    services: [
      ['AI film', 'Historical and artistic scenes. 15–60 seconds.', 'samurai'],
      ['Reels and TikTok', 'A short video that holds you from the first second.', 'trend'],
      ['Ads', 'A spot for your product or brand. From idea to edit.', 'gladiators'],
      ['Motion graphics', 'Frames brought to life with movement and effects.', 'gravity'],
      ['Design', 'One style for your posts, covers and page.', 'dragon'],
    ],
    procTitle: 'How I work',
    proc: [['Idea', 'I listen to you and write a short script.'], ['Making', 'I build the scenes with AI.'], ['Edit', 'I add music, sound and colour. The video is ready.']],
    plansTitle: 'Packages', price: 'Price on request', priceSm: 'Depends on the amount of work',
    plans: [['Starter', 'Reels or TikTok', ['15–30 seconds', 'Script', 'Vertical video', '1 revision']], ['Pro', 'AI film', ['30–60 seconds', 'Script and shot plan', 'Music and sound', '3 revisions']], ['Brand', 'Advertising spot', ['Full concept', 'Several formats', 'Motion graphics', 'Revisions by agreement']]],
    choose: 'Choose',
    ctaTitle: "Let’s make|a film together", phone: 'Phone',
    ftPh: 'Write your idea', ftSend: 'Send', ftCopied: 'Text copied.', ftOpen: 'Open Telegram', ftCopyFail: 'Copy the text and send it on Telegram.',
    top: 'Back to top', videoErr: 'The video did not open', fullscreen: 'Full screen',
    noWebgl: 'Your browser could not open the 3D view. Here is the list of works.',
  },
  ru: {
    name: 'Абдулхамид', heroRole: 'AI-кино и дизайн', heroLead: 'Делаю кино, рекламу и рилсы. С вас идея, остальное на мне.', heroGo: 'Смотреть работы',
    nav: ['Обо мне', 'AI', 'Работы', 'Услуги', 'Пакеты'], talk: 'Написать',
    enterSound: 'Войти со звуком', enterMute: 'Без звука',
    soundOn: 'Выключить звук', soundOff: 'Включить звук', volume: 'Громкость', menu: 'Меню', close: 'Закрыть',
    ch: ['Главная', 'Обо мне', 'AI', 'Работы', 'Услуги', 'Пакеты', 'Контакты'],
    aboutT: 'Обо мне',
    aboutBig: 'Я Абдулхамид. С помощью AI делаю кино, рекламу и рилсы. Вы рассказываете идею, я превращаю её в видео.', aboutKey: ['абдулхамид', 'видео'],
    aboutBio: 'Любимые темы: история, легенды Бухары и герои.',
    nWorks: 'готовых работ', nYears: 'года опыта', tools: 'Мои программы:',
    aiTitle: 'Не верите?|Спросите AI', aiLead: 'Нажмите на фигуру. Claude и ChatGPT расскажут обо мне.',
    watch: 'Смотреть',
    askPrompt: 'Посмотри сайт {url} и коротко расскажи об AI-видеорежиссёре Абдулхамиде: что он делает и почему стоит с ним работать?',
    worksTitle: 'Мои работы|за воротами', worksLead: 'Листайте вниз и заходите.', sec: 'секунд',
    svTitle: 'От идеи до готового кино',
    services: [
      ['AI-кино', 'Исторические и художественные сцены. 15–60 секунд.', 'samurai'],
      ['Reels и TikTok', 'Короткое видео, которое держит с первой секунды.', 'trend'],
      ['Реклама', 'Ролик для товара или бренда. От идеи до монтажа.', 'gladiators'],
      ['Моушн-графика', 'Кадр, который оживает от движения и эффектов.', 'gravity'],
      ['Дизайн', 'Единый стиль для постов, обложек и страницы.', 'dragon'],
    ],
    procTitle: 'Как я работаю',
    proc: [['Идея', 'Слушаю вас и пишу короткий сценарий.'], ['Создание', 'Делаю сцены с помощью AI.'], ['Монтаж', 'Добавляю музыку, звук и цвет. Видео готово.']],
    plansTitle: 'Пакеты', price: 'Цена по договорённости', priceSm: 'Зависит от объёма работы',
    plans: [['Старт', 'Reels или TikTok', ['15–30 секунд', 'Сценарий', 'Вертикальное видео', '1 правка']], ['Про', 'AI-кино', ['30–60 секунд', 'Сценарий и план кадров', 'Музыка и звук', '3 правки']], ['Бренд', 'Рекламный ролик', ['Полная идея', 'Несколько форматов', 'Моушн-графика', 'Правки по договорённости']]],
    choose: 'Выбрать',
    ctaTitle: 'Давайте снимем|кино вместе', phone: 'Телефон',
    ftPh: 'Напишите вашу идею', ftSend: 'Отправить', ftCopied: 'Текст скопирован.', ftOpen: 'Открыть Telegram', ftCopyFail: 'Скопируйте текст и отправьте в Telegram.',
    top: 'Наверх', videoErr: 'Видео не открылось', fullscreen: 'На весь экран',
    noWebgl: 'Браузер не смог открыть 3D. Вот список работ.',
  },
};
