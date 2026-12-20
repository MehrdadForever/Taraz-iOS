'use strict';

const Calc = {
  clean(raw) {
    return Utils.toEnglishDigits(raw).trim().replace(/٫/g, '.').replace(/−/g, '-');
  },
  decimal(raw) {
    const s = this.clean(raw);
    if (!/^[+-]?(?:(?:\d{1,3}(?:[,٬]\d{3})+|\d+)(?:\.\d+)?|\.\d+)$/.test(s))
      throw Error('عدد را کامل و با جداکنندهٔ درست وارد کنید.');
    return s.replace(/[,٬+]/g, '').replace(/^(-?)\./, '$10.').replace(/^(-?)0+(?=\d)/,'$1');
  },
  num(raw, min = 0, max = 1e15) {
    const value = Number(this.decimal(raw));
    if (value < min || value > max) throw Error('مقدار خارج از محدوده است.');
    return value;
  },
  fmt(n, places = 2) {
    if (!Number.isFinite(n)) throw Error('نتیجه قابل محاسبه نیست.');
    return Utils.formatDigits(n.toLocaleString('en-US', {
      maximumFractionDigits: places, useGrouping: Utils.useThousandSeparator
    }));
  },
  loan(principal, rate, months) {
    const p = this.num(principal, 1, 1e14);
    const r = this.num(rate, 0, 1000) / 1200;
    const n = this.num(months, 1, 1200);
    if (!Number.isInteger(n)) throw Error('تعداد ماه باید عدد صحیح باشد.');
    const payment = r ? p * r / -Math.expm1(-n * Math.log1p(r)) : p / n;
    return { payment, total: payment * n, interest: r ? payment * n - p : 0 };
  },
  bmi(kg, cm) {
    const h = this.num(cm, 1, 350) / 100;
    return this.num(kg, 0.01, 1500) / (h * h);
  },
  percent(amount, percent, discount = false) {
    const a = this.num(amount);
    const p = this.num(percent, 0, discount ? 100 : 1e6);
    return { share: a*p/100, final: a*(100-p)/100 };
  },
  money(input, fromToman) {
    const s = this.decimal(input);
    if (!/^\d+(\.\d)?$/.test(s) || (!fromToman && s.includes('.')))
      throw Error('مبلغ باید معادل تعداد صحیح ریال و نامنفی باشد.');
    const [whole, fraction] = s.split('.');
    const rial = fromToman ? (whole + (fraction || '0')).replace(/^0+(?=\d)/,'') : whole;
    const toman = (rial.slice(0,-1) || '0') + (rial.endsWith('0') ? '' : '.' + rial.slice(-1));
    return { rial, toman };
  },
  group(s) {
    const [a,b] = s.split('.');
    return Utils.formatDigits((Utils.useThousandSeparator ? a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : a) + (b ? '.'+b : ''));
  },
  words(input) {
    const s = this.decimal(input);
    const [whole, frac=''] = s.replace('-','').split('.');
    if (whole.length > 21 || frac.length > 6) throw Error('حداکثر ۲۱ رقم صحیح و ۶ رقم اعشار وارد کنید.');
    const ones = 'صفر یک دو سه چهار پنج شش هفت هشت نه ده یازده دوازده سیزده چهارده پانزده شانزده هفده هجده نوزده'.split(' ');
    const tens = ['', '', 'بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'];
    const hundreds = ['', 'صد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'];
    const scales = ['', 'هزار','میلیون','میلیارد','تریلیون','کوادریلیون','کوینتیلیون'];
    function integer(digits) {
      const out = [];
      for (let i=0; digits; i++, digits=digits.slice(0,-3)) {
        const n = Number(digits.slice(-3));
        if (!n) continue;
        const rest = n % 100;
        const unit = rest < 20 ? rest : rest % 10;
        const part = [hundreds[Math.floor(n/100)], tens[Math.floor(rest/10)],
          unit ? ones[unit] : ''].filter(Boolean);
        out.unshift((part.join(' و ')+' '+scales[i]).trim());
      }
      return out.join(' و ') || ones[0];
    }
    const names = ['', 'دهم','صدم','هزارم','ده‌هزارم','صدهزارم','میلیونیم'];
    return (s.startsWith('-') && /[1-9]/.test(s) ? 'منفی ' : '') + integer(whole) +
      (Number(frac) ? ' ممیز '+integer(frac)+' '+names[frac.length] : '');
  },
  date(raw, cal='jalali') {
    const parts = this.clean(raw).match(/^(\d{1,4})[./-](\d{1,2})[./-](\d{1,2})$/);
    if (!parts) throw Error('تاریخ را به شکل سال/ماه/روز بنویسید.');
    const d = parts.slice(1).map(Number);
    const valid = CalendarEngine.validate(cal,...d);
    if (!valid.valid) throw Error(valid.message);
    return CalendarEngine.toJdn(cal,...d);
  },
  // Jalali month * 100 + day. Iranian month starts through 1404:
  // https://github.com/roozbehp/qamari/blob/main/consolidated.txt
  // 1405 and 1406 use the published annual calendars (see README).
  lunarHolidays: {
    1396: [122, 205, 222, 326, 405, 406, 429, 610, 618, 708, 709, 818, 826, 828, 906, 915, 1201],
    1397: [111, 125, 212, 316, 325, 326, 418, 531, 608, 628, 629, 808, 816, 817, 825, 904, 1120, 1229],
    1398: [114, 201, 315, 316, 408, 521, 529, 618, 619, 727, 805, 807, 815, 824, 1109, 1218],
    1399: [103, 121, 226, 304, 305, 328, 510, 518, 608, 609, 717, 725, 726, 804, 813, 1028, 1207, 1221],
    1400: [109, 214, 223, 224, 316, 430, 507, 527, 528, 705, 713, 715, 723, 802, 1016, 1126, 1210, 1227],
    1401: [203, 213, 214, 306, 419, 427, 516, 517, 626, 703, 705, 713, 722, 1006, 1115, 1129, 1217],
    1402: [123, 202, 203, 226, 408, 416, 505, 506, 615, 623, 625, 702, 711, 926, 1105, 1119, 1206],
    1403: [113, 122, 123, 215, 328, 405, 425, 426, 604, 612, 614, 622, 631, 915, 1025, 1109, 1126],
    1404: [102, 111, 112, 204, 316, 324, 414, 415, 523, 531, 602, 610, 619, 903, 1013, 1027, 1115, 1220],
    1405: [101, 102, 124, 306, 314, 403, 404, 513, 521, 522, 530, 608, 822, 1002, 1016, 1104, 1209, 1219, 1220],
    1406: [114, 227, 304, 324, 325, 503, 511, 512, 520, 529, 811, 921, 1005, 1023, 1128, 1208, 1209],
  },
  work(start, end, off=[4], exceptions='') {
    const a = this.date(start), b = this.date(end);
    if (b < a) throw Error('پایان بازه باید برابر یا بعد از شروع باشد.');
    const holidays = new Set(exceptions.split(/[،,;\s]+/).filter(Boolean).map(s => this.date(s)));
    const official = new Set();
    let partial = false;
    const lastYear = CalendarEngine.jdnToJalali(b).year;
    for (let year=CalendarEngine.jdnToJalali(a).year; year<=lastYear; year++) {
      const lunar = this.lunarHolidays[year];
      if (!lunar) partial = true;
      for (const md of [101,102,103,104,112,113,314,315,1122,1229,...(lunar||[])]) {
        const j = CalendarEngine.jalaliToJdn(year,Math.floor(md/100),md%100);
        if (j>=a && j<=b) official.add(j);
      }
    }
    for (const j of official) holidays.add(j);
    const days = b-a+1;
    const weekend = new Set(off);
    let work = Math.floor(days/7) * (7-weekend.size);
    for (let i=0;i<days%7;i++) if (!weekend.has(CalendarEngine.getWeekday(a+i).index)) work++;
    for (const h of holidays)
      if (h>=a && h<=b && !weekend.has(CalendarEngine.getWeekday(h).index)) work--;
    return { days, work, rest:days-work, official:official.size, partial };
  },
  next(ev, today) {
    const first = ev.y || CalendarEngine.fromJdn(ev.cal,today).year;
    for (let year=first;year<=first+(ev.y?0:12);year++) {
      if (!ev.resolveJdn && !CalendarEngine.validate(ev.cal,year,ev.m,ev.d).valid) continue;
      const j = ev.resolveJdn ? ev.resolveJdn(year) : CalendarEngine.toJdn(ev.cal,year,ev.m,ev.d);
      if (j && j>=today) return j;
    }
    return null;
  },
};
