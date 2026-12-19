# SHATRANJ-E MASHAHIR — CHESS LEGENDS (Windows Desktop)

این پوشه محل پیاده‌سازی مستقل نسخهٔ ویندوز «شطرنج مشاهیر» است.

## قانون مهم
این برنامه از رابط ROYAL CHESS موبایل استفاده نمی‌کند. هیچ فایل HTML/CSS/JS رابط موبایل نباید به‌عنوان UI اصلی این برنامه بارگذاری یا در آن embed شود. فقط منطق شطرنج، ارتباط موتور، داده‌های تاریخیِ دارای مجوز و کدهای عمومیِ آزموده‌شده می‌توانند پس از بازبینی فنی reuse شوند.

## هدف فاز اول
ساخت یک برنامهٔ Electron مستقل با:
- صفحهٔ خانهٔ اختصاصی Windows-first
- پوستهٔ طراحی زمردی/طلایی و پنل‌های دسکتاپ
- صفحهٔ بازی با تختهٔ بزرگ و پنل‌های اطلاعات
- Stockfish محلی و آفلاین
- ذخیرهٔ محلی بازی‌ها
- خروجی Portable و Installer برای Windows x64

## ساختار هدف

```
windows-app/
  package.json
  main/
    main.cjs
    preload.cjs
  src/
    index.html
    app/
    components/
    screens/
    styles/
    assets/
  engine/
  data/
  tests/
  README.md
```

این ساختار هدف است؛ فایل‌ها باید به‌تدریج همراه با پیاده‌سازی و آزمون واقعی ایجاد شوند، نه اینکه صرفاً برای پرکردن پوشه ساخته شوند.

سند مبنای محصول: [docs/SHAHRE_MASHAHIR_WINDOWS_PRODUCT_BRIEF.md](../docs/SHAHRE_MASHAHIR_WINDOWS_PRODUCT_BRIEF.md)
