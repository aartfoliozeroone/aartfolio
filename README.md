# ARTFOLIO

Abdulhamid — AI video rejissyor va grafik dizayner. Portfolio sayti.

Sayt: https://aartfoliozeroone.github.io/aartfolio/

## Bo'limlar

1. **Kirish (loader)**: siyoh samuray uzoqdan uchib keladi, katana o'ynatadi, zarba beradi va sahifa katana uchi o'tgan chiziqdan o'zi kesilib ochiladi. Bosilsa yoki aylantirilsa darrov kesadi.
2. **Bosh sahifa**: mo'yqalamda chizilib chiqadigan siyoh panda; tosh ustida bambuk yeydi, ko'zi va boshi kursorga (telefonda barmoqqa) ergashadi.
   **Showreel** (`media/reel.mp4`, telefonda `reel-s.mp4`): 24 soniya, 12 ta ishning hammasidan kadr. Panda ustiga kattalashib chiqadi, ovozsiz aylanadi; bosilsa boshidan ovoz bilan ochiladi. Musiqasi kod bilan yasalgan (taiko, torli cholg'u), begona musiqa yo'q.
3. **Men haqimda**: portret videosi (chapga va o'ngga qaraydi, yengil tabassum), matn so'zma-so'z ochiladi.
4. **AI'dan so'rang**: siyoh bilan chizilgan figuralar, boshlari AI logolari. Hover qilinganda logo o'z rangiga kiradi, bosilganda o'sha AI ochiladi.
5. **Ishlar**: oy-darvoza (daraxtlar shamolda qimirlaydi) → siyoh rangli yo'lak bo'ylab parvoz va bitta to'liq aylanish → eshikdagi yashil girdob → spiral ichida ishlar (Three.js).
6. **Xizmatlar**: skroll bilan ochiladigan yig'ma parda. **Qanday ishlayman**: 想 生 剪. **Paketlar**: bir xil bo'yli uchta karta, har birida shu turdagi ishdan kadr (`assets/img/plan-1..3.webp`).
7. **Aloqa**: pastda chapdan o'ngga chiziladigan va keyin jonlanadigan siyoh surati.

Tillar: o'zbek, ingliz, rus (`?lang=en`). Ovoz Web Audio'da generatsiya qilinadi (fayl yuklanmaydi), balandligini slayder bilan o'zgartirish mumkin. Brauzer birinchi bosishgacha ovozga ruxsat bermaydi, shuning uchun ovoz birinchi bosishda yoqiladi; menyudagi karnay tugmasi o'chirib-yoqadi va tanlov eslab qolinadi.

## Ishga tushirish

```bash
npm install
```

```bash
npm run build
```

```bash
python3 -m http.server 8080
```

Keyin http://localhost:8080 ni oching. GitHub Pages tayyor `assets/js/` fayllarini ishlatadi, shuning uchun `src/` dagi o'zgarishdan keyin `npm run build` qilib, natijani ham commit qiling.

## Tuzilma

| Fayl | Vazifasi |
| --- | --- |
| `index.html` | Sahifa tuzilmasi, SVG filtrlar (siyoh, mo'yqalam) |
| `assets/css/site.css` | Butun dizayn: ranglar, bloklar, tugmalar, bo'limlar |
| `src/main.js` | Skroll, loader, bo'limlar animatsiyasi, darvozalar orqali sho'ng'ish |
| `src/data.js` | Matnlar (3 til), ishlar ro'yxati, AI figuralar |
| `src/tunnel.js` | Ishlar spirali (Three.js, alohida yuklanadi) |
| `src/dive.js` | Oy-darvoza va yo'lak sahnasi |
| `src/panda.js` | Siyoh panda: chizilish, chaynash, kursorga qarash |
| `src/samurai.js`, `src/samurai-path.js` | Kirish: samuray videosi (`media/samurai*.mp4`), zarba chizig'i, qog'oz kesilishi |
| `src/inkreveal.js` | Siyoh bilan chizilish: pastki surat |
| `src/brushfx.js` | Bloklar ustida mo'yqalam chizig'i |
| `src/sound.js` | Generativ ovoz effektlari va fon |

Ranglar (`site.css` boshida): tuman `#e3e9e2`, siyoh `#13211b`, to'q yashil `#0f1d18`, nefrit `#2b6a54`, muhr qizili `#b8321f`. Shrift: Geologica, xitoycha belgilar uchun Ma Shan Zheng.

Saytdagi o'zbekcha matnlarda to'g'ri belgilar ishlatiladi: `oʻ`, `gʻ` (U+02BB) va tutuq `ʼ` (U+02BC), masalan `soʻrang`, `AIʼdan`. Yangi matn qo'shganda oddiy apostrof (`'`) emas, shu belgilardan foydalaning.

## Yangi ish qo'shish

`src/data.js` dagi `WORKS` ro'yxatiga qator qo'shing:

```js
{ id: 'yangi', t: { uz: 'Nomi', en: 'Title', ru: 'Название' }, cat: 'ai', dur: 20, video: 'media/fayl.mp4', poster: 'media/fayl.jpg', stills: S('yangi') },
```

`cat`: `ai`, `motion` yoki `smd`. Keyin spiral uchun kadrlarni oling va saytni yig'ing:

```bash
bash scripts/stills.sh
```

```bash
npm run build
```

Saytdagi `video` yengil prevyu bo'lishi kerak (720p, 2–8 MB). Uni shunday siqish mumkin:

```bash
ffmpeg -i asl.mp4 -c:v libx264 -preset slow -crf 25 -maxrate 1800k -bufsize 3600k -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart media/yangi.mp4
```

## Katta video (500 MB va undan katta)

GitHub bitta faylni 100 MB'dan katta qabul qilmaydi, shuning uchun to'liq sifatli video tashqarida turadi. Saytda yengil prevyu qoladi, "Ko'rish" bosilganda esa pleyer katta videoni ochadi. Ishga `full` maydonini qo'shing:

```js
{ id: 'yangi', ..., video: 'media/yangi.mp4', poster: 'media/yangi.jpg', stills: S('yangi'), full: 'https://youtu.be/VIDEO_ID' },
```

`full` uchun uch xil havola ishlaydi:

| Qayerga yuklash | `full` misoli | Izoh |
| --- | --- | --- |
| YouTube (Unlisted) | `https://youtu.be/ID` yoki `https://www.youtube.com/watch?v=ID` | Bepul, hajm cheklovi amalda yo'q, internet tezligiga qarab sifat o'zi moslashadi. Eng oson yo'l. |
| Vimeo | `https://vimeo.com/123456789` | Reklamasiz, toza pleyer. Bepul tarifda hajm cheklangan. |
| Cloudflare R2, Bunny CDN va h.k. | `https://.../film.mp4` | Brendsiz, sayt pleyerida ochiladi. Faylni `-movflags +faststart` bilan saqlang. |

Agar tashqi fayl ochilmasa, pleyer avtomatik ravishda saytdagi prevyu videoga qaytadi.

## Rasmlar va litsenziyalar

- Saroy darvozalari (`assets/img/arch-*.webp`) va siyoh figuralar (`assets/img/fig-*.webp`) Figma AI'da generatsiya qilingan. Darvozalardagi eshik teshiklari shaffof qilib kesilgan, rangi siyoh-yashilga o'tkazilgan.
- AI logolari: [LobeHub Icons](https://github.com/lobehub/lobe-icons), MIT litsenziyasi (`assets/logos/NOTICE.md`). Logolar o'z egalarining tovar belgilari.
- [three.js](https://threejs.org) va [Lenis](https://github.com/darkroomengineering/lenis), MIT litsenziyasi.
