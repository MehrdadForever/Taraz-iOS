'use strict';

// Only public month boundaries are fetched. Never execute remote source or send user data.
const HolidayUpdates = {
  key: 'taraz_lunar_calendar_v1',
  sources: [
    'https://raw.githubusercontent.com/persian-calendar/calendar/main/src/commonMain/kotlin/io/github/persiancalendar/calendar/islamic/IranianIslamicDateConverter.kt',
    'https://raw.githubusercontent.com/roozbehp/qamari/main/consolidated.txt'
  ],
  days: {1:[9,10],2:[20,28,-1],3:[8,17],6:[3],7:[13,27],8:[15],9:[21],10:[1,2,25],12:[10,18]},
  last: 1406,
  checked: 0,
  // Anchor at 1 Shawwal 1449 (8 Esfand 1406). Require contiguous 29/30-day months.
  boundaries(text, source) {
    const start = 1449*12+9;
    const dates = new Map();
    const anchor = CalendarEngine.jalaliToJdn(1406,12,8);
    let limit = 1456;
    if (source===0) {
      limit = Math.min(limit,Number(text.match(/latestSupportedYearOfIran\s*=\s*(\d{4})\b/)?.[1]));
      if (!limit) throw Error('Missing calendar coverage');
      const lengths = new Map();
      for (const [,year,bits] of text.matchAll(/\/\*(\d{4})\*\/\s*0b([01_]+)/g)) {
        const digits = bits.replaceAll('_','');
        if (digits.length===12) [...digits].forEach((v,i)=>lengths.set(Number(year)*12+i,29+Number(v)));
      }
      dates.set(start,anchor);
      for (let i=start;lengths.has(i)&&i<start+630;i++) dates.set(i+1,dates.get(i)+lengths.get(i));
    } else {
      for (const [,y,m,gy,gm,gd] of text.matchAll(/^(\d{4})\/(\d{1,2})\s+(\d{4})-(\d\d)-(\d\d)(?=\s|$)/gm)) {
        if (+y<1449 || +m<1 || +m>12) continue;
        if (!CalendarEngine.validate('gregorian',+gy,+gm,+gd).valid) throw Error('Invalid date');
        dates.set(+y*12+Number(m)-1,CalendarEngine.gregorianToJdn(+gy,+gm,+gd));
      }
    }
    const result = {};
    let end=anchor;
    if (dates.has(start) && dates.get(start)!==anchor) throw Error('Inconsistent month start');
    for (let i=start;dates.has(i+1)&&dates.has(i);i++) {
      const next=dates.get(i+1);
      if (![29,30].includes(next-end)) throw Error('Invalid month length');
      for (const offset of this.days[i%12+1]||[]) {
        const j = offset===-1 ? next-1 : end+offset-1;
        const {year,month,day}=CalendarEngine.jdnToJalali(j);
        if (year>1406 && year<=limit) (result[year]??=[]).push(month*100+day);
      }
      end=next;
    }
    for (const year of Object.keys(result)) {
      if (CalendarEngine.jalaliToJdn(Number(year)+1,1,1)>end) delete result[year];
    }
    return result;
  },
  valid(year, list) {
    return Array.isArray(list) && list.length>=17 && list.length<=20 &&
      list.every((n,i)=>Number.isInteger(n) && (!i||n>list[i-1]) &&
        CalendarEngine.validate('jalali',year,Math.floor(n/100),n%100).valid);
  },
  apply(years) {
    for (let y=1407;y<=1456 && this.valid(y,years?.[y]);y++) {
      Calc.lunarHolidays[y]=years[y];
      this.last=Math.max(this.last,y);
    }
  },
  load() {
    try {
      const data=JSON.parse(localStorage.getItem(this.key));
      this.apply(data?.years);
      if (Number.isFinite(data?.checked) && data.checked<=Date.now()) this.checked=data.checked;
    } catch { /* Bundled dates remain available. */ }
  },
  async download(url,index) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),9000);
    try {
      const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache'});
      if (!response.ok) throw Error('Calendar unavailable');
      const text=await response.text();
      if (text.length>300000 || !(index ? text.includes('1447/10 2026-03-21') : text.includes('IranianIslamicDateConverter'))) throw Error('Unexpected format');
      return this.boundaries(text,index);
    } finally {clearTimeout(timer);}
  },
  refresh() {
    if (this.pending) return this.pending;
    if (Date.now()-this.checked<86400000) return Promise.resolve(true);
    this.pending=Promise.allSettled(this.sources.map((url,i)=>this.download(url,i))).then(results=>{
      if (!results.some(r=>r.status==='fulfilled')) return false;
      // Prefer the published Iranian calendar over the historical record.
      for (const r of results.reverse()) if (r.status==='fulfilled') this.apply(r.value);
      this.checked=Date.now();
      const years={};
      for (let y=1407;y<=this.last;y++) years[y]=Calc.lunarHolidays[y];
      try { localStorage.setItem(this.key,JSON.stringify({checked:this.checked,years})); }
      catch { /* In-memory dates are still usable. */ }
      return true;
    }).finally(()=>{this.pending=null;});
    return this.pending;
  }
};
