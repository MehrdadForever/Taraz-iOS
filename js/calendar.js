'use strict';

    /* =========================================================================
       ۲. موتور تبدیل تقویم‌ها (شمسی، میلادی، قمری) - الگوریتم دقیق JDN
       ========================================================================= */
    const CalendarEngine = {
      hijriOffset: 0,

      monthNames: {
        jalali: {
          fa: ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'],
          en: ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'],
        },
        gregorian: {
          fa: ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'],
          en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        },
        islamic: {
          fa: ['محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الثانی', 'جمادی‌الاول', 'جمادی‌الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذیقعده', 'ذیحجه'],
          en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'],
        },
      },

      weekdayNames: {
        fa: ['دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه', 'یک‌شنبه'],
        en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      },

      div(a, b) {
        return Math.trunc(a / b);
      },

      mod(a, b) {
        return a - Math.trunc(a / b) * b;
      },

      // الگوریتم دقیق کبیسه‌گیری تقویم جلالی (بردبار / بیرشک)
      jalCal(jy) {
        const breaks = [
          -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
          1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
        ];
        const gy = jy + 621;
        let leapJ = -14;
        let jp = breaks[0];
        let jump = 0;

        for (let i = 1; i < breaks.length; i++) {
          const jm = breaks[i];
          jump = jm - jp;
          if (jy < jm) break;
          leapJ += this.div(jump, 33) * 8 + this.div(this.mod(jump, 33), 4);
          jp = jm;
        }
        let n = jy - jp;
        leapJ += this.div(n, 33) * 8 + this.div(this.mod(n, 33) + 3, 4);
        if (this.mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

        const leapG = this.div(gy, 4) - this.div((this.div(gy, 100) + 1) * 3, 4) - 150;
        const march = 20 + leapJ - leapG;

        if (jump - n < 6) n = n - jump + this.div(jump + 4, 33) * 33;
        let leap = this.mod(this.mod(n + 1, 33) - 1, 4);
        if (leap === -1) leap = 4;

        return { leap, gy, march };
      },

      isJalaliLeap(jy) {
        return this.jalCal(jy).leap === 0;
      },

      isGregorianLeap(gy) {
        return (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
      },

      isIslamicLeap(iy) {
        return ((11 * iy + 14) % 30) < 11;
      },

      gregorianToJdn(gy, gm, gd) {
        const d =
          this.div((gy + this.div(gm - 8, 6) + 100100) * 1461, 4) +
          this.div(153 * this.mod(gm + 9, 12) + 2, 5) +
          gd -
          34840408;
        return d - this.div(this.div(gy + 100100 + this.div(gm - 8, 6), 100) * 3, 4) + 752;
      },

      jdnToGregorian(jdn) {
        let j = 4 * jdn + 139361631;
        j = j + this.div(this.div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
        const i = this.div(this.mod(j, 1461), 4) * 5 + 308;
        const gd = this.div(this.mod(i, 153), 5) + 1;
        const gm = this.mod(this.div(i, 153), 12) + 1;
        const gy = this.div(j, 1461) - 100100 + this.div(8 - gm, 6);
        return { year: gy, month: gm, day: gd };
      },

      jalaliToJdn(jy, jm, jd) {
        const r = this.jalCal(jy);
        return this.gregorianToJdn(r.gy, 3, r.march) + (jm - 1) * 31 - this.div(jm, 7) * (jm - 7) + jd - 1;
      },

      jdnToJalali(jdn) {
        const g = this.jdnToGregorian(jdn);
        let jy = g.year - 621;
        let r = this.jalCal(jy);
        let jdn1f = this.gregorianToJdn(r.gy, 3, r.march);
        let k = jdn - jdn1f;

        if (k >= 0) {
          if (k <= 185) {
            const jm = 1 + this.div(k, 31);
            const jd = this.mod(k, 31) + 1;
            return { year: jy, month: jm, day: jd };
          }
          k -= 186;
        } else {
          jy -= 1;
          k += 179;
          if (r.leap === 1) k += 1;
        }
        const jm = 7 + this.div(k, 30);
        const jd = this.mod(k, 30) + 1;
        return { year: jy, month: jm, day: jd };
      },

      _rawIslamicToJdn(iy, im, id) {
        return (
          id +
          this.div(29.5001 * (im - 1) + 0.99, 1) +
          (iy - 1) * 354 +
          this.div(3 + 11 * iy, 30) +
          1948440 -
          1
        );
      },

      islamicToJdn(iy, im, id) {
        return this._rawIslamicToJdn(iy, im, id) - (this.hijriOffset || 0);
      },

      jdnToIslamic(jdn) {
        const adjJdn = jdn + (this.hijriOffset || 0);
        let iy = this.div(30 * (adjJdn - 1948440) + 10646, 10631);
        if (iy < 1) iy = 1;
        const firstDayOfYear = this._rawIslamicToJdn(iy, 1, 1);
        let im = 1 + this.div(adjJdn - firstDayOfYear, 29.530588);
        im = Math.max(1, Math.min(12, Math.floor(im)));
        while (im < 12 && this._rawIslamicToJdn(iy, im + 1, 1) <= adjJdn) im++;
        while (im > 1 && this._rawIslamicToJdn(iy, im, 1) > adjJdn) im--;
        const id = adjJdn - this._rawIslamicToJdn(iy, im, 1) + 1;
        return { year: iy, month: im, day: id };
      },

      toJdn(cal, y, m, d) {
        if (cal === 'jalali') return this.jalaliToJdn(y, m, d);
        if (cal === 'gregorian') return this.gregorianToJdn(y, m, d);
        return this.islamicToJdn(y, m, d);
      },

      fromJdn(cal, jdn) {
        if (cal === 'jalali') return this.jdnToJalali(jdn);
        if (cal === 'gregorian') return this.jdnToGregorian(jdn);
        return this.jdnToIslamic(jdn);
      },

      daysInMonth(cal, y, m) {
        if (cal === 'jalali') {
          if (m <= 6) return 31;
          if (m <= 11) return 30;
          return this.isJalaliLeap(y) ? 30 : 29;
        }
        if (cal === 'gregorian') {
          const days = [31, this.isGregorianLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
          return days[m - 1] || 30;
        }
        if (m === 12) return this.isIslamicLeap(y) ? 30 : 29;
        return m % 2 === 1 ? 30 : 29;
      },

      validate(cal, y, m, d) {
        if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
          return { valid: false, message: 'لطفاً روز، ماه و سال را به‌صورت عدد صحیح وارد کنید.' };
        }
        const minY = cal === 'jalali' ? 1 : cal === 'gregorian' ? 622 : 1;
        const maxY = cal === 'jalali' ? 3000 : cal === 'gregorian' ? 3600 : 3000;
        if (y < minY || y > maxY) {
          return { valid: false, message: `سال باید بین ${Utils.formatDigits(minY)} تا ${Utils.formatDigits(maxY)} باشد.` };
        }
        if (m < 1 || m > 12) {
          return { valid: false, message: 'شماره ماه باید بین ۱ تا ۱۲ باشد.' };
        }
        const maxD = this.daysInMonth(cal, y, m);
        if (d < 1 || d > maxD) {
          const mName = this.monthNames[cal].fa[m - 1];
          return { valid: false, message: `ماه ${mName} سال ${Utils.formatDigits(y)} دارای ${Utils.formatDigits(maxD)} روز است.` };
        }
        return { valid: true };
      },

      getWeekday(jdn) {
        const idx = ((jdn % 7) + 7) % 7;
        return {
          index: idx,
          fa: this.weekdayNames.fa[idx],
          en: this.weekdayNames.en[idx],
        };
      },

      getTodayJdn() {
        const now = new Date();
        return this.gregorianToJdn(now.getFullYear(), now.getMonth() + 1, now.getDate());
      },

      formatDate(cal, dateObj) {
        const mFa = this.monthNames[cal].fa[dateObj.month - 1];
        const mEn = this.monthNames[cal].en[dateObj.month - 1];
        const numEn = `${dateObj.year}/${Utils.pad2(dateObj.month)}/${Utils.pad2(dateObj.day)}`;
        const textFa = `${Utils.formatDigits(dateObj.day)} ${mFa} ${Utils.formatDigits(dateObj.year)}`;
        const textEn = cal === 'gregorian'
          ? `${mEn} ${dateObj.day}, ${dateObj.year}`
          : `${dateObj.day} ${mEn} ${dateObj.year}`;
        return {
          textFa,
          numFormatted: Utils.formatDigits(numEn),
          textEn,
          numEn,
        };
      },

      calculateDiff(cal, d1, d2) {
        const jdn1 = this.toJdn(cal, d1.year, d1.month, d1.day);
        const jdn2 = this.toJdn(cal, d2.year, d2.month, d2.day);
        const totalDays = Math.abs(jdn2 - jdn1);
        const isPast = jdn2 < jdn1;
        const start = isPast ? d2 : d1;
        const end = isPast ? d1 : d2;

        let years = end.year - start.year;
        let months = end.month - start.month;
        let days = end.day - start.day;

        if (days < 0) {
          months -= 1;
          let prevMonth = end.month - 1;
          let prevYear = end.year;
          if (prevMonth < 1) {
            prevMonth = 12;
            prevYear -= 1;
          }
          days += this.daysInMonth(cal, prevYear, prevMonth);
        }
        if (months < 0) {
          years -= 1;
          months += 12;
        }
        return { totalDays, years, months, days, isPast };
      },

      addToDate(cal, dateObj, { years = 0, months = 0, weeks = 0, days = 0 }, sign = 1) {
        let y = dateObj.year + sign * years;
        let m = dateObj.month + sign * months;
        while (m > 12) { m -= 12; y += 1; }
        while (m < 1) { m += 12; y -= 1; }
        const maxD = this.daysInMonth(cal, y, m);
        const clampedD = Math.min(dateObj.day, maxD);
        const baseJdn = this.toJdn(cal, y, m, clampedD);
        return baseJdn + sign * (weeks * 7 + days);
      },
    };
