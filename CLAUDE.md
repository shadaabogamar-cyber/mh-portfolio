# mh-portfolio

الموقع المنشور هو فولدر `site/` (شوف `netlify.toml`).

## أدوات الفيديو

### التسطيب

الجهاز السحابي بيتمسح بعد الخمول، فشغّل السكربت في أول كل جلسة محتاجة الأدوات. آمن يتشغل أكتر من مرة، وبيتخطى الموجود:

```bash
bash video-tools/install.sh
```

لأداة واحدة أو أكتر: `install.sh hyperframes whisper remotion yt-dlp` (اكتب اللي محتاجه بس).

السكربت معمول لـ Linux (بيئة Claude السحابية) ومحتاج: Node 22.19+، Python/pip، FFmpeg، git، cmake، ومترجم C++.

### الاستخدام

| المهمة | الأمر |
|---|---|
| مشروع HyperFrames جديد | `hyperframes init my-video --non-interactive --skip-skills` |
| فيديو طولي (ريلز) | زوّد `--resolution portrait` |
| فحص ثم رندر | `hyperframes check` ثم `hyperframes render --output out.mp4` |
| تفريغ عربي | `hyperframes transcribe video.mp4 --engine whisper --model small --language ar` |
| معاينة Remotion | `cd /home/user/remotion-studio && npm run studio` |
| رندر Remotion | `cd /home/user/remotion-studio && npm run render` |
| تحميل فيديو | `yt-dlp "URL"` |

اعمل مشاريع الفيديو بره `site/`، لأنه الفولدر اللي بيتنشر.

### ملاحظات

- **Whisper:** الموديل `small` متعدد اللغات. الموديلات اللي آخرها `.en` إنجليزي بس. دقة العربي لسه ما اتجربتش.
- **الشبكة:** تنزيل موديل Whisper محتاج `huggingface.co` و`us.aws.cdn.hf.co` مسموحين في إعدادات البيئة.
- **yt-dlp مع يوتيوب:** يوتيوب رفض التحميل من الجهاز السحابي برسالة "Sign in to confirm you're not a bot". الحل: المستخدم يحمّل الفيديو على جهازه أو يرفعه في المحادثة.
- **Remotion:** رخصتها مجانية للأفراد والشركات الصغيرة، والشركات الأكبر محتاجة رخصة مدفوعة.
