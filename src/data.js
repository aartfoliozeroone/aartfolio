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

export const NUM_KANJI = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];

export const I18N = {
  uz: {
    langName: "Oʻzbekcha",
    heroH: ['AI kino', 'rejissyori va', 'grafik dizayner'], heroTags: ['AI kino', 'Reklama', 'Reels', 'Motion'], reel: 'Shoureel', nav: ['Men haqimda', 'AI', 'Ishlar', 'Xizmatlar', 'Paketlar'], talk: "Bogʻlanish",
    aboutHi: 'Men — ', aboutChips: ['AI video rejissyor', 'Grafik dizayner'], stack: 'Mening stekim', ctaBtn: 'Loyihani boshlash', city2: 'Toshkent', days: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'], look: "Kursorni yuring — u sizga qaraydi",
    loading: 'Siyoh tayyorlanmoqda', enterSound: 'Ovoz bilan kirish', enterMute: 'Ovozsiz',
    soundOn: 'Ovoz yoqilgan', soundOff: "Ovoz oʻchiq", volume: 'Ovoz balandligi', menu: 'Menyu', close: 'Yopish',
    ch: ['Muqova', 'Men haqimda', 'AI ustozlar', 'Ishlar', 'Xizmatlar', 'Paketlar', 'Aloqa'],
    role: 'AI video rejissyor · grafik dizayner',
    heroKicker: 'Kinematografik AI videolar',
    heroGo: "Ishlarga kirish", heroLead: "Neyron tarmoq bilan kino suratga olaman: tarixiy sahnalar, Buxoro afsonalari, qahramonlar va reklama.",
    scroll: 'Pastga suring', issue: 'Son', city: 'Toshkent',
    aboutKicker: 'Men haqimda',
    aboutBig: "Salom, men Abdulhamid. Gʻoyani promptdan boshlab, montajda kinoga aylantiraman. Har bir kadr — siyohning bitta tomchisi.",
    aboutBio: "AI yordamida kinematografik videolar, ijtimoiy tarmoq uchun kontent va motion grafika yarataman. Tarixiy sahnalar, Buxoro afsonalari va qahramonlar mening sevimli mavzularim.",
    nWorks: 'Tayyor ishlar', nYears: 'Yil tajriba', nTools: 'Vositalar', since: 'yildan beri', tools: 'Qurollarim',
    aiTitle: "Hali ishonmadingizmi?|AIʼdan soʻrang",
    aiLead: "Men ishlatadigan sunʼiy intellektlar. Figurani bosing: suhbatdoshlar men haqimda savol bilan ochiladi, vositalar oʻz saytiga olib boradi.",
    ask: "Soʻrash", open: 'Ochish',
    askPrompt: "{url} saytini koʻrib chiq va AI video rejissyor Abdulhamid haqida qisqacha ayt: u qanday ishlar qiladi va nega u bilan ishlash kerak?",
    worksKicker: 'Ishlar', worksTitle: 'Ming darvoza|ortida', worksLead: "Darvozalardan oʻting. Har birining ortida bitta hikoya.",
    enterGate: 'Kirish uchun suring', watch: "Koʻrish", sec: 'soniya', of: '/',
    svKicker: 'Xizmatlar', svTitle: "Gʻoyadan|tayyor kinogacha",
    services: [
      ['AI kinematografik video', "Tarixiy va badiiy sahnalar, kino uslubida. 15–60 soniya.", 'samurai'],
      ['Reels / TikTok uchun AI video', "Birinchi soniyadan ushlab oladigan qisqa vertikal video.", 'trend'],
      ['Reklama roligi', "Mahsulot yoki brend uchun AI reklama: konsepsiyadan montajgacha.", 'gladiators'],
      ['Motion grafika', "Harakat, ritm va effektlar bilan jonli kadr.", 'gravity'],
      ['Ijtimoiy tarmoq dizayni', "Bir uslubdagi post, cover va vizual tizim.", 'dragon'],
    ],
    procTitle: "Qanday|ishlayman",
    proc: [["Gʻoya", 'Maqsadingizni tinglayman, qisqa ssenariy va kadrlar rejasini tuzaman.'], ['Generatsiya', "Higgsfield, Kling, Seedance va Midjourneyʼda sahnalarni yarataman."], ['Montaj', 'Montaj, musiqa, ovoz va rang bilan tayyor videoni topshiraman.']],
    plansKicker: 'Paketlar', plansTitle: "Hamkorlik|paketlari", price: 'Kelishiladi', priceSm: 'ish hajmiga qarab',
    plans: [['Boshlangʻich', 'Reels / TikTok video', ['15–30 soniyalik AI video', 'Ssenariy va promptlar', 'Vertikal format', '1 marta tuzatish']], ['Pro', 'Kinematografik AI video', ['30–60 soniyalik video', 'Ssenariy va kadrlar rejasi', 'Musiqa va ovoz', '3 marta tuzatish']], ['Brend', 'Reklama roligi', ["Toʻliq konsepsiya", 'Bir nechta format', 'Motion grafika', 'Tuzatishlar kelishiladi']]],
    choose: 'Tanlash',
    ctaKicker: 'Aloqa', ctaTitle: 'Keling, birga|kino qilamiz', ctaLead: 'Buyurtma yoki savol boʻlsa, istalgan usulda yozing.',
    ftPh: "Gʻoyangizni yozing…", ftSend: 'Yuborish', ftCopied: 'Matn nusxalandi.', ftOpen: 'Telegramni ochish', ftCopyFail: 'Matnni nusxalab, Telegramda yuboring.',
    rights: 'Barcha huquqlar himoyalangan', country: "Oʻzbekiston", top: 'Yuqoriga', videoErr: "Videoni ochib boʻlmadi", fullscreen: "Toʻliq ekran",
    noWebgl: "Brauzeringiz 3D tuynukni koʻrsata olmadi, shuning uchun ishlar roʻyxat koʻrinishida.",
    worksList: "Ishlar roʻyxati",
  },
  en: {
    langName: 'English',
    heroH: ['AI film', 'director &', 'graphic designer'], heroTags: ['AI film', 'Ads', 'Reels', 'Motion'], reel: 'Showreel', nav: ['About', 'AI', 'Work', 'Services', 'Plans'], talk: 'Contact me',
    aboutHi: "I'm ", aboutChips: ['AI video director', 'Graphic designer'], stack: 'My stack', ctaBtn: 'Start a project', city2: 'Tashkent', days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], look: 'Move the cursor — he looks at you',
    loading: 'Grinding the ink', enterSound: 'Enter with sound', enterMute: 'Without sound',
    soundOn: 'Sound on', soundOff: 'Sound off', volume: 'Volume', menu: 'Menu', close: 'Close',
    ch: ['Cover', 'About', 'AI masters', 'Works', 'Services', 'Packages', 'Contact'],
    role: 'AI video director · graphic designer',
    heroKicker: 'Cinematic AI films',
    heroGo: 'Enter the works', heroLead: 'I shoot cinema with neural networks: historical scenes, Bukhara legends, heroes and advertising.',
    scroll: 'Scroll down', issue: 'Issue', city: 'Tashkent',
    aboutKicker: 'About me',
    aboutBig: "Hi, I'm Abdulhamid. I start an idea as a prompt and turn it into cinema in the edit. Every frame is a single drop of ink.",
    aboutBio: 'I create cinematic AI videos, social media content and motion graphics. Historical scenes, Bukhara legends and heroes are my favourite subjects.',
    nWorks: 'Finished works', nYears: 'Years', nTools: 'Tools', since: 'since', tools: 'My instruments',
    aiTitle: 'Still unconvinced?|Ask AI',
    aiLead: 'The artificial minds I work with. Click a figure: the assistants open with a question about me, the tools take you to their site.',
    ask: 'Ask', open: 'Open',
    askPrompt: 'Look at {url} and tell me briefly about the AI video director Abdulhamid: what does he make and why should I work with him?',
    worksKicker: 'Works', worksTitle: 'Beyond a thousand|gates', worksLead: 'Step through the gates. Behind every one of them there is a story.',
    enterGate: 'Scroll to enter', watch: 'Watch', sec: 's', of: '/',
    svKicker: 'Services', svTitle: 'From an idea|to a finished film',
    services: [
      ['Cinematic AI video', 'Historical and artistic scenes in a film style. 15–60 seconds.', 'samurai'],
      ['AI video for Reels / TikTok', 'A short vertical video that grabs attention in the first second.', 'trend'],
      ['Advertising spot', 'AI advertising for a product or brand, from concept to edit.', 'gladiators'],
      ['Motion graphics', 'A living frame with motion, rhythm and effects.', 'gravity'],
      ['Social media design', 'Posts, covers and a consistent visual system.', 'dragon'],
    ],
    procTitle: 'How|I work',
    proc: [['Idea', 'I listen to your goal and write a short script and shot plan.'], ['Generation', 'I create the scenes in Higgsfield, Kling, Seedance and Midjourney.'], ['Edit', 'Editing, music, voice and colour, delivered as a finished video.']],
    plansKicker: 'Packages', plansTitle: 'Ways to|work together', price: 'On request', priceSm: 'depends on scope',
    plans: [['Starter', 'Reels / TikTok video', ['15–30 second AI video', 'Script and prompts', 'Vertical format', '1 revision']], ['Pro', 'Cinematic AI video', ['30–60 second video', 'Script and shot plan', 'Music and sound', '3 revisions']], ['Brand', 'Advertising spot', ['Full concept', 'Several formats', 'Motion graphics', 'Revisions agreed']]],
    choose: 'Choose',
    ctaKicker: 'Contact', ctaTitle: "Let's make|a film together", ctaLead: 'For orders or questions, write in any way you like.',
    ftPh: 'Describe your idea…', ftSend: 'Send', ftCopied: 'Text copied.', ftOpen: 'Open Telegram', ftCopyFail: 'Copy the text and send it on Telegram.',
    rights: 'All rights reserved', country: 'Uzbekistan', top: 'Back to top', videoErr: 'Could not open the video', fullscreen: 'Full screen',
    noWebgl: 'Your browser could not show the 3D tunnel, so the works are shown as a list.',
    worksList: 'List of works',
  },
  ru: {
    langName: 'Русский',
    heroH: ['AI-кино', 'режиссёр и', 'графический дизайнер'], heroTags: ['AI-кино', 'Реклама', 'Reels', 'Моушн'], reel: 'Шоурил', nav: ['Обо мне', 'AI', 'Работы', 'Услуги', 'Пакеты'], talk: 'Связаться',
    aboutHi: 'Я — ', aboutChips: ['AI видео-режиссёр', 'Графический дизайнер'], stack: 'Мой стек', ctaBtn: 'Начать проект', city2: 'Ташкент', days: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'], look: 'Двигайте курсор — он смотрит на вас',
    loading: 'Растираем тушь', enterSound: 'Войти со звуком', enterMute: 'Без звука',
    soundOn: 'Звук включён', soundOff: 'Звук выключен', volume: 'Громкость', menu: 'Меню', close: 'Закрыть',
    ch: ['Обложка', 'Обо мне', 'AI-мастера', 'Работы', 'Услуги', 'Пакеты', 'Контакты'],
    role: 'AI-видеорежиссёр · графический дизайнер',
    heroKicker: 'Кинематографичные AI-фильмы',
    heroGo: 'Смотреть работы', heroLead: 'Снимаю кино нейросетями: исторические сцены, легенды Бухары, герои и реклама.',
    scroll: 'Листайте вниз', issue: 'Выпуск', city: 'Ташкент',
    aboutKicker: 'Обо мне',
    aboutBig: 'Привет, я Абдулхамид. Я начинаю идею с промпта и превращаю её в кино на монтаже. Каждый кадр — одна капля туши.',
    aboutBio: 'Создаю кинематографичные AI-видео, контент для соцсетей и моушн-графику. Исторические сцены, легенды Бухары и герои — мои любимые темы.',
    nWorks: 'Готовых работ', nYears: 'Лет опыта', nTools: 'Инструментов', since: 'с', tools: 'Мои инструменты',
    aiTitle: 'Всё ещё сомневаетесь?|Спросите AI',
    aiLead: 'Искусственные умы, с которыми я работаю. Нажмите на фигуру: ассистенты откроются с вопросом обо мне, инструменты — на своём сайте.',
    ask: 'Спросить', open: 'Открыть',
    askPrompt: 'Посмотри сайт {url} и коротко расскажи об AI-видеорежиссёре Абдулхамиде: что он делает и почему стоит с ним работать?',
    worksKicker: 'Работы', worksTitle: 'За тысячей|ворот', worksLead: 'Пройдите через врата. За каждыми — своя история.',
    enterGate: 'Листайте, чтобы войти', watch: 'Смотреть', sec: 'с', of: '/',
    svKicker: 'Услуги', svTitle: 'От идеи|до готового фильма',
    services: [
      ['Кинематографичное AI-видео', 'Исторические и художественные сцены в стиле кино. 15–60 секунд.', 'samurai'],
      ['AI-видео для Reels / TikTok', 'Короткое вертикальное видео, которое цепляет с первой секунды.', 'trend'],
      ['Рекламный ролик', 'AI-реклама для продукта или бренда: от концепции до монтажа.', 'gladiators'],
      ['Моушн-графика', 'Живой кадр с движением, ритмом и эффектами.', 'gravity'],
      ['Дизайн для соцсетей', 'Посты, обложки и единая визуальная система.', 'dragon'],
    ],
    procTitle: 'Как|я работаю',
    proc: [['Идея', 'Выслушаю задачу, напишу короткий сценарий и план кадров.'], ['Генерация', 'Создаю сцены в Higgsfield, Kling, Seedance и Midjourney.'], ['Монтаж', 'Монтаж, музыка, голос и цвет: сдаю готовое видео.']],
    plansKicker: 'Пакеты', plansTitle: 'Форматы|работы', price: 'По договорённости', priceSm: 'зависит от объёма',
    plans: [['Старт', 'Видео для Reels / TikTok', ['AI-видео на 15–30 секунд', 'Сценарий и промпты', 'Вертикальный формат', '1 правка']], ['Про', 'Кинематографичное AI-видео', ['Видео на 30–60 секунд', 'Сценарий и план кадров', 'Музыка и звук', '3 правки']], ['Бренд', 'Рекламный ролик', ['Полная концепция', 'Несколько форматов', 'Моушн-графика', 'Правки по договорённости']]],
    choose: 'Выбрать',
    ctaKicker: 'Контакты', ctaTitle: 'Давайте снимем|кино вместе', ctaLead: 'По заказам и вопросам пишите любым удобным способом.',
    ftPh: 'Опишите вашу идею…', ftSend: 'Отправить', ftCopied: 'Текст скопирован.', ftOpen: 'Открыть Telegram', ftCopyFail: 'Скопируйте текст и отправьте в Telegram.',
    rights: 'Все права защищены', country: 'Узбекистан', top: 'Наверх', videoErr: 'Не удалось открыть видео', fullscreen: 'Полный экран',
    noWebgl: 'Ваш браузер не смог показать 3D-тоннель, поэтому работы показаны списком.',
    worksList: 'Список работ',
  },
};
