# فيديو التكريم (3D)

جولة ثلاثية الأبعاد بالأسماء، 1920×1080، 30 فريم، مع موسيقى ومؤثرات أصلية.

## التعديل
كل النصوص والألوان في `content.json`:
- `school` / `title` / `subtitle`: الافتتاح
- `students`: الاسم الأول والأخير والصفة. أضف أو احذف، والطول يتغيّر تلقائياً (4 ثوانٍ لكل اسم + 31 ثانية)
- `teacher` / `principal`، `wallTitle`، `finale`
- `colors`: السجادة والعناوين واللوحات

الشعار: استبدل `logo.png` (أو احذفه لفيديو بدون شعار).

## البناء
    ./build.sh                          # الفيديو كامل ← out/final.mp4
    SHAPE=vertical ./build.sh           # نسخة طولية 1080×1920 ← out/final-vertical.mp4
    MUSIC=/path/song.mp3 ./build.sh     # موسيقى من عندك (بحقوقها)، والمؤثرات تبقى متزامنة
    MUSIC_START=0.9                     # من أي ثانية يبدأ النشيد
    SKIP_RENDER=1 ./build.sh            # تغيير الصوت أو الشعار فقط، بدون رندر
    node render.mjs stills 5,17,61 out/stills 1920   # لقطات سريعة للمراجعة

الرندر يعيد استخدام الأجزاء الجاهزة إذا توقف، ويبدأ من جديد إذا تغيّر المحتوى أو الكود.

الملفات: `src/timeline.js` التوقيت، `src/kit.js` العناصر، `src/main.js` المشهد والكاميرا، `audio.py` الصوت.
الخط: Baloo Bhaijaan 2 (رخصة SIL OFL في `fonts/LICENSE`).
