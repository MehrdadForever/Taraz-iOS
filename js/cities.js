'use strict';

    /* =========================================================================
       ۴. پایگاه آفلاین شهرهای جهان برای ساعت جهانی
       ========================================================================= */
    const WorldCities = [
      // ۸ شهر محبوب پیش‌فرض
      { id: 'Asia/Tehran', fa: 'تهران', en: 'Tehran', countryFa: 'ایران', countryEn: 'Iran', flag: 'ir', offset: 3.5, popular: true },
      { id: 'Asia/Dubai', fa: 'دبی', en: 'Dubai', countryFa: 'امارات', countryEn: 'UAE', flag: 'ae', offset: 4, popular: true },
      { id: 'Europe/Istanbul', fa: 'استانبول', en: 'Istanbul', countryFa: 'ترکیه', countryEn: 'Turkey', flag: 'tr', offset: 3, popular: true },
      { id: 'Europe/London', fa: 'لندن', en: 'London', countryFa: 'انگلیس', countryEn: 'United Kingdom', flag: 'gb', offset: 0, popular: true },
      { id: 'Europe/Berlin', fa: 'برلین', en: 'Berlin', countryFa: 'آلمان', countryEn: 'Germany', flag: 'de', offset: 1, popular: true },
      { id: 'America/New_York', fa: 'نیویورک', en: 'New York', countryFa: 'آمریکا', countryEn: 'United States', flag: 'us', offset: -5, popular: true },
      { id: 'America/Toronto', fa: 'تورنتو', en: 'Toronto', countryFa: 'کانادا', countryEn: 'Canada', flag: 'ca', offset: -5, popular: true },
      { id: 'Asia/Tokyo', fa: 'توکیو', en: 'Tokyo', countryFa: 'ژاپن', countryEn: 'Japan', flag: 'jp', offset: 9, popular: true },
      { id: 'Australia/Sydney', fa: 'سیدنی', en: 'Sydney', countryFa: 'استرالیا', countryEn: 'Australia', flag: 'au', offset: 11, popular: true },

      // سایر شهرهای مهم خاورمیانه و آسیا
      { id: 'Asia/Qatar', fa: 'دوحه', en: 'Doha', countryFa: 'قطر', countryEn: 'Qatar', flag: 'qa', offset: 3 },
      { id: 'Asia/Riyadh', fa: 'ریاض', en: 'Riyadh', countryFa: 'عربستان', countryEn: 'Saudi Arabia', flag: 'sa', offset: 3 },
      { id: 'Asia/Baghdad', fa: 'بغداد', en: 'Baghdad', countryFa: 'عراق', countryEn: 'Iraq', flag: 'iq', offset: 3 },
      { id: 'Asia/Kuwait', fa: 'کویت', en: 'Kuwait City', countryFa: 'کویت', countryEn: 'Kuwait', flag: 'kw', offset: 3 },
      { id: 'Asia/Muscat', fa: 'مسقط', en: 'Muscat', countryFa: 'عمان', countryEn: 'Oman', flag: 'om', offset: 4 },
      { id: 'Asia/Baku', fa: 'باکو', en: 'Baku', countryFa: 'آذربایجان', countryEn: 'Azerbaijan', flag: 'az', offset: 4 },
      { id: 'Asia/Yerevan', fa: 'ایروان', en: 'Yerevan', countryFa: 'ارمنستان', countryEn: 'Armenia', flag: 'am', offset: 4 },
      { id: 'Asia/Tbilisi', fa: 'تفلیس', en: 'Tbilisi', countryFa: 'گرجستان', countryEn: 'Georgia', flag: 'ge', offset: 4 },
      { id: 'Asia/Kabul', fa: 'کابل', en: 'Kabul', countryFa: 'افغانستان', countryEn: 'Afghanistan', flag: 'af', offset: 4.5 },
      { id: 'Asia/Karachi', fa: 'کراچی', en: 'Karachi', countryFa: 'پاکستان', countryEn: 'Pakistan', flag: 'pk', offset: 5 },
      { id: 'Asia/Kolkata', fa: 'دهلی نو', en: 'New Delhi', countryFa: 'هند', countryEn: 'India', flag: 'in', offset: 5.5 },
      { id: 'Asia/Bangkok', fa: 'بانکوک', en: 'Bangkok', countryFa: 'تایلند', countryEn: 'Thailand', flag: 'th', offset: 7 },
      { id: 'Asia/Jakarta', fa: 'جاکارتا', en: 'Jakarta', countryFa: 'اندونزی', countryEn: 'Indonesia', flag: 'id', offset: 7 },
      { id: 'Asia/Kuala_Lumpur', fa: 'کوالالامپور', en: 'Kuala Lumpur', countryFa: 'مالزی', countryEn: 'Malaysia', flag: 'my', offset: 8 },
      { id: 'Asia/Singapore', fa: 'سنگاپور', en: 'Singapore', countryFa: 'سنگاپور', countryEn: 'Singapore', flag: 'sg', offset: 8 },
      { id: 'Asia/Shanghai', fa: 'پکن / شانگهای', en: 'Beijing', countryFa: 'چین', countryEn: 'China', flag: 'cn', offset: 8 },
      { id: 'Asia/Hong_Kong', fa: 'هنگ‌کنگ', en: 'Hong Kong', countryFa: 'هنگ‌کنگ', countryEn: 'Hong Kong', flag: 'hk', offset: 8 },
      { id: 'Asia/Seoul', fa: 'سئول', en: 'Seoul', countryFa: 'کره جنوبی', countryEn: 'South Korea', flag: 'kr', offset: 9 },
      { id: 'Asia/Manila', fa: 'مانیل', en: 'Manila', countryFa: 'فیلیپین', countryEn: 'Philippines', flag: 'ph', offset: 8 },
      { id: 'Asia/Beirut', fa: 'بیروت', en: 'Beirut', countryFa: 'لبنان', countryEn: 'Lebanon', flag: 'lb', offset: 2 },

      // اروپا
      { id: 'Europe/Paris', fa: 'پاریس', en: 'Paris', countryFa: 'فرانسه', countryEn: 'France', flag: 'fr', offset: 1 },
      { id: 'Europe/Madrid', fa: 'مادرید', en: 'Madrid', countryFa: 'اسپانیا', countryEn: 'Spain', flag: 'es', offset: 1 },
      { id: 'Europe/Rome', fa: 'رم', en: 'Rome', countryFa: 'ایتالیا', countryEn: 'Italy', flag: 'it', offset: 1 },
      { id: 'Europe/Amsterdam', fa: 'آمستردام', en: 'Amsterdam', countryFa: 'هلند', countryEn: 'Netherlands', flag: 'nl', offset: 1 },
      { id: 'Europe/Brussels', fa: 'بروکسل', en: 'Brussels', countryFa: 'بلژیک', countryEn: 'Belgium', flag: 'be', offset: 1 },
      { id: 'Europe/Zurich', fa: 'زوریخ', en: 'Zurich', countryFa: 'سوئیس', countryEn: 'Switzerland', flag: 'ch', offset: 1 },
      { id: 'Europe/Vienna', fa: 'وین', en: 'Vienna', countryFa: 'اتریش', countryEn: 'Austria', flag: 'at', offset: 1 },
      { id: 'Europe/Stockholm', fa: 'استکهلم', en: 'Stockholm', countryFa: 'سوئد', countryEn: 'Sweden', flag: 'se', offset: 1 },
      { id: 'Europe/Oslo', fa: 'اسلو', en: 'Oslo', countryFa: 'نروژ', countryEn: 'Norway', flag: 'no', offset: 1 },
      { id: 'Europe/Copenhagen', fa: 'کپنهاگ', en: 'Copenhagen', countryFa: 'دانمارک', countryEn: 'Denmark', flag: 'dk', offset: 1 },
      { id: 'Europe/Warsaw', fa: 'ورشو', en: 'Warsaw', countryFa: 'لهستان', countryEn: 'Poland', flag: 'pl', offset: 1 },
      { id: 'Europe/Prague', fa: 'پراگ', en: 'Prague', countryFa: 'چک', countryEn: 'Czechia', flag: 'cz', offset: 1 },
      { id: 'Europe/Lisbon', fa: 'لیسبون', en: 'Lisbon', countryFa: 'پرتغال', countryEn: 'Portugal', flag: 'pt', offset: 0 },
      { id: 'Europe/Dublin', fa: 'دوبلین', en: 'Dublin', countryFa: 'ایرلند', countryEn: 'Ireland', flag: 'ie', offset: 0 },
      { id: 'Europe/Athens', fa: 'آتن', en: 'Athens', countryFa: 'یونان', countryEn: 'Greece', flag: 'gr', offset: 2 },
      { id: 'Europe/Helsinki', fa: 'هلسینکی', en: 'Helsinki', countryFa: 'فنلاند', countryEn: 'Finland', flag: 'fi', offset: 2 },
      { id: 'Europe/Kyiv', fa: 'کی‌یف', en: 'Kyiv', countryFa: 'اوکراین', countryEn: 'Ukraine', flag: 'ua', offset: 2 },
      { id: 'Europe/Moscow', fa: 'مسکو', en: 'Moscow', countryFa: 'روسیه', countryEn: 'Russia', flag: 'ru', offset: 3 },

      // آمریکای شمالی و جنوبی
      { id: 'America/Los_Angeles', fa: 'لس‌آنجلس', en: 'Los Angeles', countryFa: 'آمریکا', countryEn: 'United States', flag: 'us', offset: -8 },
      { id: 'America/Chicago', fa: 'شیکاگو', en: 'Chicago', countryFa: 'آمریکا', countryEn: 'United States', flag: 'us', offset: -6 },
      { id: 'America/Vancouver', fa: 'ونکوور', en: 'Vancouver', countryFa: 'کانادا', countryEn: 'Canada', flag: 'ca', offset: -8 },
      { id: 'America/Mexico_City', fa: 'مکزیکوسیتی', en: 'Mexico City', countryFa: 'مکزیک', countryEn: 'Mexico', flag: 'mx', offset: -6 },
      { id: 'America/Sao_Paulo', fa: 'سائوپائولو', en: 'Sao Paulo', countryFa: 'برزیل', countryEn: 'Brazil', flag: 'br', offset: -3 },
      { id: 'America/Buenos_Aires', fa: 'بوئنوس‌آیرس', en: 'Buenos Aires', countryFa: 'آرژانتین', countryEn: 'Argentina', flag: 'ar', offset: -3 },
      { id: 'America/Santiago', fa: 'سانتیاگو', en: 'Santiago', countryFa: 'شیلی', countryEn: 'Chile', flag: 'cl', offset: -3 },
      { id: 'America/Bogota', fa: 'بوگوتا', en: 'Bogota', countryFa: 'کلمبیا', countryEn: 'Colombia', flag: 'co', offset: -5 },

      // آفریقا و اقیانوسیه
      { id: 'Africa/Cairo', fa: 'قاهره', en: 'Cairo', countryFa: 'مصر', countryEn: 'Egypt', flag: 'eg', offset: 2 },
      { id: 'Africa/Johannesburg', fa: 'ژوهانسبورگ', en: 'Johannesburg', countryFa: 'آفریقای جنوبی', countryEn: 'South Africa', flag: 'za', offset: 2 },
      { id: 'Africa/Casablanca', fa: 'کازابلانکا', en: 'Casablanca', countryFa: 'مراکش', countryEn: 'Morocco', flag: 'ma', offset: 1 },
      { id: 'Africa/Lagos', fa: 'لاگوس', en: 'Lagos', countryFa: 'نیجریه', countryEn: 'Nigeria', flag: 'ng', offset: 1 },
      { id: 'Africa/Nairobi', fa: 'نایروبی', en: 'Nairobi', countryFa: 'کنیا', countryEn: 'Kenya', flag: 'ke', offset: 3 },
      { id: 'Australia/Melbourne', fa: 'ملبورن', en: 'Melbourne', countryFa: 'استرالیا', countryEn: 'Australia', flag: 'au', offset: 11 },
      { id: 'Pacific/Auckland', fa: 'اوکلند', en: 'Auckland', countryFa: 'نیوزیلند', countryEn: 'New Zealand', flag: 'nz', offset: 13 },
    ];
