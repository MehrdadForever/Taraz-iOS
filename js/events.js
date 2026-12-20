'use strict';

    /* =========================================================================
       ۳. پایگاه جامع و آفلاین مناسبت‌ها و رویدادها (ایران، جهان، روزهای جهانی، متغیر، ورزشی، تاریخی، شخصی)
       ========================================================================= */
    const CalendarEvents = {
      personalStorageKey: 'app_personal_events_v1',

      catMeta: {
        personal: { fa: 'شخصی', en: 'Personal', badge: 'bg-pink-50 dark:bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-200/70 dark:border-pink-500/30' },
        history: { fa: 'تاریخی و حوادث', en: 'History', badge: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-500/30' },
        sports: { fa: 'ورزشی', en: 'Sports', badge: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-500/30' },
        iran: { fa: 'ملی ایران', en: 'Iran', badge: 'bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-200/70 dark:border-teal-500/30' },
        global: { fa: 'جهانی', en: 'Global', badge: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200/70 dark:border-sky-500/30' },
        science: { fa: 'علم و فناوری', en: 'Science', badge: 'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200/70 dark:border-violet-500/30' },
        culture: { fa: 'فرهنگ و هنر', en: 'Culture', badge: 'bg-fuchsia-50 dark:bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-200/70 dark:border-fuchsia-500/30' },
        islamic: { fa: 'قمری', en: 'Islamic', badge: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-500/30' },
      },

      // توابع محاسبه دقیق رویدادهای متغیر سالانه (مثل شکرگزاری، بلک فرایدی، عید پاک، چهارشنبه‌سوری)
      // targetWd: 0=دوشنبه، 1=سه‌شنبه، 2=چهارشنبه، 3=پنج‌شنبه، 4=جمعه، 5=شنبه، 6=یک‌شنبه
      nthWeekdayOfMonth(gy, gm, targetWd, n) {
        const firstJdn = CalendarEngine.gregorianToJdn(gy, gm, 1);
        const firstWd = CalendarEngine.getWeekday(firstJdn).index;
        const offset = (targetWd - firstWd + 7) % 7;
        return firstJdn + offset + (n - 1) * 7;
      },

      lastWeekdayOfMonth(gy, gm, targetWd) {
        const days = CalendarEngine.daysInMonth('gregorian', gy, gm);
        const lastJdn = CalendarEngine.gregorianToJdn(gy, gm, days);
        const lastWd = CalendarEngine.getWeekday(lastJdn).index;
        const back = (lastWd - targetWd + 7) % 7;
        return lastJdn - back;
      },

      lastJalaliWeekday(jy, jm, targetWd) {
        const days = CalendarEngine.daysInMonth('jalali', jy, jm);
        const lastJdn = CalendarEngine.jalaliToJdn(jy, jm, days);
        const lastWd = CalendarEngine.getWeekday(lastJdn).index;
        const back = (lastWd - targetWd + 7) % 7;
        return lastJdn - back;
      },

      easterJdn(gy) {
        const a = gy % 19;
        const b = Math.floor(gy / 100);
        const c = gy % 100;
        const d = Math.floor(b / 4);
        const e = b % 4;
        const f = Math.floor((b + 8) / 25);
        const g = Math.floor((b - f + 1) / 3);
        const h = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4);
        const k = c % 4;
        const l = (32 + 2 * e + 2 * i - h - k) % 7;
        const m = Math.floor((a + 11 * h + 22 * l) / 451);
        const month = Math.floor((h + l - 7 * m + 114) / 31);
        const day = ((h + l - 7 * m + 114) % 31) + 1;
        return CalendarEngine.gregorianToJdn(gy, month, day);
      },

      chineseNewYearTable: {
        2015: [2, 19], 2016: [2, 8], 2017: [1, 28], 2018: [2, 16], 2019: [2, 5],
        2020: [1, 25], 2021: [2, 12], 2022: [2, 1], 2023: [1, 22], 2024: [2, 10],
        2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13],
        2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19],
        2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24],
        2040: [2, 12],
      },

      // رویدادهای متغیر سالانه (محاسبه خودکار برای هر سال)
      floatingEvents: [
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز شکرگزاری (آمریکا)',
          en: 'Thanksgiving Day (US)',
          kw: 'شکرگزاری تنکس گیوینگ thanksgiving turkey',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 11, 3, 4),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'جمعه سیاه (بلک فرایدی)',
          en: 'Black Friday',
          kw: 'بلک فرایدی جمعه سیاه حراج black friday',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 11, 3, 4) + 1,
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'دوشنبه سایبری (سایبر ماندی)',
          en: 'Cyber Monday',
          kw: 'سایبر ماندی حراج اینترنتی cyber monday',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 11, 3, 4) + 4,
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز شکرگزاری (کانادا)',
          en: 'Thanksgiving Day (Canada)',
          kw: 'شکرگزاری کانادا canada thanksgiving',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 10, 0, 2),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'عید پاک مسیحیان (ایستر)',
          en: 'Easter Sunday',
          kw: 'عید پاک ایستر easter',
          resolveJdn: (gy) => CalendarEvents.easterJdn(gy),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'جمعه نیک مسیحیان',
          en: 'Good Friday',
          kw: 'جمعه نیک good friday',
          resolveJdn: (gy) => CalendarEvents.easterJdn(gy) - 2,
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز جهانی مادر',
          en: "International Mother's Day",
          kw: 'روز مادر جهانی mothers day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 5, 6, 2),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز جهانی پدر',
          en: "International Father's Day",
          kw: 'روز پدر جهانی fathers day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 6, 6, 3),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'ساعت زمین (خاموشی جهانی)',
          en: 'Earth Hour',
          kw: 'ساعت زمین محیط زیست earth hour',
          resolveJdn: (gy) => CalendarEvents.lastWeekdayOfMonth(gy, 3, 5),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز جهانی لبخند',
          en: 'World Smile Day',
          kw: 'لبخند شادی world smile day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 10, 4, 1),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز جهانی بینایی',
          en: 'World Sight Day',
          kw: 'بینایی چشم world sight day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 10, 3, 2),
        },
        {
          cal: 'gregorian', cat: 'culture',
          fa: 'روز جهانی فلسفه',
          en: 'World Philosophy Day',
          kw: 'فلسفه world philosophy day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 11, 3, 3),
        },
        {
          cal: 'gregorian', cat: 'science',
          fa: 'روز جهانی برنامه‌نویس (روز ۲۵۶ سال)',
          en: "Programmers' Day (256th Day)",
          kw: 'برنامه نویس کدنویس programmers day',
          resolveJdn: (gy) => CalendarEngine.gregorianToJdn(gy, 1, 1) + 255,
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز مارتین لوتر کینگ',
          en: 'Martin Luther King Jr. Day',
          kw: 'مارتین لوتر کینگ mlk day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 1, 0, 3),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز یادبود (آمریکا)',
          en: 'Memorial Day (US)',
          kw: 'یادبود آمریکا memorial day',
          resolveJdn: (gy) => CalendarEvents.lastWeekdayOfMonth(gy, 5, 0),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'روز کارگر (آمریکا و کانادا)',
          en: 'Labor Day (US & Canada)',
          kw: 'روز کارگر آمریکا کانادا labor day',
          resolveJdn: (gy) => CalendarEvents.nthWeekdayOfMonth(gy, 9, 0, 1),
        },
        {
          cal: 'gregorian', cat: 'global',
          fa: 'آغاز سال نو چینی (جشن بهار)',
          en: 'Chinese / Lunar New Year',
          kw: 'سال نو چینی lunar new year chinese',
          resolveJdn: (gy) => {
            const pair = CalendarEvents.chineseNewYearTable[gy];
            return pair ? CalendarEngine.gregorianToJdn(gy, pair[0], pair[1]) : null;
          },
        },
        {
          cal: 'jalali', cat: 'iran',
          fa: 'جشن چهارشنبه‌سوری (شب آخرین چهارشنبه سال)',
          en: 'Chaharshanbe Suri (Persian Festival of Fire)',
          kw: 'چهارشنبه سوری آتش سه‌شنبه آخر سال chaharshanbe suri',
          resolveJdn: (jy) => CalendarEvents.lastJalaliWeekday(jy, 12, 2) - 1,
        },
      ],

      // رویدادهای ثابت سالانه (جامع: ایران، تمام روزهای جهانی سازمان ملل و مهم دنیا، علمی، فرهنگی و قمری)
      recurringEvents: [
        // --- ملی و فرهنگی ایران (شمسی) ---
        { cal: 'jalali', m: 1, d: 1, cat: 'iran', fa: 'جشن نوروز و آغاز سال نو خورشیدی', en: 'Nowruz - Persian New Year' },
        { cal: 'jalali', m: 1, d: 6, cat: 'iran', fa: 'روز امید و شادباش‌نویسی (زادروز زرتشت)', en: 'Zoroaster Birthday & Day of Hope' },
        { cal: 'jalali', m: 1, d: 12, cat: 'iran', fa: 'روز جمهوری اسلامی ایران', en: 'Islamic Republic Day' },
        { cal: 'jalali', m: 1, d: 13, cat: 'iran', fa: 'روز طبیعت (سیزده‌بدر)', en: 'Sizdah Bedar - Nature Day' },
        { cal: 'jalali', m: 1, d: 25, cat: 'culture', fa: 'روز بزرگداشت عطار نیشابوری', en: 'Attar of Nishapur Day' },
        { cal: 'jalali', m: 2, d: 1, cat: 'culture', fa: 'روز بزرگداشت سعدی شیرازی', en: 'Saadi Day' },
        { cal: 'jalali', m: 2, d: 3, cat: 'science', fa: 'روز بزرگداشت شیخ بهایی و روز معمار', en: 'Sheikh Bahai & Architects Day' },
        { cal: 'jalali', m: 2, d: 10, cat: 'iran', fa: 'روز ملی خلیج فارس', en: 'National Persian Gulf Day' },
        { cal: 'jalali', m: 2, d: 12, cat: 'iran', fa: 'روز معلم در ایران', en: 'Teachers Day in Iran' },
        { cal: 'jalali', m: 2, d: 25, cat: 'culture', fa: 'روز پاسداشت زبان فارسی و بزرگداشت فردوسی', en: 'Ferdowsi & Persian Language Day' },
        { cal: 'jalali', m: 2, d: 28, cat: 'culture', fa: 'روز بزرگداشت حکیم عمر خیام', en: 'Omar Khayyam Day' },
        { cal: 'jalali', m: 3, d: 1, cat: 'culture', fa: 'روز بزرگداشت ملاصدرا', en: 'Mulla Sadra Day' },
        { cal: 'jalali', m: 3, d: 3, cat: 'iran', fa: 'سالروز آزادسازی خرمشهر', en: 'Liberation of Khorramshahr' },
        { cal: 'jalali', m: 4, d: 10, cat: 'iran', fa: 'جشن تیرگان و روز صنعت و معدن', en: 'Tirgan Festival' },
        { cal: 'jalali', m: 4, d: 14, cat: 'culture', fa: 'روز قلم در ایران', en: 'Pen Day in Iran' },
        { cal: 'jalali', m: 5, d: 7, cat: 'iran', fa: 'جشن امردادگان', en: 'Amordadegan Festival' },
        { cal: 'jalali', m: 5, d: 14, cat: 'iran', fa: 'سالروز صدور فرمان مشروطیت', en: 'Persian Constitutional Revolution Day' },
        { cal: 'jalali', m: 5, d: 17, cat: 'culture', fa: 'روز خبرنگار در ایران', en: 'Journalist Day in Iran' },
        { cal: 'jalali', m: 6, d: 1, cat: 'science', fa: 'روز پزشک و بزرگداشت ابوعلی سینا', en: 'Avicenna & Doctors Day' },
        { cal: 'jalali', m: 6, d: 4, cat: 'iran', fa: 'روز کارمند در ایران', en: 'Employee Day in Iran' },
        { cal: 'jalali', m: 6, d: 5, cat: 'science', fa: 'روز داروساز و بزرگداشت زکریای رازی', en: 'Razi & Pharmacists Day' },
        { cal: 'jalali', m: 6, d: 13, cat: 'science', fa: 'روز بزرگداشت ابوریحان بیرونی', en: 'Al-Biruni Day' },
        { cal: 'jalali', m: 6, d: 21, cat: 'culture', fa: 'روز ملی سینما', en: 'Iran National Cinema Day' },
        { cal: 'jalali', m: 6, d: 27, cat: 'culture', fa: 'روز شعر و ادب فارسی (بزرگداشت شهریار)', en: 'Persian Poetry & Shahriar Day' },
        { cal: 'jalali', m: 7, d: 7, cat: 'iran', fa: 'روز آتش‌نشانی و ایمنی در ایران', en: 'Firefighters Day in Iran' },
        { cal: 'jalali', m: 7, d: 8, cat: 'culture', fa: 'روز بزرگداشت مولوی (مولانا)', en: 'Rumi Day' },
        { cal: 'jalali', m: 7, d: 16, cat: 'iran', fa: 'جشن مهرگان و روز ملی کودک', en: 'Mehregan Festival' },
        { cal: 'jalali', m: 7, d: 20, cat: 'culture', fa: 'روز بزرگداشت حافظ شیرازی', en: 'Hafez Day' },
        { cal: 'jalali', m: 8, d: 7, cat: 'iran', fa: 'روز بزرگداشت کوروش بزرگ', en: 'Cyrus the Great Day' },
        { cal: 'jalali', m: 8, d: 24, cat: 'culture', fa: 'روز کتاب، کتاب‌خوانی و کتابدار', en: 'Book & Reading Day in Iran' },
        { cal: 'jalali', m: 9, d: 16, cat: 'iran', fa: 'روز دانشجو در ایران', en: 'Student Day in Iran' },
        { cal: 'jalali', m: 9, d: 25, cat: 'science', fa: 'روز پژوهش در ایران', en: 'Research Day in Iran' },
        { cal: 'jalali', m: 9, d: 30, cat: 'iran', fa: 'شب یلدا (جشن چله)', en: 'Yalda Night - Winter Solstice' },
        { cal: 'jalali', m: 11, d: 10, cat: 'iran', fa: 'جشن سده', en: 'Sadeh Festival' },
        { cal: 'jalali', m: 11, d: 22, cat: 'iran', fa: 'پیروزی انقلاب اسلامی ایران', en: 'Victory of Islamic Revolution' },
        { cal: 'jalali', m: 11, d: 29, cat: 'iran', fa: 'جشن سپندارمذگان (روز عشق ایرانی)', en: 'Sepandarmazgan - Persian Day of Love' },
        { cal: 'jalali', m: 12, d: 5, cat: 'science', fa: 'روز مهندس و بزرگداشت خواجه نصیرالدین طوسی', en: 'Engineers Day in Iran' },
        { cal: 'jalali', m: 12, d: 15, cat: 'iran', fa: 'روز درختکاری در ایران', en: 'Tree Planting Day in Iran' },
        { cal: 'jalali', m: 12, d: 29, cat: 'iran', fa: 'روز ملی شدن صنعت نفت ایران', en: 'Oil Industry Nationalization Day' },

        // --- ژانویه (January) ---
        { cal: 'gregorian', m: 1, d: 1, cat: 'global', fa: 'آغاز سال نو میلادی', en: "New Year's Day" },
        { cal: 'gregorian', m: 1, d: 4, cat: 'global', fa: 'روز جهانی خط بریل', en: 'World Braille Day' },
        { cal: 'gregorian', m: 1, d: 24, cat: 'global', fa: 'روز جهانی آموزش', en: 'International Day of Education' },
        { cal: 'gregorian', m: 1, d: 26, cat: 'global', fa: 'روز جهانی گمرک و روز ملی استرالیا', en: 'International Customs Day & Australia Day' },
        { cal: 'gregorian', m: 1, d: 27, cat: 'global', fa: 'روز جهانی یادبود قربانیان هولوکاست', en: 'International Holocaust Remembrance Day' },
        { cal: 'gregorian', m: 1, d: 28, cat: 'science', fa: 'روز جهانی حریم خصوصی داده‌ها', en: 'Data Privacy Day' },

        // --- فوریه (February) ---
        { cal: 'gregorian', m: 2, d: 2, cat: 'global', fa: 'روز جهانی تالاب‌ها', en: 'World Wetlands Day' },
        { cal: 'gregorian', m: 2, d: 4, cat: 'global', fa: 'روز جهانی مبارزه با سرطان و برادری انسانی', en: 'World Cancer Day & Human Fraternity Day' },
        { cal: 'gregorian', m: 2, d: 10, cat: 'global', fa: 'روز جهانی حبوبات', en: 'World Pulses Day' },
        { cal: 'gregorian', m: 2, d: 11, cat: 'science', fa: 'روز جهانی زنان و دختران در علم', en: 'International Day of Women and Girls in Science' },
        { cal: 'gregorian', m: 2, d: 13, cat: 'culture', fa: 'روز جهانی رادیو', en: 'World Radio Day' },
        { cal: 'gregorian', m: 2, d: 14, cat: 'global', fa: 'روز ولنتاین (روز عشق)', en: "Valentine's Day" },
        { cal: 'gregorian', m: 2, d: 15, cat: 'global', fa: 'روز جهانی سرطان کودکان', en: 'International Childhood Cancer Day' },
        { cal: 'gregorian', m: 2, d: 20, cat: 'global', fa: 'روز جهانی عدالت اجتماعی', en: 'World Day of Social Justice' },
        { cal: 'gregorian', m: 2, d: 21, cat: 'culture', fa: 'روز جهانی زبان مادری', en: 'International Mother Language Day' },
        { cal: 'gregorian', m: 2, d: 22, cat: 'global', fa: 'روز جهانی تفکر', en: 'World Thinking Day' },
        { cal: 'gregorian', m: 2, d: 27, cat: 'global', fa: 'روز جهانی سازمان‌های مردم‌نهاد (NGO)', en: 'World NGO Day' },
        { cal: 'gregorian', m: 2, d: 28, cat: 'global', fa: 'روز جهانی بیماری‌های نادر', en: 'Rare Disease Day' },

        // --- مارس (March) ---
        { cal: 'gregorian', m: 3, d: 1, cat: 'global', fa: 'روز جهانی مقابله با تبعیض و دفاع غیرنظامی', en: 'Zero Discrimination Day' },
        { cal: 'gregorian', m: 3, d: 3, cat: 'global', fa: 'روز جهانی حیات‌وحش و روز جهانی شنوایی', en: 'World Wildlife Day & World Hearing Day' },
        { cal: 'gregorian', m: 3, d: 8, cat: 'global', fa: 'روز جهانی زن', en: "International Women's Day" },
        { cal: 'gregorian', m: 3, d: 14, cat: 'science', fa: 'روز جهانی عدد پی (Pi) و ریاضیات', en: 'Pi Day & International Day of Mathematics' },
        { cal: 'gregorian', m: 3, d: 15, cat: 'global', fa: 'روز جهانی حقوق مصرف‌کننده', en: 'World Consumer Rights Day' },
        { cal: 'gregorian', m: 3, d: 17, cat: 'culture', fa: 'روز سنت پاتریک', en: "St. Patrick's Day" },
        { cal: 'gregorian', m: 3, d: 18, cat: 'global', fa: 'روز جهانی بازیافت', en: 'Global Recycling Day' },
        { cal: 'gregorian', m: 3, d: 20, cat: 'global', fa: 'روز جهانی شادی و بهداشت دهان و دندان', en: 'International Day of Happiness' },
        { cal: 'gregorian', m: 3, d: 21, cat: 'culture', fa: 'روز جهانی شعر، جنگل‌ها، سندرم داون و نوروز جهانی', en: 'World Poetry, Forests & Down Syndrome Day' },
        { cal: 'gregorian', m: 3, d: 22, cat: 'global', fa: 'روز جهانی آب', en: 'World Water Day' },
        { cal: 'gregorian', m: 3, d: 23, cat: 'science', fa: 'روز جهانی هواشناسی', en: 'World Meteorological Day' },
        { cal: 'gregorian', m: 3, d: 24, cat: 'global', fa: 'روز جهانی مبارزه با سل', en: 'World Tuberculosis Day' },
        { cal: 'gregorian', m: 3, d: 27, cat: 'culture', fa: 'روز جهانی تئاتر', en: 'World Theatre Day' },
        { cal: 'gregorian', m: 3, d: 30, cat: 'global', fa: 'روز جهانی بدون زباله', en: 'International Day of Zero Waste' },

        // --- آوریل (April) ---
        { cal: 'gregorian', m: 4, d: 1, cat: 'global', fa: 'روز دروغ آوریل', en: "April Fools' Day" },
        { cal: 'gregorian', m: 4, d: 2, cat: 'global', fa: 'روز جهانی آگاهی از اوتیسم و روز جهانی کتاب کودک', en: 'World Autism Awareness & Children Book Day' },
        { cal: 'gregorian', m: 4, d: 6, cat: 'sports', fa: 'روز جهانی ورزش برای توسعه و صلح', en: 'International Day of Sport for Development and Peace' },
        { cal: 'gregorian', m: 4, d: 7, cat: 'global', fa: 'روز جهانی بهداشت و سلامت', en: 'World Health Day' },
        { cal: 'gregorian', m: 4, d: 10, cat: 'global', fa: 'روز جهانی خواهر و برادر', en: 'National & International Siblings Day' },
        { cal: 'gregorian', m: 4, d: 11, cat: 'global', fa: 'روز جهانی پارکینسون', en: "World Parkinson's Day" },
        { cal: 'gregorian', m: 4, d: 12, cat: 'science', fa: 'روز جهانی پرواز فضایی انسان', en: 'International Day of Human Space Flight' },
        { cal: 'gregorian', m: 4, d: 15, cat: 'culture', fa: 'روز جهانی هنر', en: 'World Art Day' },
        { cal: 'gregorian', m: 4, d: 16, cat: 'culture', fa: 'روز جهانی صدا', en: 'World Voice Day' },
        { cal: 'gregorian', m: 4, d: 17, cat: 'global', fa: 'روز جهانی هموفیلی', en: 'World Hemophilia Day' },
        { cal: 'gregorian', m: 4, d: 18, cat: 'culture', fa: 'روز جهانی بناها و محوطه‌های تاریخی', en: 'International Day for Monuments and Sites' },
        { cal: 'gregorian', m: 4, d: 21, cat: 'science', fa: 'روز جهانی خلاقیت و نوآوری', en: 'World Creativity and Innovation Day' },
        { cal: 'gregorian', m: 4, d: 22, cat: 'global', fa: 'روز جهانی زمین پاک', en: 'International Mother Earth Day' },
        { cal: 'gregorian', m: 4, d: 23, cat: 'culture', fa: 'روز جهانی کتاب و حق مؤلف', en: 'World Book and Copyright Day' },
        { cal: 'gregorian', m: 4, d: 25, cat: 'science', fa: 'روز جهانی مالاریا و روز جهانی DNA', en: 'World Malaria Day & World DNA Day' },
        { cal: 'gregorian', m: 4, d: 26, cat: 'global', fa: 'روز جهانی مالکیت فکری', en: 'World Intellectual Property Day' },
        { cal: 'gregorian', m: 4, d: 27, cat: 'culture', fa: 'روز جهانی طراحی گرافیک', en: 'World Design Day' },
        { cal: 'gregorian', m: 4, d: 28, cat: 'global', fa: 'روز جهانی ایمنی و بهداشت کار', en: 'World Day for Safety and Health at Work' },
        { cal: 'gregorian', m: 4, d: 29, cat: 'culture', fa: 'روز جهانی رقص', en: 'International Dance Day' },
        { cal: 'gregorian', m: 4, d: 30, cat: 'culture', fa: 'روز جهانی موسیقی جاز', en: 'International Jazz Day' },

        // --- مه (May) ---
        { cal: 'gregorian', m: 5, d: 1, cat: 'global', fa: 'روز جهانی کارگر', en: "International Workers' Day" },
        { cal: 'gregorian', m: 5, d: 3, cat: 'global', fa: 'روز جهانی آزادی مطبوعات', en: 'World Press Freedom Day' },
        { cal: 'gregorian', m: 5, d: 4, cat: 'global', fa: 'روز جهانی آتش‌نشان‌ها و روز جنگ ستارگان', en: "International Firefighters' Day & Star Wars Day" },
        { cal: 'gregorian', m: 5, d: 5, cat: 'global', fa: 'روز جهانی ماما و بهداشت دست', en: 'International Day of the Midwife' },
        { cal: 'gregorian', m: 5, d: 8, cat: 'global', fa: 'روز جهانی صلیب سرخ، هلال احمر و تالاسمی', en: 'World Red Cross & Thalassemia Day' },
        { cal: 'gregorian', m: 5, d: 12, cat: 'global', fa: 'روز جهانی پرستار', en: 'International Nurses Day' },
        { cal: 'gregorian', m: 5, d: 15, cat: 'global', fa: 'روز جهانی خانواده', en: 'International Day of Families' },
        { cal: 'gregorian', m: 5, d: 16, cat: 'science', fa: 'روز جهانی نور و همزیستی مسالمت‌آمیز', en: 'International Day of Light' },
        { cal: 'gregorian', m: 5, d: 17, cat: 'science', fa: 'روز جهانی ارتباطات، جامعه اطلاعاتی و فشار خون', en: 'World Telecommunication & Hypertension Day' },
        { cal: 'gregorian', m: 5, d: 18, cat: 'culture', fa: 'روز جهانی موزه', en: 'International Museum Day' },
        { cal: 'gregorian', m: 5, d: 20, cat: 'science', fa: 'روز جهانی زنبور عسل و روز جهانی مترولوژی (اندازه‌شناسی)', en: 'World Bee Day & World Metrology Day' },
        { cal: 'gregorian', m: 5, d: 21, cat: 'culture', fa: 'روز جهانی چای و تنوع فرهنگی', en: 'International Tea Day & Cultural Diversity Day' },
        { cal: 'gregorian', m: 5, d: 22, cat: 'global', fa: 'روز جهانی تنوع زیستی', en: 'International Day for Biological Diversity' },
        { cal: 'gregorian', m: 5, d: 25, cat: 'global', fa: 'روز جهانی تیروئید و روز آفریقا', en: 'World Thyroid Day & Africa Day' },
        { cal: 'gregorian', m: 5, d: 29, cat: 'global', fa: 'روز جهانی صلح‌بانان سازمان ملل و روز اورست', en: 'UN Peacekeepers Day & Everest Day' },
        { cal: 'gregorian', m: 5, d: 30, cat: 'global', fa: 'روز جهانی ام‌اس (MS)', en: 'World MS Day' },
        { cal: 'gregorian', m: 5, d: 31, cat: 'global', fa: 'روز جهانی بدون دخانیات', en: 'World No Tobacco Day' },

        // --- ژوئن (June) ---
        { cal: 'gregorian', m: 6, d: 1, cat: 'global', fa: 'روز جهانی والدین و روز جهانی شیر', en: 'Global Day of Parents & World Milk Day' },
        { cal: 'gregorian', m: 6, d: 3, cat: 'sports', fa: 'روز جهانی دوچرخه', en: 'World Bicycle Day' },
        { cal: 'gregorian', m: 6, d: 5, cat: 'global', fa: 'روز جهانی محیط زیست', en: 'World Environment Day' },
        { cal: 'gregorian', m: 6, d: 7, cat: 'global', fa: 'روز جهانی ایمنی غذا', en: 'World Food Safety Day' },
        { cal: 'gregorian', m: 6, d: 8, cat: 'global', fa: 'روز جهانی اقیانوس‌ها', en: 'World Oceans Day' },
        { cal: 'gregorian', m: 6, d: 12, cat: 'global', fa: 'روز جهانی مبارزه با کار کودک', en: 'World Day Against Child Labour' },
        { cal: 'gregorian', m: 6, d: 14, cat: 'global', fa: 'روز جهانی اهدای خون', en: 'World Blood Donor Day' },
        { cal: 'gregorian', m: 6, d: 15, cat: 'global', fa: 'روز جهانی باد و تکریم سالمندان', en: 'Global Wind Day' },
        { cal: 'gregorian', m: 6, d: 17, cat: 'global', fa: 'روز جهانی مقابله با بیابان‌زایی و خشکسالی', en: 'World Day to Combat Desertification' },
        { cal: 'gregorian', m: 6, d: 19, cat: 'global', fa: 'روز جونتینت (آزادی بردگان در آمریکا)', en: 'Juneteenth National Independence Day' },
        { cal: 'gregorian', m: 6, d: 20, cat: 'global', fa: 'روز جهانی پناهندگان', en: 'World Refugee Day' },
        { cal: 'gregorian', m: 6, d: 21, cat: 'culture', fa: 'روز جهانی موسیقی، یوگا و انقلاب تابستانی', en: 'World Music Day, Yoga Day & Summer Solstice' },
        { cal: 'gregorian', m: 6, d: 23, cat: 'sports', fa: 'روز جهانی المپیک و خدمات عمومی', en: 'Olympic Day & UN Public Service Day' },
        { cal: 'gregorian', m: 6, d: 26, cat: 'global', fa: 'روز جهانی مبارزه با مواد مخدر', en: 'International Day against Drug Abuse' },
        { cal: 'gregorian', m: 6, d: 27, cat: 'global', fa: 'روز جهانی کسب‌وکارهای کوچک و متوسط', en: 'Micro-, Small and Medium-sized Enterprises Day' },
        { cal: 'gregorian', m: 6, d: 30, cat: 'science', fa: 'روز جهانی سیارک‌ها و شبکه‌های اجتماعی', en: 'International Asteroid Day & Social Media Day' },

        // --- ژوئیه (July) ---
        { cal: 'gregorian', m: 7, d: 1, cat: 'global', fa: 'روز ملی کانادا', en: 'Canada Day' },
        { cal: 'gregorian', m: 7, d: 2, cat: 'sports', fa: 'روز جهانی خبرنگاران ورزشی', en: 'World Sports Journalists Day' },
        { cal: 'gregorian', m: 7, d: 4, cat: 'global', fa: 'روز استقلال آمریکا', en: 'Independence Day (US)' },
        { cal: 'gregorian', m: 7, d: 6, cat: 'global', fa: 'روز جهانی بوسه و روز جهانی تعاون', en: 'International Kissing Day' },
        { cal: 'gregorian', m: 7, d: 7, cat: 'culture', fa: 'روز جهانی شکلات', en: 'World Chocolate Day' },
        { cal: 'gregorian', m: 7, d: 11, cat: 'global', fa: 'روز جهانی جمعیت', en: 'World Population Day' },
        { cal: 'gregorian', m: 7, d: 12, cat: 'global', fa: 'روز جهانی ملاله', en: 'Malala Day' },
        { cal: 'gregorian', m: 7, d: 14, cat: 'global', fa: 'روز باستیل (روز ملی فرانسه)', en: 'Bastille Day (France)' },
        { cal: 'gregorian', m: 7, d: 15, cat: 'global', fa: 'روز جهانی مهارت‌های جوانان', en: 'World Youth Skills Day' },
        { cal: 'gregorian', m: 7, d: 17, cat: 'culture', fa: 'روز جهانی ایموجی و عدالت بین‌المللی', en: 'World Emoji Day & International Justice Day' },
        { cal: 'gregorian', m: 7, d: 18, cat: 'global', fa: 'روز جهانی نلسون ماندلا', en: 'Nelson Mandela International Day' },
        { cal: 'gregorian', m: 7, d: 20, cat: 'sports', fa: 'روز جهانی شطرنج و روز جهانی ماه', en: 'World Chess Day & International Moon Day' },
        { cal: 'gregorian', m: 7, d: 28, cat: 'global', fa: 'روز جهانی هپاتیت و حفاظت از طبیعت', en: 'World Hepatitis Day & Nature Conservation Day' },
        { cal: 'gregorian', m: 7, d: 29, cat: 'global', fa: 'روز جهانی ببر', en: 'International Tiger Day' },
        { cal: 'gregorian', m: 7, d: 30, cat: 'global', fa: 'روز جهانی دوستی', en: 'International Day of Friendship' },

        // --- اوت (August) ---
        { cal: 'gregorian', m: 8, d: 1, cat: 'science', fa: 'روز جهانی وب (World Wide Web)', en: 'World Wide Web Day' },
        { cal: 'gregorian', m: 8, d: 8, cat: 'global', fa: 'روز جهانی گربه', en: 'International Cat Day' },
        { cal: 'gregorian', m: 8, d: 9, cat: 'global', fa: 'روز جهانی بومیان جهان', en: "International Day of the World's Indigenous Peoples" },
        { cal: 'gregorian', m: 8, d: 10, cat: 'global', fa: 'روز جهانی شیر', en: 'World Lion Day' },
        { cal: 'gregorian', m: 8, d: 12, cat: 'global', fa: 'روز جهانی جوانان و روز جهانی فیل', en: 'International Youth Day & World Elephant Day' },
        { cal: 'gregorian', m: 8, d: 13, cat: 'global', fa: 'روز جهانی چپ‌دست‌ها', en: 'International Left-Handers Day' },
        { cal: 'gregorian', m: 8, d: 15, cat: 'global', fa: 'روز استقلال هند', en: 'Independence Day (India)' },
        { cal: 'gregorian', m: 8, d: 19, cat: 'culture', fa: 'روز جهانی عکاسی و روز جهانی بشردوستی', en: 'World Photography Day & Humanitarian Day' },
        { cal: 'gregorian', m: 8, d: 26, cat: 'global', fa: 'روز جهانی سگ', en: 'International Dog Day' },
        { cal: 'gregorian', m: 8, d: 29, cat: 'global', fa: 'روز جهانی مبارزه با آزمایش‌های هسته‌ای', en: 'International Day against Nuclear Tests' },

        // --- سپتامبر (September) ---
        { cal: 'gregorian', m: 9, d: 5, cat: 'global', fa: 'روز جهانی خیریه', en: 'International Day of Charity' },
        { cal: 'gregorian', m: 9, d: 7, cat: 'global', fa: 'روز جهانی هوای پاک برای آسمان آبی', en: 'International Day of Clean Air for Blue Skies' },
        { cal: 'gregorian', m: 9, d: 8, cat: 'global', fa: 'روز جهانی سوادآموزی و فیزیوتراپی', en: 'International Literacy Day & World PT Day' },
        { cal: 'gregorian', m: 9, d: 10, cat: 'global', fa: 'روز جهانی پیشگیری از خودکشی', en: 'World Suicide Prevention Day' },
        { cal: 'gregorian', m: 9, d: 15, cat: 'global', fa: 'روز جهانی دموکراسی', en: 'International Day of Democracy' },
        { cal: 'gregorian', m: 9, d: 16, cat: 'science', fa: 'روز جهانی حفاظت از لایه اوزون', en: 'International Day for the Preservation of the Ozone Layer' },
        { cal: 'gregorian', m: 9, d: 17, cat: 'global', fa: 'روز جهانی ایمنی بیمار', en: 'World Patient Safety Day' },
        { cal: 'gregorian', m: 9, d: 21, cat: 'global', fa: 'روز جهانی صلح و روز جهانی آلزایمر', en: 'International Day of Peace & World Alzheimer Day' },
        { cal: 'gregorian', m: 9, d: 22, cat: 'global', fa: 'روز جهانی بدون خودرو', en: 'World Car-Free Day' },
        { cal: 'gregorian', m: 9, d: 23, cat: 'global', fa: 'روز جهانی زبان‌های اشاره', en: 'International Day of Sign Languages' },
        { cal: 'gregorian', m: 9, d: 26, cat: 'global', fa: 'روز جهانی دریانوردی و زبان‌های اروپایی', en: 'World Maritime Day' },
        { cal: 'gregorian', m: 9, d: 27, cat: 'global', fa: 'روز جهانی گردشگری', en: 'World Tourism Day' },
        { cal: 'gregorian', m: 9, d: 28, cat: 'global', fa: 'روز جهانی هاری و دسترسی به اطلاعات', en: 'World Rabies Day & Access to Information Day' },
        { cal: 'gregorian', m: 9, d: 29, cat: 'global', fa: 'روز جهانی قلب و کاهش هدررفت غذا', en: 'World Heart Day' },
        { cal: 'gregorian', m: 9, d: 30, cat: 'culture', fa: 'روز جهانی ترجمه و روز جهانی پادکست', en: 'International Translation Day & Podcast Day' },

        // --- اکتبر (October) ---
        { cal: 'gregorian', m: 10, d: 1, cat: 'global', fa: 'روز جهانی قهوه، سالمندان، گیاه‌خواری و موسیقی', en: 'International Coffee, Older Persons & Vegetarian Day' },
        { cal: 'gregorian', m: 10, d: 2, cat: 'global', fa: 'روز جهانی بدون خشونت', en: 'International Day of Non-Violence' },
        { cal: 'gregorian', m: 10, d: 4, cat: 'global', fa: 'روز جهانی حیوانات و آغاز هفته جهانی فضا', en: 'World Animal Day & World Space Week' },
        { cal: 'gregorian', m: 10, d: 5, cat: 'global', fa: 'روز جهانی معلم', en: "World Teachers' Day" },
        { cal: 'gregorian', m: 10, d: 6, cat: 'global', fa: 'روز جهانی فلج مغزی', en: 'World Cerebral Palsy Day' },
        { cal: 'gregorian', m: 10, d: 9, cat: 'global', fa: 'روز جهانی پست', en: 'World Post Day' },
        { cal: 'gregorian', m: 10, d: 10, cat: 'global', fa: 'روز جهانی سلامت روان و بی‌خانمان‌ها', en: 'World Mental Health Day' },
        { cal: 'gregorian', m: 10, d: 11, cat: 'global', fa: 'روز جهانی دختران', en: 'International Day of the Girl Child' },
        { cal: 'gregorian', m: 10, d: 13, cat: 'global', fa: 'روز جهانی کاهش خطرات بلایای طبیعی', en: 'International Day for Disaster Risk Reduction' },
        { cal: 'gregorian', m: 10, d: 14, cat: 'science', fa: 'روز جهانی استاندارد', en: 'World Standards Day' },
        { cal: 'gregorian', m: 10, d: 15, cat: 'global', fa: 'روز جهانی عصای سفید و شستشوی دست‌ها', en: 'White Cane Safety Day & Handwashing Day' },
        { cal: 'gregorian', m: 10, d: 16, cat: 'global', fa: 'روز جهانی غذا و روز جهانی بیهوشی', en: 'World Food Day' },
        { cal: 'gregorian', m: 10, d: 17, cat: 'global', fa: 'روز جهانی ریشه‌کنی فقر', en: 'International Day for the Eradication of Poverty' },
        { cal: 'gregorian', m: 10, d: 20, cat: 'science', fa: 'روز جهانی آمار، پوکی استخوان و سرآشپزها', en: 'World Statistics, Osteoporosis & Chefs Day' },
        { cal: 'gregorian', m: 10, d: 24, cat: 'global', fa: 'روز سازمان ملل متحد و روز جهانی فلج اطفال', en: 'United Nations Day & World Polio Day' },
        { cal: 'gregorian', m: 10, d: 25, cat: 'culture', fa: 'روز جهانی هنرمندان و روز جهانی پاستا', en: 'International Artist Day & World Pasta Day' },
        { cal: 'gregorian', m: 10, d: 27, cat: 'culture', fa: 'روز جهانی میراث سمعی و بصری', en: 'World Day for Audiovisual Heritage' },
        { cal: 'gregorian', m: 10, d: 28, cat: 'culture', fa: 'روز جهانی انیمیشن', en: 'International Animation Day' },
        { cal: 'gregorian', m: 10, d: 29, cat: 'science', fa: 'روز جهانی سکته مغزی و روز جهانی اینترنت', en: 'World Stroke Day & International Internet Day' },
        { cal: 'gregorian', m: 10, d: 31, cat: 'culture', fa: 'جشن هالووین و روز جهانی شهرها', en: 'Halloween & World Cities Day' },

        // --- نوامبر (November) ---
        { cal: 'gregorian', m: 11, d: 1, cat: 'global', fa: 'روز جهانی وگان', en: 'World Vegan Day' },
        { cal: 'gregorian', m: 11, d: 5, cat: 'science', fa: 'روز جهانی آگاهی از سونامی', en: 'World Tsunami Awareness Day' },
        { cal: 'gregorian', m: 11, d: 8, cat: 'science', fa: 'روز جهانی رادیولوژی و شهرسازی', en: 'World Radiography & Urbanism Day' },
        { cal: 'gregorian', m: 11, d: 10, cat: 'science', fa: 'روز جهانی علم در خدمت صلح و توسعه و روز حسابداری', en: 'World Science Day & Accounting Day' },
        { cal: 'gregorian', m: 11, d: 11, cat: 'global', fa: 'روز یادبود (آتش‌بس جنگ جهانی اول) و روز مجردها', en: "Remembrance Day & Singles' Day" },
        { cal: 'gregorian', m: 11, d: 12, cat: 'global', fa: 'روز جهانی ذات‌الریه', en: 'World Pneumonia Day' },
        { cal: 'gregorian', m: 11, d: 13, cat: 'global', fa: 'روز جهانی مهربانی', en: 'World Kindness Day' },
        { cal: 'gregorian', m: 11, d: 14, cat: 'global', fa: 'روز جهانی دیابت', en: 'World Diabetes Day' },
        { cal: 'gregorian', m: 11, d: 16, cat: 'global', fa: 'روز جهانی مدارا (تسامح)', en: 'International Day for Tolerance' },
        { cal: 'gregorian', m: 11, d: 17, cat: 'global', fa: 'روز جهانی دانشجویان و نوزادان نارس', en: "International Students' Day & Prematurity Day" },
        { cal: 'gregorian', m: 11, d: 19, cat: 'global', fa: 'روز جهانی مرد و روز جهانی بهداشت سرویس‌ها', en: "International Men's Day & World Toilet Day" },
        { cal: 'gregorian', m: 11, d: 20, cat: 'global', fa: 'روز جهانی کودک', en: "World Children's Day" },
        { cal: 'gregorian', m: 11, d: 21, cat: 'culture', fa: 'روز جهانی تلویزیون و روز جهانی سلام', en: 'World Television Day & World Hello Day' },
        { cal: 'gregorian', m: 11, d: 25, cat: 'global', fa: 'روز جهانی منع خشونت علیه زنان', en: 'Elimination of Violence against Women Day' },
        { cal: 'gregorian', m: 11, d: 26, cat: 'global', fa: 'روز جهانی درخت زیتون و حمل‌ونقل پایدار', en: 'World Olive Tree & Sustainable Transport Day' },
        { cal: 'gregorian', m: 11, d: 29, cat: 'global', fa: 'روز جهانی همبستگی با مردم فلسطین', en: 'Solidarity with Palestinian People Day' },
        { cal: 'gregorian', m: 11, d: 30, cat: 'science', fa: 'روز جهانی امنیت سایبری (کامپیوتر)', en: 'International Computer Security Day' },

        // --- دسامبر (December) ---
        { cal: 'gregorian', m: 12, d: 1, cat: 'global', fa: 'روز جهانی ایدز', en: 'World AIDS Day' },
        { cal: 'gregorian', m: 12, d: 2, cat: 'global', fa: 'روز جهانی لغو برده‌داری', en: 'International Day for the Abolition of Slavery' },
        { cal: 'gregorian', m: 12, d: 3, cat: 'global', fa: 'روز جهانی افراد دارای معلولیت', en: 'International Day of Persons with Disabilities' },
        { cal: 'gregorian', m: 12, d: 4, cat: 'global', fa: 'روز جهانی بانک‌ها و روز جهانی یوزپلنگ', en: 'International Day of Banks & Cheetah Day' },
        { cal: 'gregorian', m: 12, d: 5, cat: 'global', fa: 'روز جهانی داوطلبان و روز جهانی خاک', en: 'International Volunteer Day & World Soil Day' },
        { cal: 'gregorian', m: 12, d: 7, cat: 'science', fa: 'روز جهانی هواپیمایی کشوری', en: 'International Civil Aviation Day' },
        { cal: 'gregorian', m: 12, d: 9, cat: 'global', fa: 'روز جهانی مبارزه با فساد', en: 'International Anti-Corruption Day' },
        { cal: 'gregorian', m: 12, d: 10, cat: 'global', fa: 'روز جهانی حقوق بشر', en: 'Human Rights Day' },
        { cal: 'gregorian', m: 12, d: 11, cat: 'global', fa: 'روز جهانی کوهستان و سالروز تأسیس یونیسف', en: 'International Mountain Day & UNICEF Day' },
        { cal: 'gregorian', m: 12, d: 12, cat: 'global', fa: 'روز جهانی پوشش همگانی سلامت', en: 'International Universal Health Coverage Day' },
        { cal: 'gregorian', m: 12, d: 18, cat: 'global', fa: 'روز جهانی مهاجران و روز جهانی زبان عربی', en: 'International Migrants Day & Arabic Language Day' },
        { cal: 'gregorian', m: 12, d: 20, cat: 'global', fa: 'روز جهانی همبستگی انسانی', en: 'International Human Solidarity Day' },
        { cal: 'gregorian', m: 12, d: 21, cat: 'science', fa: 'انقلاب زمستانی و روز جهانی بسکتبال', en: 'Winter Solstice & World Basketball Day' },
        { cal: 'gregorian', m: 12, d: 24, cat: 'global', fa: 'شب کریسمس', en: 'Christmas Eve' },
        { cal: 'gregorian', m: 12, d: 25, cat: 'global', fa: 'کریسمس (میلاد حضرت عیسی مسیح)', en: 'Christmas Day' },
        { cal: 'gregorian', m: 12, d: 26, cat: 'global', fa: 'باکسینگ دی (روز جعبه‌ها)', en: 'Boxing Day' },
        { cal: 'gregorian', m: 12, d: 31, cat: 'global', fa: 'شب سال نو میلادی', en: "New Year's Eve" },

        // --- مناسبت‌های قمری ---
        { cal: 'islamic', m: 1, d: 1, cat: 'islamic', fa: 'آغاز سال نو هجری قمری', en: 'Islamic New Year' },
        { cal: 'islamic', m: 1, d: 9, cat: 'islamic', fa: 'تاسوعای حسینی', en: 'Tasua' },
        { cal: 'islamic', m: 1, d: 10, cat: 'islamic', fa: 'عاشورای حسینی', en: 'Ashura' },
        { cal: 'islamic', m: 2, d: 20, cat: 'islamic', fa: 'اربعین حسینی', en: 'Arbaeen' },
        { cal: 'islamic', m: 2, d: 28, cat: 'islamic', fa: 'رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)', en: 'Passing of Prophet Muhammad (PBUH)' },
        { cal: 'islamic', m: 2, d: 30, cat: 'islamic', fa: 'شهادت امام رضا (ع)', en: 'Martyrdom of Imam Reza' },
        { cal: 'islamic', m: 3, d: 17, cat: 'islamic', fa: 'میلاد پیامبر اکرم (ص) و امام جعفر صادق (ع)', en: 'Mawlid al-Nabi' },
        { cal: 'islamic', m: 6, d: 20, cat: 'islamic', fa: 'ولادت حضرت فاطمه (س) و روز مادر در ایران', en: 'Fatimah al-Zahra Birthday & Mothers Day in Iran' },
        { cal: 'islamic', m: 7, d: 13, cat: 'islamic', fa: 'ولادت امام علی (ع) و روز پدر در ایران', en: 'Imam Ali Birthday & Fathers Day in Iran' },
        { cal: 'islamic', m: 7, d: 27, cat: 'islamic', fa: 'عید مبعث پیامبر اکرم (ص)', en: 'Mabath' },
        { cal: 'islamic', m: 8, d: 15, cat: 'islamic', fa: 'نیمه شعبان', en: 'Mid-Shaban' },
        { cal: 'islamic', m: 9, d: 1, cat: 'islamic', fa: 'آغاز ماه مبارک رمضان', en: 'Start of Ramadan' },
        { cal: 'islamic', m: 9, d: 21, cat: 'islamic', fa: 'شهادت امام علی (ع) و شب قدر', en: 'Martyrdom of Imam Ali & Laylat al-Qadr' },
        { cal: 'islamic', m: 10, d: 1, cat: 'islamic', fa: 'عید سعید فطر', en: 'Eid al-Fitr' },
        { cal: 'islamic', m: 12, d: 10, cat: 'islamic', fa: 'عید سعید قربان', en: 'Eid al-Adha' },
        { cal: 'islamic', m: 12, d: 18, cat: 'islamic', fa: 'عید سعید غدیر خم', en: 'Eid al-Ghadir' },
      ],

      // رویدادهای دارای سال دقیق (ورزشی ۱۹۹۶ تا ۲۰۳۲ + تاریخی، زلزله‌ها و حوادث)
      datedEvents: [
        // --- المپیک‌های تابستانی ۱۹۹۶ تا ۲۰۳۲ ---
        { cal: 'gregorian', y: 1996, m: 7, d: 19, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۱۹۹۶ آتلانتا', en: '1996 Atlanta Summer Olympics Opening' },
        { cal: 'gregorian', y: 2000, m: 9, d: 15, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۰۰ سیدنی', en: '2000 Sydney Summer Olympics Opening' },
        { cal: 'gregorian', y: 2004, m: 8, d: 13, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۰۴ آتن', en: '2004 Athens Summer Olympics Opening' },
        { cal: 'gregorian', y: 2008, m: 8, d: 8, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۰۸ پکن', en: '2008 Beijing Summer Olympics Opening' },
        { cal: 'gregorian', y: 2012, m: 7, d: 27, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۱۲ لندن', en: '2012 London Summer Olympics Opening' },
        { cal: 'gregorian', y: 2016, m: 8, d: 5, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۱۶ ریو', en: '2016 Rio Summer Olympics Opening' },
        { cal: 'gregorian', y: 2021, m: 7, d: 23, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۲۰ توکیو', en: '2020 Tokyo Summer Olympics Opening' },
        { cal: 'gregorian', y: 2024, m: 7, d: 26, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۲۴ پاریس', en: '2024 Paris Summer Olympics Opening' },
        { cal: 'gregorian', y: 2028, m: 7, d: 14, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۲۸ لس‌آنجلس', en: '2028 Los Angeles Summer Olympics Opening' },
        { cal: 'gregorian', y: 2032, m: 7, d: 23, cat: 'sports', fa: 'افتتاحیه المپیک تابستانی ۲۰۳۲ بریزبن', en: '2032 Brisbane Summer Olympics Opening' },

        // --- المپیک‌های زمستانی ۱۹۹۸ تا ۲۰۳۰ ---
        { cal: 'gregorian', y: 1998, m: 2, d: 7, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۱۹۹۸ ناگانو', en: '1998 Nagano Winter Olympics Opening' },
        { cal: 'gregorian', y: 2002, m: 2, d: 8, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۰۲ سالت‌لیک‌سیتی', en: '2002 Salt Lake City Winter Olympics Opening' },
        { cal: 'gregorian', y: 2006, m: 2, d: 10, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۰۶ تورین', en: '2006 Turin Winter Olympics Opening' },
        { cal: 'gregorian', y: 2010, m: 2, d: 12, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۱۰ ونکوور', en: '2010 Vancouver Winter Olympics Opening' },
        { cal: 'gregorian', y: 2014, m: 2, d: 7, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۱۴ سوچی', en: '2014 Sochi Winter Olympics Opening' },
        { cal: 'gregorian', y: 2018, m: 2, d: 9, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۱۸ پیونگ‌چانگ', en: '2018 PyeongChang Winter Olympics Opening' },
        { cal: 'gregorian', y: 2022, m: 2, d: 4, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۲۲ پکن', en: '2022 Beijing Winter Olympics Opening' },
        { cal: 'gregorian', y: 2026, m: 2, d: 6, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۲۶ میلان-کورتینا', en: '2026 Milano Cortina Winter Olympics Opening' },
        { cal: 'gregorian', y: 2030, m: 2, d: 1, cat: 'sports', fa: 'افتتاحیه المپیک زمستانی ۲۰۳۰ آلپ فرانسه', en: '2030 French Alps Winter Olympics Opening' },

        // --- جام‌های جهانی فوتبال ۱۹۹۸ تا ۲۰۳۰ ---
        { cal: 'gregorian', y: 1998, m: 6, d: 10, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۱۹۹۸ فرانسه', en: '1998 FIFA World Cup Opening (France)' },
        { cal: 'gregorian', y: 1998, m: 7, d: 12, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۱۹۹۸ فرانسه', en: '1998 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2002, m: 5, d: 31, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۰۲ کره و ژاپن', en: '2002 FIFA World Cup Opening (Korea/Japan)' },
        { cal: 'gregorian', y: 2002, m: 6, d: 30, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۰۲', en: '2002 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2006, m: 6, d: 9, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۰۶ آلمان', en: '2006 FIFA World Cup Opening (Germany)' },
        { cal: 'gregorian', y: 2006, m: 7, d: 9, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۰۶', en: '2006 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2010, m: 6, d: 11, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۱۰ آفریقای جنوبی', en: '2010 FIFA World Cup Opening (South Africa)' },
        { cal: 'gregorian', y: 2010, m: 7, d: 11, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۱۰', en: '2010 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2014, m: 6, d: 12, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۱۴ برزیل', en: '2014 FIFA World Cup Opening (Brazil)' },
        { cal: 'gregorian', y: 2014, m: 7, d: 13, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۱۴', en: '2014 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2018, m: 6, d: 14, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۱۸ روسیه', en: '2018 FIFA World Cup Opening (Russia)' },
        { cal: 'gregorian', y: 2018, m: 7, d: 15, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۱۸', en: '2018 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2022, m: 11, d: 20, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۲۲ قطر', en: '2022 FIFA World Cup Opening (Qatar)' },
        { cal: 'gregorian', y: 2022, m: 12, d: 18, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۲۲ قطر', en: '2022 FIFA World Cup Final' },
        { cal: 'gregorian', y: 2026, m: 6, d: 11, cat: 'sports', fa: 'افتتاحیه جام جهانی فوتبال ۲۰۲۶ آمریکا، کانادا و مکزیک', en: '2026 FIFA World Cup Opening' },
        { cal: 'gregorian', y: 2026, m: 7, d: 19, cat: 'sports', fa: 'فینال جام جهانی فوتبال ۲۰۲۶', en: '2026 FIFA World Cup Final' },

        // --- جام ملت‌های اروپا (یورو ۱۹۹۶ تا ۲۰۲۸) ---
        { cal: 'gregorian', y: 1996, m: 6, d: 8, cat: 'sports', fa: 'افتتاحیه یورو ۱۹۹۶ انگلیس', en: 'UEFA Euro 1996 Opening' },
        { cal: 'gregorian', y: 2000, m: 6, d: 10, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۰۰ بلژیک و هلند', en: 'UEFA Euro 2000 Opening' },
        { cal: 'gregorian', y: 2004, m: 6, d: 12, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۰۴ پرتغال', en: 'UEFA Euro 2004 Opening' },
        { cal: 'gregorian', y: 2008, m: 6, d: 7, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۰۸ اتریش و سوئیس', en: 'UEFA Euro 2008 Opening' },
        { cal: 'gregorian', y: 2012, m: 6, d: 8, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۱۲ لهستان و اوکراین', en: 'UEFA Euro 2012 Opening' },
        { cal: 'gregorian', y: 2016, m: 6, d: 10, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۱۶ فرانسه', en: 'UEFA Euro 2016 Opening' },
        { cal: 'gregorian', y: 2021, m: 6, d: 11, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۲۰ اروپا', en: 'UEFA Euro 2020 Opening' },
        { cal: 'gregorian', y: 2024, m: 6, d: 14, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۲۴ آلمان', en: 'UEFA Euro 2024 Opening' },
        { cal: 'gregorian', y: 2028, m: 6, d: 9, cat: 'sports', fa: 'افتتاحیه یورو ۲۰۲۸ بریتانیا و ایرلند', en: 'UEFA Euro 2028 Opening' },

        // --- رویدادهای تاریخی، تراژدیک و حوادث ایران و جهان ---
        { cal: 'gregorian', y: 1912, m: 4, d: 15, cat: 'history', fa: 'غرق شدن کشتی تایتانیک', en: 'Sinking of RMS Titanic' },
        { cal: 'gregorian', y: 1914, m: 7, d: 28, cat: 'history', fa: 'آغاز جنگ جهانی اول', en: 'Start of World War I' },
        { cal: 'gregorian', y: 1918, m: 11, d: 11, cat: 'history', fa: 'پایان جنگ جهانی اول', en: 'End of World War I (Armistice Day)' },
        { cal: 'gregorian', y: 1939, m: 9, d: 1, cat: 'history', fa: 'آغاز جنگ جهانی دوم', en: 'Start of World War II' },
        { cal: 'gregorian', y: 1945, m: 8, d: 6, cat: 'history', fa: 'بمباران اتمی هیروشیما', en: 'Atomic Bombing of Hiroshima' },
        { cal: 'gregorian', y: 1945, m: 8, d: 9, cat: 'history', fa: 'بمباران اتمی ناگاساکی', en: 'Atomic Bombing of Nagasaki' },
        { cal: 'gregorian', y: 1945, m: 9, d: 2, cat: 'history', fa: 'پایان جنگ جهانی دوم', en: 'End of World War II' },
        { cal: 'gregorian', y: 1960, m: 5, d: 22, cat: 'history', fa: 'زلزله بزرگ والدیویا شیلی (۹.۵ ریشتر)', en: '1960 Great Chilean Earthquake (9.5M)' },
        { cal: 'gregorian', y: 1962, m: 9, d: 1, cat: 'history', fa: 'زلزله بزرگ بوئین‌زهرا قزوین', en: '1962 Buin Zahra Earthquake (Iran)' },
        { cal: 'gregorian', y: 1969, m: 7, d: 20, cat: 'science', fa: 'فرود آپولو ۱۱ و نخستین قدم انسان بر ماه', en: 'Apollo 11 Moon Landing' },
        { cal: 'gregorian', y: 1978, m: 9, d: 16, cat: 'history', fa: 'زلزله بزرگ طبس', en: '1978 Tabas Earthquake (Iran)' },
        { cal: 'gregorian', y: 1980, m: 9, d: 22, cat: 'history', fa: 'آغاز جنگ ایران و عراق', en: 'Start of Iran-Iraq War' },
        { cal: 'gregorian', y: 1986, m: 4, d: 26, cat: 'history', fa: 'فاجعه هسته‌ای چرنوبیل', en: 'Chernobyl Nuclear Disaster' },
        { cal: 'gregorian', y: 1988, m: 7, d: 3, cat: 'history', fa: 'سرنگونی پرواز ۶۵۵ ایران‌ایر', en: 'Iran Air Flight 655 Tragedy' },
        { cal: 'gregorian', y: 1988, m: 8, d: 20, cat: 'history', fa: 'پایان جنگ ایران و عراق (آتش‌بس)', en: 'End of Iran-Iraq War' },
        { cal: 'gregorian', y: 1989, m: 11, d: 9, cat: 'history', fa: 'فروپاشی دیوار برلین', en: 'Fall of the Berlin Wall' },
        { cal: 'gregorian', y: 1990, m: 6, d: 21, cat: 'history', fa: 'زلزله بزرگ رودبار و منجیل', en: '1990 Manjil-Rudbar Earthquake (Iran)' },
        { cal: 'gregorian', y: 1991, m: 12, d: 26, cat: 'history', fa: 'فروپاشی اتحاد جماهیر شوروی', en: 'Dissolution of the Soviet Union' },
        { cal: 'gregorian', y: 2001, m: 9, d: 11, cat: 'history', fa: 'حملات ۱۱ سپتامبر در آمریکا', en: 'September 11 Attacks' },
        { cal: 'gregorian', y: 2003, m: 12, d: 26, cat: 'history', fa: 'زلزله ویرانگر بم (۵ دی ۱۳۸۲)', en: '2003 Bam Earthquake (Iran)' },
        { cal: 'gregorian', y: 2004, m: 12, d: 26, cat: 'history', fa: 'زلزله و سونامی اقیانوس هند', en: '2004 Indian Ocean Earthquake & Tsunami' },
        { cal: 'gregorian', y: 2010, m: 1, d: 12, cat: 'history', fa: 'زلزله ویرانگر هائیتی', en: '2010 Haiti Earthquake' },
        { cal: 'gregorian', y: 2011, m: 3, d: 11, cat: 'history', fa: 'زلزله، سونامی و حادثه فوکوشیما ژاپن', en: '2011 Tohoku Earthquake & Fukushima' },
        { cal: 'gregorian', y: 2012, m: 8, d: 11, cat: 'history', fa: 'زلزله اهر و ورزقان آذربایجان شرقی', en: '2012 East Azerbaijan Earthquakes (Iran)' },
        { cal: 'gregorian', y: 2017, m: 1, d: 19, cat: 'history', fa: 'آتش‌سوزی و فروریختن ساختمان پلاسکو تهران', en: 'Plasco Building Collapse (Tehran)' },
        { cal: 'gregorian', y: 2017, m: 11, d: 12, cat: 'history', fa: 'زلزله بزرگ کرمانشاه و سرپل ذهاب', en: '2017 Kermanshah Earthquake (Iran)' },
        { cal: 'gregorian', y: 2018, m: 1, d: 14, cat: 'history', fa: 'غرق شدن نفتکش سانچی', en: 'Sanchi Oil Tanker Disaster' },
        { cal: 'gregorian', y: 2020, m: 1, d: 8, cat: 'history', fa: 'فاجعه سقوط پرواز PS752 اوکراین', en: 'Ukraine International Airlines Flight 752' },
        { cal: 'gregorian', y: 2020, m: 3, d: 11, cat: 'history', fa: 'اعلام همه‌گیری جهانی کووید-۱۹ (کرونا)', en: 'WHO Declares COVID-19 Pandemic' },
        { cal: 'gregorian', y: 2020, m: 8, d: 4, cat: 'history', fa: 'انفجار مهیب بندر بیروت', en: '2020 Beirut Port Explosion' },
        { cal: 'gregorian', y: 2022, m: 5, d: 23, cat: 'history', fa: 'فروریختن ساختمان متروپل آبادان', en: 'Metropol Building Collapse (Abadan)' },
        { cal: 'gregorian', y: 2023, m: 1, d: 28, cat: 'history', fa: 'زلزله خوی آذربایجان غربی', en: '2023 Khoy Earthquake (Iran)' },
        { cal: 'gregorian', y: 2023, m: 2, d: 6, cat: 'history', fa: 'زلزله بزرگ ترکیه و سوریه', en: '2023 Turkey-Syria Earthquakes' },
      ],

      getPersonalEvents() {
        try {
          const raw = localStorage.getItem(this.personalStorageKey);
          const list = raw ? JSON.parse(raw) : [];
          return Array.isArray(list) ? list : [];
        } catch (e) {
          return [];
        }
      },

      addPersonalEvent({ title, cal, day, month, year }) {
        const list = this.getPersonalEvents();
        const item = {
          id: 'pe_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          cal: cal === 'gregorian' ? 'gregorian' : 'jalali',
          y: year ? Number(year) : null,
          m: Number(month),
          d: Number(day),
          cat: 'personal',
          fa: title.trim(),
          en: 'Personal Reminder',
        };
        list.unshift(item);
        try {
          localStorage.setItem(this.personalStorageKey, JSON.stringify(list));
        } catch (e) {}
        return item;
      },

      deletePersonalEvent(id) {
        const list = this.getPersonalEvents().filter((x) => x.id !== id);
        try {
          localStorage.setItem(this.personalStorageKey, JSON.stringify(list));
        } catch (e) {}
      },

      getEventsForJdn(jdn) {
        const j = CalendarEngine.jdnToJalali(jdn);
        const g = CalendarEngine.jdnToGregorian(jdn);
        const i = CalendarEngine.jdnToIslamic(jdn);
        const matches = [];

        const check = (ev) => {
          const ref = ev.cal === 'jalali' ? j : ev.cal === 'gregorian' ? g : i;
          if (ref.month === ev.m && ref.day === ev.d) {
            if (!ev.y || ev.y === ref.year) matches.push(ev);
          }
        };

        this.getPersonalEvents().forEach(check);
        this.datedEvents.forEach(check);
        this.floatingEvents.forEach((ev) => {
          const refYear = ev.cal === 'jalali' ? j.year : g.year;
          const evJdn = ev.resolveJdn(refYear);
          if (evJdn && evJdn === jdn) matches.push(ev);
        });
        this.recurringEvents.forEach(check);
        return matches;
      },

      resolveEventJdn(ev, refJdn) {
        const cal = ev.cal || 'gregorian';
        const refDate = CalendarEngine.fromJdn(cal, refJdn);
        if (typeof ev.resolveJdn === 'function') {
          return ev.resolveJdn(refDate.year);
        }
        const y = ev.y || refDate.year;
        const maxD = CalendarEngine.daysInMonth(cal, y, ev.m);
        return CalendarEngine.toJdn(cal, y, ev.m, Math.min(ev.d, maxD));
      },

      getThisWeekEvents() {
        const todayJdn = CalendarEngine.getTodayJdn();
        const wd = CalendarEngine.getWeekday(todayJdn).index; // 0=Mon..5=Sat,6=Sun
        const daysSinceSaturday = (wd - 5 + 7) % 7;
        const startJdn = todayJdn - daysSinceSaturday;
        const results = [];
        for (let offset = 0; offset < 7; offset++) {
          const jdn = startJdn + offset;
          const evs = this.getEventsForJdn(jdn);
          evs.forEach((ev) => {
            results.push({ ...ev, jdn, isToday: jdn === todayJdn });
          });
        }
        return results;
      },

      search(query, category = 'all') {
        const todayJdn = CalendarEngine.getTodayJdn();
        const all = [
          ...this.getPersonalEvents(),
          ...this.datedEvents,
          ...this.floatingEvents,
          ...this.recurringEvents,
        ];

        const filteredByCat = category === 'all' ? all : all.filter((e) => e.cat === category);
        const normQuery = Utils.normalizeSearch(query);

        if (!normQuery) {
          if (category === 'all') {
            return { items: this.getThisWeekEvents(), mode: 'week', usedFuzzy: false };
          }
          const mapped = filteredByCat
            .map((ev) => {
              const jdn = this.resolveEventJdn(ev, todayJdn);
              return jdn ? { ...ev, jdn, isToday: jdn === todayJdn } : null;
            })
            .filter(Boolean);
          mapped.sort((a, b) => Math.abs(a.jdn - todayJdn) - Math.abs(b.jdn - todayJdn));
          return { items: mapped.slice(0, 60), mode: 'cat', usedFuzzy: false };
        }

        const tokens = normQuery.split(' ').filter(Boolean);
        let usedFuzzy = false;
        const scored = [];

        filteredByCat.forEach((ev) => {
          const jdn = this.resolveEventJdn(ev, todayJdn);
          if (!jdn) return;
          const jDate = CalendarEngine.jdnToJalali(jdn);
          const gDate = CalendarEngine.jdnToGregorian(jdn);
          const catInfo = this.catMeta[ev.cat] || { fa: '', en: '' };
          const haystack = Utils.normalizeSearch(
            `${ev.fa} ${ev.en} ${ev.kw || ''} ${ev.y || ''} ${jDate.year} ${gDate.year} ` +
            `${CalendarEngine.monthNames.jalali.fa[jDate.month - 1]} ${CalendarEngine.monthNames.gregorian.fa[gDate.month - 1]} ` +
            `${CalendarEngine.monthNames.gregorian.en[gDate.month - 1]} ${catInfo.fa} ${catInfo.en}`
          );
          const words = haystack.split(' ').filter(Boolean);

          let totalScore = 0;
          let evFuzzy = false;
          let ok = true;
          for (let t = 0; t < tokens.length; t++) {
            const res = Utils.matchTokenFuzzy(tokens[t], haystack, words);
            if (!res.matched) { ok = false; break; }
            if (res.fuzzy) evFuzzy = true;
            totalScore += res.score;
          }

          if (ok) {
            if (evFuzzy) usedFuzzy = true;
            scored.push({ ...ev, jdn, isToday: jdn === todayJdn, score: totalScore });
          }
        });

        scored.sort((a, b) => a.score - b.score || Math.abs(a.jdn - todayJdn) - Math.abs(b.jdn - todayJdn));
        return { items: scored.slice(0, 80), mode: 'search', usedFuzzy };
      },
    };
