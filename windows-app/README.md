# SHATRANJ-E MASAHIR — CHESS LEGENDS (Windows Desktop)

این پوشه محل پیاده‌سازی مستقل نسخهٔ ویندوز «شطرنج مشاهیر» است.

## قانون مهم
این برنامه از رابط ROYAL CHESS موبایل استفاده نمی‌کند. هیچ فایل HTML/CSS/JS رابط موبایل نباید به‌عنوان UI اصلی این برنامه بارگذاری یا در آن embed شود. فقط منطق شطرنج، ارتباط موتور، داده‌های تاریخیِ دارای مجوز و کدهای عمومیِ آزموده‌شده می‌توانند پس از بازبینی فنی reuse شوند.

## قابلیت‌های پیاده‌سازی‌شده در فاز فعلی
- رابط دسکتاپ مستقل، فارسی و راست‌به‌چپ
- تختهٔ تعاملی با قوانین استاندارد از کتابخانهٔ محلی chess.js
- حرکت‌های قانونی، قلعه، آن‌پاسان، ارتقای پیاده، کیش، مات و پات
- ساعت دوطرفه، بازگشت حرکت، چرخش تخته و خروجی PGN
- ارتباط UCI در فرایند اصلی Electron با مرز IPC محدود و امن
- دریافت نسخهٔ رسمی Stockfish 19 در CI، بررسی SHA-256، آزمون UCI و بسته‌بندی آفلاین
- همراه‌سازی مجوز GPL-3.0 و کد منبع متناظر Stockfish در بستهٔ توزیع

## ساخت در ویندوز
```powershell
cd windows-app
npm install
npm test
npm start
npm run dist:win
```

برای اجرای کامل هوش مصنوعی در ساخت محلی، فایل رسمی `stockfish.exe` باید در `engine/stockfish.exe` قرار گیرد. گردش‌کار CI آن را از انتشار رسمی دریافت و اعتبارسنجی می‌کند؛ برنامه در زمان اجرا به اینترنت متصل نمی‌شود.

## ساختار هدف
```
windows-app/
  main/       Electron main process + restricted preload bridge
  src/        Windows-first renderer, UI and bundled chess rules
  engine/     Stockfish binary staged during the verified build
  licenses/   Third-party license notices and corresponding source
  tests/      Chess rules regression tests
```

سند مبنای محصول: [docs/SHAHRE_MASHAHIR_WINDOWS_PRODUCT_BRIEF.md](../docs/SHAHRE_MASHAHIR_WINDOWS_PRODUCT_BRIEF.md)

## نکتهٔ وضعیت
این شاخه هنوز در حال توسعه است. باشگاه، آرشیو کامل، تحلیل عمیق، تالار مشاهیر تعاملی و مجموعهٔ بازی‌های تاریخی در فازهای بعدی تکمیل می‌شوند. تا پایان آزمون روی ویندوز واقعی، خروجی را نسخهٔ نهایی تلقی نکنید.
