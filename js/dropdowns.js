'use strict';

// One floating list for each field. Mount outside scrolling forms to avoid clipping.
const Dropdowns = {
  current: null,
  create(wrapper, selectEl, name, size = 'h-10 text-xs', minWidth = 140) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'taraz-select ' + size;
    trigger.id = selectEl.id + '-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    const labelSpan = document.createElement('span');
    labelSpan.id = selectEl.id + '-value';
    const title = document.createElement('span');
    title.className = 'sr-only';
    title.id = selectEl.id + '-name';
    title.textContent = name;
    trigger.setAttribute('aria-labelledby', title.id + ' ' + labelSpan.id);
    const chevron = AppUI.createChevronSvg('w-4 h-4');
    trigger.append(title, labelSpan, chevron);
    wrapper.appendChild(trigger);

    const menu = document.createElement('div');
    menu.id = selectEl.id + '-menu';
    menu.className = 'taraz-options month-menu-scroll hidden';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', name);
    trigger.setAttribute('aria-controls', menu.id);
    document.body.appendChild(menu);
    const field = { selectEl, trigger, labelSpan, chevron, menu, minWidth };
    trigger.onclick = e => {
      e.stopPropagation();
      if (this.current === field) this.close();
      else this.open(field);
    };
    trigger.onkeydown = e => {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        this.open(field);
      }
    };
    menu.onkeydown = e => {
      const options = [...menu.children];
      const i = options.indexOf(document.activeElement);
      const next = { ArrowDown:i+1, ArrowUp:i-1, Home:0, End:options.length-1 }[e.key];
      if (next !== undefined) {
        e.preventDefault();
        options[(next + options.length) % options.length]?.focus();
      } else if (e.key === 'Tab') this.close(true);
    };
    return field;
  },
  position() {
    if (!this.current) return;
    const {trigger, menu, minWidth} = this.current;
    const rect = trigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const width = viewport?.width || document.documentElement.clientWidth;
    const height = viewport?.height || window.innerHeight;
    const top = viewport?.offsetTop || 0;
    const left = viewport?.offsetLeft || 0;
    if (!rect.width || rect.bottom < top || rect.top > top + height) return this.close();
    const w = Math.min(width - 20, Math.max(rect.width, minWidth));
    const below = height + top - rect.bottom - 16;
    const above = rect.top - top - 16;
    menu.style.width = w + 'px';
    menu.style.left = Math.max(left+10, Math.min(rect.left, left+width-w-10)) + 'px';
    const up = below < Math.min(menu.scrollHeight+2, 256) && above > below;
    menu.style.maxHeight = Math.min(256, Math.max(50, up ? above : below)) + 'px';
    menu.style.top = (up ? rect.top - menu.offsetHeight - 6 : rect.bottom + 6) + 'px';
  },
  open(field) {
    this.close();
    field.prepare?.();
    this.current = field;
    field.trigger.setAttribute('aria-expanded', 'true');
    field.menu.classList.remove('hidden');
    this.position();
    const active = field.menu.querySelector('[aria-selected=true]') || field.menu.firstElementChild;
    if (active) {
      active.focus({preventScroll:true});
      field.menu.scrollTop = active.offsetTop - (field.menu.clientHeight - active.offsetHeight)/2;
    }
  },
  close(restoreFocus = false) {
    if (!this.current) return false;
    const {menu, trigger} = this.current;
    this.current = null;
    trigger.setAttribute('aria-expanded', 'false');
    menu.classList.add('hidden');
    if (restoreFocus) trigger.focus({preventScroll:true});
    return true;
  },
  bind() {
    document.addEventListener('click', () => this.close());
    window.addEventListener('resize', () => this.position());
    window.visualViewport?.addEventListener('resize', () => this.position());
    document.addEventListener('scroll', e => {
      if (this.current && e.target !== this.current.menu) this.position();
    }, true);
  },
};
