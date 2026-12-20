'use strict';

const Phone = {
  layouts: ['classic','mini','wide','square','week'],
  pending: [],
  init() {
    const byId = id=>document.getElementById(id);
    byId('card-options').onclick=e=>{
      const layout=e.target.closest('button')?.dataset.layout;
      if (!this.layouts.includes(layout)) return;
      AppUI.settings.phoneDateLayout=layout;
      AppUI.saveSettings();
      Home.render();
    };
    byId('export-alarm').onclick=()=>{
      const key=Home.key(Home.current);
      if (Home.save(false)) this.calendar(this.pending.filter(item=>item.id===key));
    };
    byId('export-alarms').onclick=()=>this.calendar(this.pending);

    const syncViewport=()=>{
      const v=window.visualViewport;
      if (!v || v.scale>1.01) return;
      const root=document.documentElement;
      root.style.setProperty('--visible-height',v.height+'px');
      root.style.setProperty('--visible-top',v.offsetTop+'px');
    };
    window.visualViewport?.addEventListener('resize',syncViewport);
    window.visualViewport?.addEventListener('scroll',syncViewport);
    syncViewport();
    const refresh=()=>{
      if(document.hidden) return;
      this.check();
      Home.render();
      syncViewport();
    };
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',refresh);
    setInterval(()=>this.check(),15000);
    this.offline(byId('offline-state'));
  },
  async offline(status) {
    if(location.protocol==='file:') {
      status.textContent='فایل پیش‌نمایش مستقل است. نصب روی آیفون به نشانی HTTPS نیاز دارد.';
      return;
    }
    try {
      if(!window.isSecureContext || !navigator.serviceWorker) throw Error();
      const worker=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      const ready=()=>{status.textContent='نسخهٔ آفلاین آماده است.'};
      if(worker.active) ready();
      else {
        const installing=worker.installing || worker.waiting;
        if(!installing) throw Error();
        installing.onstatechange=()=>{
          if(installing.state==='activated') ready();
          if(installing.state==='redundant') status.textContent='ذخیرهٔ آفلاین کامل نشد. دوباره با اینترنت باز کنید.';
        };
      }
    } catch { status.textContent='ذخیرهٔ آفلاین در دسترس نیست. نشانی امن و اتصال اینترنت را بررسی کنید.'; }
  },
  card(today,editing) {
    const layout=AppUI.settings.phoneDateLayout;
    document.getElementById('card-options').hidden=!editing;
    for(const b of document.querySelectorAll('#card-options button'))
      b.setAttribute('aria-pressed', b.dataset.layout===(layout||'classic'));
    const box=document.getElementById('home-date');
    box.className='home-hero';
    box.style.removeProperty('background');
    if(!this.layouts.includes(layout) || layout==='classic') return;
    const h=new Date().getHours();
    const scene=DayScenes[h<5||h>=20?4:h<8?0:h<12?1:h<17?2:3];
    box.className='scenic '+layout;
    box.style.background='linear-gradient(90deg,'+scene.left+','+scene.right+')';
    const [day,month,year]=Home.date(today).split(' ');
    const weekday=CalendarEngine.getWeekday(today);
    const date=(layout==='mini'||layout==='week'?day+' ':'')+month+(layout==='mini'?'':' '+year);
    box.innerHTML=(layout==='wide'?'<b>'+day+'</b>':'')+'<span>'+weekday.fa+
      (layout==='square'?'<strong>'+day+'</strong>':'')+'<small>'+date+'</small></span>'+scene.svg;
    if(layout==='week'){
      const start=today-(weekday.index+2)%7;
      box.innerHTML+='<span id="card-week">'+Array.from({length:7},(_,i)=>{
        const j=start+i;
        return '<i class="'+(j===today?'today':'')+'">'+CalendarEngine.getWeekday(j).fa[0]+'<br>'+
          Utils.formatDigits(CalendarEngine.jdnToJalali(j).day)+'</i>';
      }).join('')+'</span>';
    }
  },
  schedule(entries) {this.pending=entries;},
  check() {
    if(document.hidden || !this.pending.length) return;
    const now=new Date();
    const due=[];
    while(this.pending.length){
      const s=this.pending[0].at;
      const time=new Date(+s.slice(0,4),+s.slice(4,6)-1,+s.slice(6,8),+s.slice(8,10),+s.slice(10));
      if(time>now) break;
      const item=this.pending.shift();
      if(now-time<60000) due.push(item.title);
    }
    if(due.length) AppUI.showToast('یادآور تراز • '+due.join('، '));
  },
  // Calendar events use local wall time. Expand solar/lunar recurrences explicitly.
  ics(entries) {
    const escape=s=>String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[;,]/g,'\\$&');
    const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Taraz//Calendar 1.2//FA','CALSCALE:GREGORIAN'];
    for(const {id,title,at,date,jdn,trigger} of entries){
      const g=CalendarEngine.jdnToGregorian(jdn);
      const start=String(g.year)+Utils.pad2(g.month)+Utils.pad2(g.day)+'T'+at.slice(8)+'00';
      const offset=jdn-trigger;
      lines.push('BEGIN:VEVENT','UID:'+encodeURIComponent(id)+'-'+jdn+'@taraz.local',
        'DTSTAMP:'+stamp,'DTSTART:'+start,'DURATION:PT15M','TRANSP:TRANSPARENT',
        'SUMMARY:'+escape(title),'DESCRIPTION:'+escape(date),'BEGIN:VALARM','ACTION:DISPLAY',
        'DESCRIPTION:'+escape(title),'TRIGGER:'+(offset?'-P'+offset+'D':'PT0S'),'END:VALARM','END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    const encoder=new TextEncoder();
    return lines.map(line=>{
      let out='',length=0;
      for(const ch of line){
        const bytes=encoder.encode(ch).length;
        if(length+bytes>75){out+='\r\n ';length=1;}
        out+=ch; length+=bytes;
      }
      return out;
    }).join('\r\n')+'\r\n';
  },
  calendar(entries) {
    if(!entries.length) return AppUI.showToast('یادآور آینده‌ای وجود ندارد');
    this.file('Taraz.ics',this.ics(entries),'text/calendar');
  },
  async file(name,text,type) {
    const file=new File([text],name,{type});
    try {
      if(navigator.canShare?.({files:[file]})) {
        await navigator.share({files:[file]});
        return;
      }
    } catch(e) {if(e.name==='AbortError') return;}
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download=name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }
};
