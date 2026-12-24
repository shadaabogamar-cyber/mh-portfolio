# MH Intro

`MH-Intro-16x9.mp4`: 48.75 ث، 1920×1080، 60 فريماً، ‎-14 LUFS.

`source/` فيلم مكتوب بالكود لمهارة `motion-reel` (كل فريم دالة في الزمن). النصوص والألوان والتوقيت في `film.js`، والموسيقى في `audio/score.py`.
لإعادة الرندر: استخرج فريمات المقاطع أولاً بـ `sh motion/mh-intro/source/extract_clips.sh` من جذر المستودع، (ومشاهد فلكس تحتاج الملف الأصلي: `FLEXE=path`)، ثم شغّل `score.py` و`sfx.mjs` و`render.mjs` و`mix.mjs`.

## الأوترو والموسيقى

- `MH-Outro-16x9.mp4`: تحريك الشعار لوحده (4 ث)، بنفس آلية تحريك لوقو مباشر للمزادات.
- `source-outro/`: ملفات الأوترو. انسخ معها `index.html` و`logo.js` و`lib` و`fonts` و`assets` من `source/`.
- `source/audio/score_dark.py`: الموسيقى المستخدمة حالياً (أصلية، طابع شرقي داكن). `score.py` هي النسخة الحماسية السابقة.
