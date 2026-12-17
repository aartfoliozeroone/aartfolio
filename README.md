# ARTFOLIO

Abdulhamid — AI video rejissyor va grafik dizayner. Portfolio sayti.

Sayt: https://aartfoliozeroone.github.io/aartfolio/

## Bo'limlar

1. **Kirish (loader)**: 映 kanjisi qizil bilan to'ladi, "Ovoz bilan" yoki "Ovozsiz" kirish.
2. **Bosh sahifa**: katta sarlavha bloklarda, showreel oynasi, pastda ABDULHAMID so'zi.
3. **Men haqimda** (Saki uslubida): qorong'i panel bosh sahifa ustiga chiqadi, portret kursorga qarab buriladi (WebGL chuqurlik xaritasi), matn so'zma-so'z ochiladi.
4. **AI'dan so'rang**: siyoh bilan chizilgan figuralar, boshlari AI logolari. Hover qilinganda logo o'z rangiga kiradi, bosilganda o'sha AI ochiladi.
5. **Ishlar**: fotorealistik saroy darvozasi → oy-darvoza → qizil ustunli yo'lak orqali sho'ng'ish, keyin qorong'i spiral ichida ishlar (Three.js).
6. **Xizmatlar**, **Jarayon**, **Paketlar**, **Aloqa** (Toshkent vaqti bilan jonli soat).

Tillar: o'zbek, ingliz, rus (`?lang=en`). Ovoz Web Audio'da generatsiya qilinadi (fayl yuklanmaydi), balandligini slayder bilan o'zgartirish mumkin.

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
| `src/look.js` | "Men haqimda" portreti: kursorga qaraydigan WebGL effekt |
| `src/sound.js` | Generativ ovoz effektlari va fon |

Ranglar (`site.css` boshida): qog'oz `#ebeae3`, siyoh `#0e0e0f`, qizil (shu) `#e2412a`.

## Yangi ish qo'shish

`src/data.js` dagi `WORKS` ro'yxatiga qator qo'shing:

```js
{ id: 'yangi', t: { uz: 'Nomi', en: 'Title', ru: 'Название' }, cat: 'ai', dur: 20, video: 'media/fayl.mp4', poster: 'media/fayl.jpg' },
```

`cat`: `ai`, `motion` yoki `smd`. Keyin `npm run build`.

## Rasmlar va litsenziyalar

- Saroy darvozalari (`assets/img/arch-*.webp`) va siyoh figuralar (`assets/img/fig-*.webp`) Figma AI'da generatsiya qilingan. Darvozalardagi eshik teshiklari shaffof qilib kesilgan.
- AI logolari: [LobeHub Icons](https://github.com/lobehub/lobe-icons), MIT litsenziyasi (`assets/logos/NOTICE.md`). Logolar o'z egalarining tovar belgilari.
- [three.js](https://threejs.org) va [Lenis](https://github.com/darkroomengineering/lenis), MIT litsenziyasi.
