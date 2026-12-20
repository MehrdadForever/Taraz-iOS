'use strict';

const Home = {
  tools: [
    ['convert', 'تبدیل تاریخ', 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h3'],
    ['unit', 'تبدیل واحد', 'M4 7h16l-4-4m4 14H4l4 4'],
    ['age', 'محاسبه سن', 'M3 21v-9h18v9zM3 16q3-3 6 0t6 0t6 0M8 12V8m8 4V8m-4 4V5'],
    ['diff', 'فاصله تاریخ‌ها', 'M3 4v16M21 4v16M6 12h12m-3-3 3 3-3 3M9 9l-3 3 3 3'],
    ['timezone', 'ساعت جهانی', 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 6v6l4 2'],
    ['calc', 'جمع و تفریق', 'M3 12h18M7 4v6M4 7h6m4 10h6'],
    ['events', 'مناسبت‌ها', 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15l3 3 5-5'],
  ],
  rules: [],
  byId(id) { return document.getElementById(id); },
  escape(value) {
    return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  },
  key(ev) { return ev.id || [ev.cal, ev.y, ev.m, ev.d, ev.fa].join('|'); },
  catalog() {
    return new Map([...CalendarEvents.getPersonalEvents(), ...CalendarEvents.datedEvents,
      ...CalendarEvents.recurringEvents, ...CalendarEvents.floatingEvents].map(ev => [this.key(ev), ev]));
  },
  date(jdn, cal = 'jalali') {
    return CalendarEngine.formatDate(cal, CalendarEngine.fromJdn(cal, jdn)).textFa;
  },
  // Expand annual rules offline, skipping dates absent in non-leap years.
  // Refresh the 12-year window whenever the app starts.
  occurrences(ev, rule, now = new Date()) {
    const { cal, y, m, d } = ev;
    const today = CalendarEngine.gregorianToJdn(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const first = y || CalendarEngine.fromJdn(cal, today).year;
    const results = [];
    for (let year = first; year <= first + (y ? 0 : 12); year++) {
      if (!ev.resolveJdn && !CalendarEngine.validate(cal, year, m, d).valid) continue;
      const jdn = ev.resolveJdn ? ev.resolveJdn(year) : CalendarEngine.toJdn(cal, year, m, d);
      if (!jdn) continue;
      const trigger = jdn - rule.before;
      if (trigger < today || (trigger === today && rule.time <= Utils.pad2(now.getHours()) + ':' + Utils.pad2(now.getMinutes()))) continue;
      const g = CalendarEngine.jdnToGregorian(trigger);
      const at = String(g.year) + Utils.pad2(g.month) + Utils.pad2(g.day) + rule.time.replace(':', '');
      results.push({ id: rule.id, at, title: ev.fa, date: this.date(jdn), trigger, jdn });
    }
    return results;
  },
  restore(list) {
    const events = this.catalog();
    this.rules = (Array.isArray(list) ? list : []).filter(r => r && events.has(r.id) &&
      [0, 1, 3, 7].includes(r.before) && typeof r.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time));
    this.sync();
  },
  sync() {
    const catalog = this.catalog();
    this.rules = this.rules.filter(r => catalog.has(r.id));
    const entries = this.rules.flatMap(r => this.occurrences(catalog.get(r.id), r))
      .sort((a, b) => a.at.localeCompare(b.at));
    try { localStorage.setItem('taraz_reminders', JSON.stringify(this.rules)); }
    catch { AppUI.showToast('فضای ذخیره‌سازی در دسترس نیست'); return false; }
    Phone.schedule(entries);
    if (this.ready) this.render();
    return true;
  },
  init() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('taraz_reminders') || '[]'); } catch {}
    this.restore(list);
    this.ready = true;
    const el = id => this.byId(id);
    el('customize').onclick = () => {
      el('home-options').hidden = !el('home-options').hidden;
      this.render();
    };
    el('home-date').onclick = () => {
      AppUI.openCalendarModal();
      AppUI.setCalendarModalFromJdn(CalendarEngine.getTodayJdn());
    };
    el('all-events').onclick = () => this.go('events');
    el('add-event').onclick = () => {
      this.go('events');
      AppUI.el.personalEventForm.classList.remove('hidden');
      AppUI.el.personalEventForm.classList.add('flex');
      el('pe-alert').checked = true;
      AppUI.el.peTitle.focus();
    };
    Phone.init();
    el('alert-close').onclick = () => this.close();
    el('alert-overlay').onclick = e => { if (e.target === el('alert-overlay')) this.close(); };
    this.alertFields = [
      ['alert-before', 'روز اعلان', 0], ['alert-hour', 'ساعت', 24], ['alert-minute', 'دقیقه', 60]
    ].map(([id, name, count]) => {
      const select = el(id);
      for (let i = 0; i < count; i++) select.add(new Option(Utils.pad2(i), Utils.pad2(i)));
      const field = Dropdowns.create(select.parentElement, select, name, 'h-10 text-xs', count ? 90 : 155);
      field.menu.onclick = e => {
        const option = e.target.closest('[role=option]');
        if (!option) return;
        select.value = option.value;
        Dropdowns.close(true);
        this.syncAlertFields();
        this.preview();
      };
      return field;
    });
    el('alert-save').onclick = () => this.save(false);
    el('alert-remove').onclick = () => this.save(true);
    window.refreshTaraz = () => { this.render(); };
    window.openTarazHome = () => {
      if (!Toolbox.panel.hidden) Toolbox.close();
      this.close();
      AppUI.closeSettings();
      AppUI.closeCalendarModal();
      AppUI.switchMainTab('section-home');
      window.scrollTo(0, 0);
    };
    setInterval(() => {
      if (!document.hidden && !el('section-home').classList.contains('hidden')) this.render();
    }, 60000);
  },
  go(id) {
    AppUI.switchMainTab(id === 'unit' ? 'section-unit' : 'section-date');
    if (id !== 'unit') {
      AppUI.switchDateSubtab('sub-date-' + id);
      document.querySelector('[data-subtab="sub-date-' + id + '"]')?.scrollIntoView({block:'nearest', inline:'center'});
    }
    window.scrollTo(0, 0);
  },
  syncAlertFields() {
    for (const { selectEl, menu, labelSpan } of this.alertFields) {
      labelSpan.textContent = Utils.formatDigits(selectEl.selectedOptions[0].text);
      menu.innerHTML = [...selectEl.options].map(opt =>
        '<button type="button" role="option" tabindex="-1" aria-selected="' + opt.selected +
        '" value="' + opt.value + '">' + Utils.formatDigits(opt.text) + '</button>'
      ).join('');
    }
  },
  open(ev) {
    this.current = ev;
    const pinned=Toolbox.read('counts').includes(this.key(ev));
    const pin=this.byId('pin-event');
    pin.hidden=!pinned && !Calc.next(ev,CalendarEngine.getTodayJdn());
    pin.textContent=pinned?'حذف شمارش معکوس':'＋ شمارش معکوس در خانه';
    const rule = this.rules.find(r => r.id === this.key(ev));
    this.byId('alert-title').textContent = ev.fa;
    this.byId('alert-before').value = rule?.before ?? 0;
    const [hour, minute] = (rule?.time || '09:00').split(':');
    this.byId('alert-hour').value = hour;
    this.byId('alert-minute').value = minute;
    this.syncAlertFields();
    this.byId('alert-remove').hidden = !rule;
    this.byId('alert-overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    this.preview();
  },
  close() {
    Dropdowns.close();
    this.byId('alert-overlay').hidden = true;
    document.body.style.overflow = '';
  },
  preview() {
    const rule = { id: this.key(this.current), time: this.byId('alert-hour').value + ':' + this.byId('alert-minute').value,
      before: Number(this.byId('alert-before').value) };
    const next = rule.time && this.occurrences(this.current, rule)[0];
    this.byId('export-alarm').disabled = this.byId('alert-save').disabled = !next;
    this.byId('alert-preview').textContent = next ?
      'اعلان بعدی در ' + this.date(next.trigger) + '، ساعت ' + Utils.formatDigits(rule.time) +
        (this.current.y ? ' • یک‌بار' : ' • هر سال') :
      'برای این مناسبت ساعت یا روزی در آینده انتخاب کنید.';
    return next && rule;
  },
  save(remove) {
    const rule = this.preview();
    if (!remove && !rule) return;
    const previous=this.rules;
    this.rules = this.rules.filter(r => r.id !== this.key(this.current));
    if (!remove) this.rules.push(rule);
    const ok = this.sync();
    if (!ok) {this.rules=previous; return false;}
    this.close();
    AppUI.renderEventSearch();
    AppUI.showToast(remove ? 'یادآور حذف شد' : 'یادآور ذخیره شد');
    return ok;
  },
  render() {
    const el = id => this.byId(id);
    const today = CalendarEngine.getTodayJdn();
    const settings = AppUI.settings;
    const chosen = Array.isArray(settings.shortcuts) ? settings.shortcuts : ['convert', 'unit', 'age', 'timezone'];
    const ordered = [...new Set(chosen)].map(key=>this.tools.find(([id])=>id===key)).filter(Boolean);
    const editing = !el('home-options').hidden;
    el('home-date').innerHTML = `<span>امروز، ${CalendarEngine.getWeekday(today).fa}</span>
      <strong>${this.date(today)}</strong>
      <span>${this.date(today, 'gregorian')} &nbsp; • &nbsp; ${this.date(today, 'islamic')}</span>`;
    Phone.card(today, editing);
    el('customize').textContent = editing ? 'تمام' : 'شخصی‌سازی';
    el('home-tools').innerHTML = ordered.map(([id, name, path]) =>
      `<button data-tool="${id}"><svg viewBox="0 0 24 24"><path d="${path}"/></svg>${name}</button>`).join('');
    for (const btn of el('home-tools').children) btn.onclick = () => Toolbox.launch({kind:btn.dataset.tool});
    const order=el('tool-order');
    order.hidden=!editing || ordered.length<2;
    if (editing) {
      order.innerHTML='<p>ترتیب میان‌برها از راست به چپ</p>'+ordered.map(([,title],i)=>
        '<div class="tool-line"><span>'+Utils.formatDigits(i+1)+' · '+title+'</span><button aria-label="انتقال به قبل" '+(!i?'disabled':'')+'>↑</button><button aria-label="انتقال به بعد" '+(i===ordered.length-1?'disabled':'')+'>↓</button></div>').join('');
      order.querySelectorAll('button').forEach((btn,n)=>btn.onclick=()=>{
        const i=Math.floor(n/2), j=i+(n%2?1:-1);
        const ids=ordered.map(([id])=>id);
        [ids[i],ids[j]]=[ids[j],ids[i]];
        settings.shortcuts=ids;
        AppUI.saveSettings();
        this.render();
        order.querySelectorAll('button')[2*j+n%2]?.focus({preventScroll:true});
      });
      el('home-options').innerHTML = [...this.tools, ['agenda', 'هفت روز پیش رو']].map(([id, name]) =>
        `<label><input type="checkbox" value="${id}" ${(id === 'agenda' ? settings.agenda !== false : chosen.includes(id)) ? 'checked' : ''}> ${name}</label>`).join('');
      el('home-options').onchange = e => {
        const { value, checked } = e.target;
        if (value === 'agenda') settings.agenda = checked;
        else settings.shortcuts = checked ? [...chosen, value] : chosen.filter(id => id !== value);
        AppUI.saveSettings();
        this.render();
        el('home-options').querySelector('input[value="' + value + '"]').focus({preventScroll:true});
      };
    }
    el('agenda-panel').hidden = settings.agenda === false;
    const agenda = [];
    for (let i = 0; i < 7; i++) {
      for (const ev of CalendarEvents.getEventsForJdn(today + i)) {
        const j = CalendarEngine.jdnToJalali(today + i);
        const label = i === 0 ? 'امروز' : i === 1 ? 'فردا' :
          Utils.formatDigits(j.day) + ' ' + CalendarEngine.monthNames.jalali.fa[j.month - 1];
        agenda.push({ ev, label });
      }
    }
    el('agenda').innerHTML = agenda.map(({ ev, label }) =>
      `<button class="home-row"><small>${label}</small><span>${this.escape(ev.fa)}</span><b>${this.rules.some(r => r.id === this.key(ev)) ? 'ویرایش' : 'یادآور'}</b></button>`
    ).join('') || '<p>مناسبتی در این هفته ثبت نشده است.</p>';
    [...el('agenda').children].forEach((btn, i) => { if (agenda[i]) btn.onclick = () => this.open(agenda[i].ev); });
    const catalog = this.catalog();
    Toolbox.renderCounts(catalog,today);
    const reminders = this.rules.filter(r => catalog.has(r.id)).map(r => ({
      ev: catalog.get(r.id), next: this.occurrences(catalog.get(r.id), r)[0], time: r.time
    })).sort((a,b) => (a.next?.trigger ?? Infinity) - (b.next?.trigger ?? Infinity) || a.time.localeCompare(b.time));
    el('home-reminders').innerHTML = reminders.map(({ ev, next, time }) =>
      `<button class="home-row"><span>${this.escape(ev.fa)}<small>${next ? this.date(next.trigger) + ' • ' + Utils.formatDigits(time) : 'زمان اعلان گذشته است'}</small></span><b>ویرایش</b></button>`
    ).join('') || '<p>از فهرست مناسبت‌ها یک یادآور انتخاب کنید.</p>';
    reminders.forEach(({ ev }, i) => el('home-reminders').children[i].onclick = () => this.open(ev));
    el('export-alarms').hidden = !reminders.some(r=>r.next);
  },
};
