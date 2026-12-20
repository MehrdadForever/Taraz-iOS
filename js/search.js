'use strict';

const Finder = {
  compact(text) { return Utils.normalizeSearch(text).replace(/\s/g,''); },
  unit(query) {
    const m = query.match(/^([+-]?[\d.,٬]+)\s*(.+)$/);
    if (!m) return;
    const value = Number(Calc.decimal(m[1]));
    if (!Number.isFinite(value)) return;
    const [src, dst] = m[2].replace(/\s*(میشه|می شود|می‌شود|است|چنده|چند میشه)$/,'')
      .split(/\s+(?:به|چند|to|in)\s+/i);
    const match = (u,s) => [u.symbol,u.name,u.nameEn,u.id].some(t=>this.compact(t)===s);
    const a=this.compact(src), b=this.compact(dst||'');
    if (!a) return;
    for (const cat of UnitCategories) {
      const exact = raw => cat.units.find(u=>u.symbol===raw?.trim());
      const from = exact(src) || cat.units.find(u=>match(u,a));
      if (!from) continue;
      const to = b ? exact(dst) || cat.units.find(u=>match(u,b) || match(u,b.replace(/ه$/,''))) :
        cat.units.find(u=>u.id!==from.id && u.id===cat.defaultSource) || cat.units.find(u=>u.id!==from.id);
      if (!to || from===to) continue;
      const row = UnitConverterEngine.convert(cat.id,from.id,value).find(r=>r.unit.id===to.id);
      if (!Number.isFinite(row.rawValue)) throw Error('این تبدیل برای مقدار واردشده تعریف نشده است.');
      return { kind:'unit', cat:cat.id, source:from.id, target:to.id, value, raw:m[1].replace(/[,٬]/g,''),
        title:Utils.formatDigits(value)+' '+from.name,
        text:row.primaryText+' '+to.name };
    }
  },
  direct(input,today) {
    const q=Calc.clean(input).replace(/[؟?]/g,'').replace(/ك/g,'ک').replace(/ي/g,'ی').replace(/٪/g,'%').trim();
    let m, jdn, cal='jalali';
    if ((m=q.match(/^(?:(شمسی|میلادی|قمری)\s*)?(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})$/))) {
      cal = m[1] ? ({شمسی:'jalali',میلادی:'gregorian',قمری:'islamic'})[m[1]] : Number(m[2].slice(0,4))>=1700?'gregorian':'jalali';
      jdn=Calc.date(m[2],cal);
    } else if ((m=q.match(/^(\d{1,5})\s*(روز|هفته)\s*(بعد|دیگر|دیگه|پیش|قبل)$/))) {
      jdn=today+Number(m[1])*(m[2]==='هفته'?7:1)*(['قبل','پیش'].includes(m[3])?-1:1);
    } else if (['امروز','فردا','دیروز'].includes(q)) jdn=today+['دیروز','امروز','فردا'].indexOf(q)-1;
    if (jdn) return this.dateResult(jdn,cal);
    const number='([+-]?[0-9.,٬]+)';
    if ((m=q.match(new RegExp('^'+number+'\\s*(درصد|%)\\s*(?:تخفیف\\s*)?(?:از\\s*)?'+number+'$')))) {
      const discount=q.includes('تخفیف'), r=Calc.percent(m[3],m[1],discount);
      return {kind:'percent',values:[m[3],m[1]],mode:discount?1:0,title:discount?'قیمت بعد از تخفیف':'مقدار درصد',text:Calc.fmt(discount?r.final:r.share)};
    }
    if ((m=q.match(new RegExp('^'+number+'\\s*(تومان|تومن|ریال)(?:\\s*به\\s*(?:تومان|تومن|ریال))?$')))) {
      const fromToman=m[2]!=='ریال', money=Calc.money(m[1],fromToman);
      return {kind:'money',values:[m[1]],mode:fromToman?1:0,title:Utils.formatDigits(q),text:fromToman?Calc.group(money.rial)+' ریال':Calc.group(money.toman)+' تومان'};
    }
    if ((m=q.match(/^([+-]?[\d.,٬]+)\s*(?:به\s*)?حروف(?: فارسی)?$/)))
      return {kind:'words',values:[m[1]],title:Utils.formatDigits(m[1]),text:Calc.words(m[1])};
    if (/^[+-]?\d/.test(q)) return this.unit(q);
    if (/^(تم|حالت) (تیره|تاریک|روشن|خودکار)$/.test(q))
      return {kind:'theme',mode:q.includes('روشن')?'light':q.includes('خودکار')?'auto':'dark',title:q,text:'اعمال و ذخیرهٔ این تم'};
  },
  dateResult(jdn,cal='jalali') {
    return { kind:'convert',jdn,cal,title:CalendarEngine.getWeekday(jdn).fa+'، '+Home.date(jdn),
      text:Home.date(jdn,'gregorian')+' • '+Home.date(jdn,'islamic') };
  },
  suggestions(input,today) {
    const key=Utils.normalizeSearch(input);
    if (!key) return [];
    const result=[];
    const alias={loan:'وام قسط اقساط',bmi:'bmi شاخص توده بدنی',money:'ریال تومان تومن',words:'حروف',work:'روز کاری تعطیل',percent:'درصد تخفیف',countdown:'شمارش معکوس',history:'سوابق تاریخچه',timezone:'ساعت شهر زمان'};
    for(const [id,title] of Home.tools) {
      const names=Utils.normalizeSearch(title+' '+(alias[id]||''));
      if (names.includes(key) || (key.length>=3 && key.length<18 && names.split(' ').some(n=>Math.abs(n.length-key.length)<=1 && Utils.editDistance(n,key)<=1)))
        result.push({kind:id,title,text:'باز کردن ابزار'});
    }
    const cityKey=key.replace(/[؟?]/g,'').replace(/^(الان )?ساعت (در )?/,'').replace(/ چند(ه| است)$/,'');
    if (cityKey.length>=2) {
      for (const city of WorldCities.filter(c=>Utils.normalizeSearch(c.fa+' '+c.en).includes(cityKey)).slice(0,3)) {
        try {
          const time = new Intl.DateTimeFormat('en-GB',{timeZone:city.id,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
          result.push({kind:'city',city:city.id,title:'ساعت '+city.fa,text:Utils.formatDigits(time)});
        } catch {}
      }
    }
    let term=key.replace(/^تا /,'').replace(/\s*(چند روز|چقدر|چند وقت).*$/,'').replace(/[؟?]/g,'').trim();
    if (term==='عید') term='نوروز';
    if (term.length>=2 && !/^\d+$/.test(term)) {
      const matches=[];
      for (const ev of Home.catalog().values()) {
        const name = Utils.normalizeSearch(ev.fa);
        const words = Utils.normalizeSearch(ev.fa+' '+(ev.en||'')+' '+(ev.kw||''));
        const exact=term.split(' ').every(t=>words.includes(t));
        if (!exact && !(term.length>=4 && term.length<=16 &&
            name.split(' ').some(word=>Math.abs(word.length-term.length)<=1 && Utils.editDistance(word,term)===1))) continue;
        const jdn=Calc.next(ev,today) || CalendarEvents.resolveEventJdn(ev,today);
        if (!jdn) continue;
        matches.push({kind:'event',id:Home.key(ev),jdn,title:ev.fa,score:!exact?3:name===term?0:ev.cat==='personal'?1:2,
          text:Home.date(jdn)+' • '+this.distance(jdn-today)});
      }
      result.push(...matches.sort((a,b)=>a.score-b.score||Math.abs(a.jdn-today)-Math.abs(b.jdn-today)).slice(0,5));
    }
    return result;
  },
  distance(n) { return n===0?'امروز':Utils.formatDigits(Math.abs(n))+(n>0?' روز مانده':' روز پیش'); },
};
