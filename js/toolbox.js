'use strict';

const Toolbox = {
  extra: [
    ['percent','درصد و تخفیف','M5 19 19 5M7 4a3 3 0 1 1 0 6 3 3 0 1 1 0-6M17 14a3 3 0 1 1 0 6 3 3 0 1 1 0-6'],
    ['loan','اقساط وام','M3 9h18L12 3 3 9Zm3 3v6m6-6v6m6-6v6M3 21h18'],
    ['words','عدد به حروف','M4 5h16M12 5v14m-4 0h8M4 9V5m16 0v4'],
    ['money','ریال و تومان','M2 5h20v14H2zM12 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6M5 12h1m12 0h1'],
    ['bmi','شاخص BMI','M3 13a9 9 0 1 1 18 0v6H3zM12 13l4-5M6 12h1m10 0h1'],
    ['work','روزهای کاری','M3 7h18v13H3zM8 7V4h8v3M3 12h18m-9-1v3'],
    ['countdown','شمارش معکوس','M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4'],
    ['history','تاریخچه','M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v6l4 2']
  ],
  forms: {
    percent: { modes:['درصد','تخفیف'], fields:['مبلغ یا عدد','درصد'], hints:['800000','25'],
      run([a,b],mode) {
        const r=Calc.percent(a,b,mode);
        return mode ? [['قیمت نهایی',Calc.fmt(r.final)],['تخفیف',Calc.fmt(r.share)]] :
          [['مقدار درصد',Calc.fmt(r.share)],['پس از افزایش',Calc.fmt(Number(Calc.decimal(a))+r.share)]];
      }},
    loan: {fields:['مبلغ وام (تومان)','نرخ سالانه (درصد)','تعداد ماه'], hints:['100000000','18','36'],
      note:'برآورد با اقساط ثابت ماهانه و سود روی ماندهٔ بدهی، بدون کارمزد و بیمه. مبالغ به تومان گرد می‌شوند.',
      run(v) {
        const r=Calc.loan(...v);
        return [['قسط ماهانه',Calc.fmt(r.payment,0)],['کل سود',Calc.fmt(r.interest,0)],['کل بازپرداخت',Calc.fmt(r.total,0)]];
      }},
    money: {modes:['ریال به تومان','تومان به ریال'], fields:['مبلغ'],hints:['1250000'],
      run([a],mode) {
        const m=Calc.money(a,mode);
        return [mode?['ریال',Calc.group(m.rial)]:['تومان',Calc.group(m.toman)]];
      }},
    words: { fields:['عدد'], hints:['123456789'], run:([n])=>[['به حروف',Calc.words(n)]] },
    bmi: { fields:['وزن (کیلوگرم)','قد (سانتی‌متر)'], hints:['70','175'],
      note:'وزن به کیلوگرم تقسیم بر مربع قد به متر. این عدد به‌تنهایی وضعیت سلامت را تعیین نمی‌کند.',
      run:v=>[['شاخص تودهٔ بدنی (kg/m²)',Calc.fmt(Calc.bmi(...v),2)]] },
    work: {fields:['شروع شمسی','پایان شمسی','تعطیلی‌های اضافی (اختیاری)'],hints:['1405/01/01','1405/01/31','1405/01/05، 1405/01/08'],
      note:'تعطیلات رسمی ایران خودکار کسر می‌شوند. ابتدا و انتهای بازه هم حساب می‌شوند. تعطیلی‌های شخصی را با ویرگول جدا کنید.',
      run([a,b,extra],mode,off) {
        const r=Calc.work(a,b,off,extra);
        const rows=[['روز کاری',Calc.fmt(r.work)],['کل تعطیلی‌ها',Calc.fmt(r.rest)],
          ['از این تعداد، تعطیل رسمی',Calc.fmt(r.official)],['کل روزها',Calc.fmt(r.days)]];
        if (r.partial) rows.notice=Utils.formatDigits('برای بخشی از بازه هنوز دادهٔ قمری نداریم. در آن بخش فقط تعطیلات رسمی ثابت حساب شده‌اند.');
        return rows;
      }},
  },
  el(id) { return document.getElementById(id); },
  read(key) {
    try {
      const data=JSON.parse(localStorage.getItem('taraz_'+key));
      return Array.isArray(data)?data:[];
    } catch {return [];}
  },
  write(key,data) {
    try { localStorage.setItem('taraz_'+key, JSON.stringify(data)); }
    catch { AppUI.showToast('ذخیره‌سازی در دسترس نیست'); }
  },
  title(id) { return Home.tools.find(t=>t[0]===id)?.[1] || ''; },
  init() {
    HolidayUpdates.load();
    Home.tools.push(...this.extra);
    this.panel=this.el('tools-panel');
    this.body=this.el('tools-body');
    for (const id of ['search','library','history']) this.el('open-'+id).onclick=()=>this.open(id);
    this.el('tools-close').onclick=()=>this.close();
    this.el('tools-back').onclick=()=>this.back();
    this.panel.onclick=e=>{if(e.target===this.panel)this.close();};
    document.addEventListener('keydown',e=>{
      if (e.key==='Escape' && !this.panel.hidden) { e.stopImmediatePropagation(); this.back(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k' && !document.body.style.overflow) {
        e.preventDefault(); this.open('search');
      }
    },true);
    this.el('pin-event').onclick=()=>{
      const ev=Home.current;
      this.toggleCountdown(Home.key(ev));
      Home.close();
    };
    this.el('manage-counts').onclick=()=>this.open('countdown');
    for(const input of [AppUI.el.convDay,AppUI.el.convYear,AppUI.el.unitInput]) {
      input.addEventListener('input',()=>this.queue(input===AppUI.el.unitInput?'unit':'convert'));
      input.addEventListener('change',()=>this.flush());
    }
    AppUI.el.convMonth.addEventListener('change',()=>this.record('convert'));
    for (const btn of [AppUI.el.btnNextDay,AppUI.el.btnPrevDay,AppUI.el.btnToday,...AppUI.el.calSourceBtns])
      btn.addEventListener('click',()=>this.record('convert'));
    this.el('unit-source-select-menu').addEventListener('click',()=>this.record('unit'));
    document.addEventListener('click',e=>{
      const card=e.target.closest('.unit-result-card');
      if (e.target.closest('[data-unit-cat],[data-make-src]')) this.record('unit');
      else if (card && !e.target.closest('[data-pin-unit]')) this.record('unit',card.querySelector('[data-make-src]')?.dataset.makeSrc);
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.flush()});
  },
  close() {
    this.panel.hidden=true;
    document.body.style.overflow='';
    this.previous=null;
    this.origin?.focus?.({preventScroll:true});
  },
  back() {
    if (this.panel.hidden) return false;
    if (this.previous) this.open(this.previous); else this.close();
    return true;
  },
  open(id,seed={}) {
    this.flush();
    Dropdowns.close();
    if (this.panel.hidden) this.origin=document.activeElement;
    this.previous=!this.panel.hidden && ['library','search','history'].includes(this.active) &&
      !['library','search'].includes(id) && this.active!==id ? this.active : null;
    this.active=id;
    this.el('tools-back').hidden=!this.previous;
    this.el('tools-heading').textContent=this.title(id)|| (id==='search'?'جست‌وجو در تراز':'همهٔ ابزارها');
    this.panel.hidden=false;
    document.body.style.overflow='hidden';
    this.body.replaceChildren();
    this.body.scrollTop=0;
    this.el('tools-close').focus({preventScroll:true});
    if (id==='library') {
      this.body.innerHTML='<div class="tool-library">'+Home.tools.map(([key,title,path])=>
        '<button data-open="'+key+'"><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+title+'</button>').join('')+'</div>';
      this.body.querySelectorAll('button').forEach(btn=>btn.onclick=()=>this.launch({kind:btn.dataset.open}));
    } else if (id==='search') this.search();
    else if (id==='history') this.history();
    else if (id==='countdown') this.countdown();
    else this.form(id,seed);
  },
  form(id,seed) {
    const spec=this.forms[id];
    let mode=seed.mode||0;
    this.body.innerHTML='<form id="tool-form">'+
      (spec.modes?'<div class="tool-modes">'+spec.modes.map((m,i)=>'<button type="button" data-mode="'+i+'">'+m+'</button>').join('')+'</div>':'')+
      spec.fields.map((f,i)=>'<label>'+f+'<input autocomplete="off" dir="ltr" maxlength="'+(i===2 && id==='work'?1500:60)+'" inputmode="'+(id==='work'?'text':'decimal')+'" placeholder="'+Utils.formatDigits(spec.hints[i])+'"></label>').join('')+
      (id==='work'?'<fieldset><legend>تعطیلی هفتگی</legend><div class="tool-days">'+[5,6,0,1,2,3,4].map(i=>'<button type="button" data-day="'+i+'" aria-pressed="'+(seed.off||[4]).includes(i)+'">'+CalendarEngine.weekdayNames.fa[i]+'</button>').join('')+'</div></fieldset>':'')+
      (spec.note?'<p>'+spec.note+'</p>':'')+'<button class="tool-primary">محاسبه</button></form><div id="tool-output" aria-live="polite"></div>';
    const form=this.el('tool-form'), output=this.el('tool-output');
    if (id==='work') {
      const status=document.createElement('p');
      status.setAttribute('role','status');
      const coverage=()=>Utils.formatDigits('پوشش تعطیلات قمری از 1396 تا '+HolidayUpdates.last);
      status.textContent=coverage()+' · بررسی به‌روزرسانی…';
      form.querySelector('button.tool-primary').before(status);
      HolidayUpdates.refresh().then(ok=>{
        if (!form.isConnected) return;
        status.textContent=coverage()+(ok?' · بررسی شد':' · دسترسی به منبع ممکن نشد');
        if (output.querySelector('.tool-line')) form.requestSubmit();
      });
    }
    const inputs=[...form.querySelectorAll('input')];
    const toggle=()=>{
      form.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed', Number(btn.dataset.mode)===mode));
      output.replaceChildren();
    };
    toggle();
    form.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{mode=Number(btn.dataset.mode); toggle()});
    form.querySelectorAll('[data-day]').forEach(btn=>btn.onclick=()=>{
      btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')!=='true'); output.replaceChildren();
    });
    form.oninput=()=>output.replaceChildren();
    form.onsubmit=e=>{
      e.preventDefault();
      const values=inputs.map(i=>Calc.clean(i.value));
      const off=[...form.querySelectorAll('[data-day][aria-pressed=true]')].map(b=>Number(b.dataset.day));
      try {
        const rows=spec.run(values,mode,off);
        output.innerHTML=rows.map(([name,value])=>'<div class="tool-line"><span>'+name+'<strong dir="auto">'+Home.escape(value)+'</strong></span><button>کپی</button></div>').join('');
        if (rows.notice) {
          const note=document.createElement('p');
          note.textContent=rows.notice;
          output.prepend(note);
        }
        output.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>this.copy(rows[i][1]));
        if (['money','words','percent'].includes(id)) this.save({ kind:id,mode,values,
          title:(spec.modes?.[mode]||this.title(id))+' · '+values.join(' ، '),text:rows[0][1]+' '+rows[0][0] });
        output.scrollIntoView({block:'nearest'});
      } catch(err) {output.textContent=err.message;}
    };
    if (seed.values) {
      inputs.forEach((v,i)=>v.value=Utils.formatDigits(seed.values[i]));
      form.requestSubmit();
    }
  },
  copy(text) {AppUI.showToast(Utils.copyToClipboard(text)?'کپی شد':'کپی انجام نشد');},
  queue(kind) {
    clearTimeout(this.timer);
    this.pending=kind;
    this.timer=setTimeout(()=>this.flush(),650);
  },
  flush() {
    if (this.pending) this.record(this.pending);
  },
  record(kind,target) {
    this.pending=null;
    clearTimeout(this.timer);
    const ui=AppUI;
    if (kind==='convert') {
      if (ui.el.convError.classList.contains('hidden') && ui.state.lastConvJdn)
        this.save(Finder.dateResult(ui.state.lastConvJdn,ui.state.convertCalType));
    } else {
      const value=Utils.evalMathExpression(ui.el.unitInput.value);
      if (!value.valid || value.empty) return;
      const cat=UnitConverterEngine.getCategory(ui.state.activeCategory);
      const source=cat.units.find(u=>u.id===ui.el.unitSourceSelect.value);
      if (!source) return;
      const targets=UnitConverterEngine.convert(cat.id,source.id,value.value).filter(r=>!r.isSource && Number.isFinite(r.rawValue));
      const row=targets.find(r=>r.unit.id===target) || targets.find(r=>ui.isUnitPinned(cat.id,r.unit.id)) || targets.find(r=>r.unit.id===cat.defaultSource) || targets[0];
      if (row) this.save({kind:'unit',cat:cat.id,source:source.id,value:value.value,
        raw:Calc.clean(ui.el.unitInput.value),target:row.unit.id,title:Utils.formatDigits(value.value)+' '+source.name,text:row.primaryText+' '+row.unit.name});
    }
  },
  save(entry) {
    if (AppUI.settings.historyEnabled===false) return;
    const key=r=>[r.kind,r.cat,r.source,r.target,r.cal,Utils.toEnglishDigits(r.title)].join('|');
    const rows=this.read('history').filter(r=>key(r)!==key(entry));
    this.write('history',[{...entry,at:Date.now()},...rows].slice(0,50));
  },
  history() {
    const rows=this.read('history');
    this.body.innerHTML='<label class="tool-opt"><input type="checkbox" id="keep-history">ذخیرهٔ ۵۰ تبدیل اخیر روی این دستگاه</label><p>تبدیل تاریخ، واحد، پول، درصد و عدد به حروف ذخیره می‌شوند. برای تکرار روی نتیجه بزنید.</p>'+
      (rows.length?'<button id="clear-history" class="danger">حذف همه</button>':'<p>هنوز تبدیلی ذخیره نشده است.</p>');
    this.el('keep-history').checked=AppUI.settings.historyEnabled!==false;
    this.el('keep-history').onchange=e=>{AppUI.settings.historyEnabled=e.target.checked;AppUI.saveSettings()};
    if (!rows.length) return;
    const clear=this.el('clear-history');
    clear.onclick=()=>{
      if (!clear.dataset.confirm) {clear.dataset.confirm='yes';clear.textContent='تأیید حذف تمام تاریخچه';return;}
      this.write('history',[]);this.history();
    };
    rows.forEach((r,i)=>{
      const stamp=new Date(r.at).toLocaleString('fa-IR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
      this.line(this.body,r.title,r.text+' · '+stamp,()=>this.launch(r),'حذف',()=>{
        this.write('history',rows.filter((_,idx)=>idx!==i));this.history();
      });
    });
  },
  line(parent,title,text,open,action,run) {
    const row=document.createElement('div');
    row.className='tool-line';
    const button=document.createElement('button');
    button.className='tool-target';
    button.textContent=Utils.formatDigits(title);
    const sub=document.createElement('small');
    sub.textContent=Utils.formatDigits(text);
    button.append(sub);
    button.onclick=open;
    row.append(button);
    if (action) {
      const more=document.createElement('button');
      more.textContent=action;
      more.onclick=run;
      row.append(more);
    }
    parent.append(row);
  },
  toggleCountdown(key) {
    const ids=this.read('counts');
    const remove=ids.includes(key);
    this.write('counts',remove?ids.filter(k=>k!==key):[key,...ids]);
    Home.render();
    if (!this.panel.hidden && this.active==='countdown') this.countdown();
    AppUI.showToast(remove?'شمارش معکوس حذف شد':'شمارش معکوس به خانه اضافه شد');
  },
  renderCounts(events,today) {
    const parent=this.el('home-counts');
    parent.replaceChildren();
    const rows=this.read('counts').filter(key=>events.has(key)).map(key=>{
      const ev=events.get(key);
      return {ev,day:Calc.next(ev,today)||CalendarEvents.resolveEventJdn(ev,today)};
    }).filter(row=>row.day).sort((a,b)=>a.day-b.day);
    if (!rows.length) parent.innerHTML='<p>برای دنبال کردن یک مناسبت، «انتخاب رویداد» را بزنید.</p>';
    for (const {ev,day} of rows)
      this.line(parent,ev.fa,Home.date(day),()=>Home.open(ev),Finder.distance(day-today),()=>this.launch({kind:'convert',jdn:day}));
  },
  countdown() {
    const query=this.el('count-query')?.value || '';
    this.body.innerHTML='<button class="tool-primary" id="new-count">＋ رویداد شخصی جدید</button><p>رویداد دلخواه را انتخاب کنید. برای مناسبت‌های سالانه، نوبت بعدی نمایش داده می‌شود.</p><input id="count-query" placeholder="نام رویداد یا مناسبت" maxlength="70"><div id="count-list"></div>';
    this.el('new-count').onclick=()=>{
      this.close();
      AppUI.switchMainTab('section-home');
      this.el('add-event').click();
      this.el('pe-alert').checked=false;
      this.el('pe-count').checked=true;
    };
    const catalog=Home.catalog(), today=CalendarEngine.getTodayJdn(), ids=this.read('counts');
    const entries=[...catalog].map(([key,ev])=>({key,ev,day:Calc.next(ev,today),pinned:ids.includes(key)}))
      .filter(x=>x.day || x.pinned).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||a.day-b.day);
    const input=this.el('count-query');
    input.value=query;
    input.oninput=()=>{
      const dest=this.el('count-list');
      dest.replaceChildren();
      const term=Utils.normalizeSearch(input.value);
      const filtered=entries.filter(x=>Utils.normalizeSearch(x.ev.fa+' '+x.ev.en).includes(term));
      let offset=0;
      const more=()=>{
        for (const x of filtered.slice(offset,offset+30)) {
          const pin=()=>this.toggleCountdown(x.key);
          this.line(dest,x.ev.fa,x.day?Home.date(x.day)+' • '+Finder.distance(x.day-today):'گذشته',pin,x.pinned?'حذف':'افزودن',pin);
        }
        offset+=30;
        if (offset<filtered.length) {
          const btn=document.createElement('button');
          btn.className='tool-primary';btn.textContent='بیشتر';
          btn.onclick=()=>{btn.remove();more()};dest.append(btn);
        }
      };
      more();
      if (!filtered.length) dest.textContent='رویدادی پیدا نشد.';
    };
    input.oninput();
  },
  search() {
    this.body.innerHTML='<input id="global-query" autocomplete="off" type="search" maxlength="100" placeholder="ابزار، شهر، رویداد یا عبارت تبدیل…" aria-label="جست‌وجو"><div id="global-results"></div>';
    const input=this.el('global-query'), dest=this.el('global-results');
    let timer;
    function run() {
      const q=input.value.trim();
      const today=CalendarEngine.getTodayJdn();
      dest.replaceChildren();
      if (!q) {
        dest.innerHTML='<p>این عبارت‌ها را امتحان کنید</p>';
        for (const sample of ['۵ کیلومتر به متر','۲۵ درصد ۸۰۰۰۰۰','۱۴۰۳/۰۱/۰۱','۳۰ روز بعد','تا عید چند روز مانده؟','ساعت توکیو','۱۲۵۰۰۰ ریال','۲۴۰۰ به حروف','تم تاریک']) {
          const btn=document.createElement('button');
          btn.className='tool-chip'; btn.textContent=Utils.formatDigits(sample);
          btn.onclick=()=>{input.value=btn.textContent;run()};dest.append(btn);
        }
        return;
      }
      let direct;
      try {direct=Finder.direct(q,today)} catch(e) { dest.textContent=e.message; }
      if (direct) {
        const panel=document.createElement('div');
        panel.className='direct-result';
        const theme=direct.kind==='theme';
        Toolbox.line(panel,direct.title,direct.text,()=>Toolbox.launch(direct),theme?'اعمال':'کپی',()=>{
          if (theme) return Toolbox.launch(direct);
          Toolbox.copy(direct.text);
          Toolbox.save(direct);
        });
        if (!theme) {
          const open=document.createElement('button'); open.textContent='باز کردن در ابزار ←';
          open.onclick=()=>Toolbox.launch(direct);panel.append(open);
          if (direct.kind==='unit') {
            const related=UnitConverterEngine.convert(direct.cat,direct.source,direct.value)
              .filter(r=>!r.isSource && r.unit.id!==direct.target && Number.isFinite(r.rawValue)).slice(0,3);
            for (const row of related) {
              Toolbox.line(panel,row.unit.name,row.primaryText,()=>Toolbox.launch({...direct,target:row.unit.id,
                text:row.primaryText+' '+row.unit.name}),'کپی',()=>Toolbox.copy(row.primaryText));
            }
          }
        }
        dest.append(panel);
      }
      for(const row of Finder.suggestions(q,today)) {
        const pin=row.kind==='event';
        Toolbox.line(dest,row.title,row.text,()=>Toolbox.launch(row),
          pin?(Toolbox.read('counts').includes(row.id)?'حذف شمارش':'شمارش معکوس'):'باز کردن',()=>{
            if(pin){Toolbox.toggleCountdown(row.id);run()}else Toolbox.launch(row);
          });
      }
      if (!dest.childNodes.length) dest.innerHTML='<p>نتیجه‌ای پیدا نشد. نام ابزار یا واحد دیگری را وارد کنید.</p>';
    }
    input.oninput=()=>{clearTimeout(timer); timer=setTimeout(run,140)};
    input.onkeydown=e=>{
      if (e.key==='Enter' && input.value.trim()) {
        e.preventDefault();clearTimeout(timer);run();dest.querySelector('.tool-target')?.click();
      }
    };
    run();input.focus();
  },
  launch(item) {
    const {kind}=item;
    if (this.extra.some(([key])=>key===kind)) return this.open(kind,item);
    this.close();
    if (kind==='theme') {
      AppUI.settings.themeMode=item.mode;
      AppUI.applyThemeMode();AppUI.saveSettings();AppUI.renderSettingsUI();
    } else if (kind==='city') {
      Home.go('timezone');
      AppUI.state.tzSource=item.city;AppUI.el.tzSourceSelect.value=item.city;
      AppUI.el.tzSearchInput.value='';
      AppUI.el.tzTimeInput.value=Utils.formatDigits(item.text);
      AppUI.syncTimezoneDropdownUI();AppUI.updateTimezone();
    } else if (kind==='event' || item.jdn) {
      Home.go('convert');
      AppUI.state.convertCalType=item.cal||'jalali';
      AppUI.updateCalSourceButtonsUI(AppUI.state.convertCalType);
      AppUI.setConverterInputsFromJdn(item.jdn);AppUI.updateDateConversion();
      this.record('convert');
    } else if (kind==='unit' && item.cat) {
      Home.go('unit');
      AppUI.state.sourceByCat[item.cat]=item.source;
      AppUI.el.unitInput.value=Utils.formatDigits(item.raw || String(item.value));
      AppUI.selectCategory(item.cat);
      const btn=[...AppUI.el.unitResultsList.querySelectorAll('[data-make-src]')].find(b=>b.dataset.makeSrc===item.target);
      if (btn) AppUI.el.unitResultsList.prepend(btn.closest('.unit-result-card'));
      this.save(item);
    } else Home.go(kind);
  },
};
