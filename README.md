# هفته‌نگار (Hafteh-Negar) — Weekly Habit Tracker

اپلیکیشن تک‌صفحه‌ای پیگیری عادت‌های هفتگی، پیاده‌سازی‌شده با **HTML معنایی، CSS (Flexbox و Grid) و Vanilla JavaScript** بر اساس مفاهیم **جلسات ۱ تا ۹** سایت `ws-slides.vercel.app`. بدون React، بدون Bundler و بدون Backend.

## ساختار فایل‌ها

- `index.html` — ساختار معنایی RTL فارسی (`lang="fa" dir="rtl"`) شامل `<header>`، `<main>`، `<section>`، `<article>`، `<form>`، `<ul>`/`<li>` و `<footer>`.
- `style.css` — طراحی آرام میز مطالعه با توکن‌های CSS (`:root`)، `box-sizing: border-box`، چیدمان Flexbox/Grid، مهرهای دایره‌ای بدون آیکون تیک (پرشده‌ی teal با حلقه‌ی روشن داخلی)، حلقه‌ی تمرکز کیبورد (`:focus-visible`) و ریسپانسیو برای موبایل (`<= 640px`).
- `app.js` — منطق برنامه با `'use strict'`، یک منبع حقیقت واحد (`habits`)، توابع خالص برای محاسبه‌ی درصد و زنجیره، Event Delegation روی لیست عادت‌ها، یک تابع مرکزی `render()` و ذخیره‌سازی اختیاری در `localStorage`.

## مدل داده و قواعد محاسبه

هر عادت به شکل زیر نگهداری می‌شود:

```js
{
  id: 'habit-walk',        // شناسه یکتا و پایدار
  title: 'پیاده‌روی ۲۰ دقیقه',
  checks: [true, true, false, true, true, true, false] // ۷ مقدار بولین
}
```

- **ترتیب روزهای هفته:** اندیس `0` تا `6` به ترتیب برابر با **شنبه تا جمعه** (`ش، ی، د، س، چ، پ، ج`) است. تبدیل از `Date.getDay()` با فرمول `(jsDay + 1) % 7` انجام می‌شود.
- **پیشرفت هر عادت:** `completion(checks) = Math.round((done / 7) * 100)`
- **پیشرفت کل هفته:** `Math.round((totalDone / (habits.length * 7)) * 100)`
- **تیک‌های امروز:** تعداد عادت‌هایی که برای اندیس امروز مقدار `true` دارند.
- **بهترین زنجیره (Best Streak):** طولانی‌ترین دنباله‌ی پیوسته‌ی `true` در آرایه‌ی `checks` هر یک از عادت‌های هفته‌ی جاری.

## انطباق با جلسات ۱ تا ۹

| جلسه | کاربرد در پروژه |
|---|---|
| **01** | اجرای کامل در مرورگر بدون درخواست اضافه به سرور |
| **02** | HTML5 معنایی، `<label>` دسترس‌پذیر، `aria-label`، `aria-pressed` و `role="progressbar"` |
| **03** | `box-sizing: border-box`، `:root` design tokens، سلسله‌مراتب تایپوگرافی و فاصله‌گذاری |
| **04** | Flexbox (هدر، فرم افزودن، هدر ردیف‌ها)، CSS Grid (کارت‌های آمار و ستون ۷ روز) و `@media (max-width: 640px)` |
| **05** | `const` به‌عنوان پیش‌فرض، `let` فقط برای `habits` و شمارنده‌ها، Template Literals و `<script defer>` |
| **06** | آرایه‌ای از آبجکت‌ها (`habits`)، کپی امن آرایه‌ها با spread (`[...habit.checks]`) و کنترل جریان تمیز |
| **07** | توابع خالص (`completion`، `countDone`، `longestStreak`، `computeStats`)، `createElement` + `textContent` به‌جای `innerHTML` ناامن |
| **08** | `addEventListener`، `preventDefault()` روی فرم، اعتبارسنجی ورودی خالی، **Event Delegation** با `closest()` و حلقه‌ی `render()` |
| **09** | `forEach`، `map`، `filter`، `find`، `reduce`، `dataset` (`data-id`، `data-day`، `data-action`) و رندر داینامیک کارت‌ها + حالت خالی |

## نحوه‌ی اجرا و بررسی

کافی است فایل `index.html` را مستقیم در مرورگر باز کنید (یا با یک سرور استاتیک ساده اجرا کنید). برای بررسی همگام‌بودن State و DOM در DevTools، می‌توانید کلید `localStorage.getItem('hafteh-negar:habits:v1')` را مشاهده کنید.
