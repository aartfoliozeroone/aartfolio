#!/bin/bash
# Har bir ish videosidan 3 ta kadr oladi (ishlar spirali uchun):
#   bash scripts/stills.sh            -> assets/img/stills/<id>-1..3.webp
# Talab: ffmpeg. Yangi ish qo'shgandan keyin qayta ishga tushiring.
cd "$(dirname "$0")/.." || exit 1
mkdir -p assets/img/stills
node --input-type=module -e "import('./src/data.js').then(m => m.WORKS.forEach(w => console.log(w.id + ' ' + w.video)))" 2>/dev/null |
while read -r id video; do
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video") || continue
  n=1
  for frac in 0.22 0.5 0.78; do
    t=$(awk "BEGIN{print $dur*$frac}")
    ffmpeg -v error -y -ss "$t" -i "$video" -frames:v 1 \
      -vf "crop='min(iw,ih*16/9)':'min(ih,iw*9/16)',scale=480:270" \
      -c:v libwebp -quality 72 "assets/img/stills/$id-$n.webp" </dev/null
    n=$((n + 1))
  done
  echo "$id"
done
