'use strict';

    /* =========================================================================
       ۶. کنترلر رابط کاربری و وضعیت برنامه (AppUI)
       ========================================================================= */
    const ColorPalettes = [
      { id: 'indigo', fa: 'نیلی کلاسیک', en: 'Indigo', primary: '#4f46e5', soft: '#818cf8' },
      { id: 'emerald', fa: 'زمردی', en: 'Emerald', primary: '#059669', soft: '#34d399' },
      { id: 'ocean', fa: 'اقیانوسی', en: 'Ocean', primary: '#0284c7', soft: '#38bdf8' },
      { id: 'violet', fa: 'بنفش سلطنتی', en: 'Violet', primary: '#7c3aed', soft: '#a78bfa' },
      { id: 'rose', fa: 'یاقوتی', en: 'Rose', primary: '#e11d48', soft: '#fb7185' },
      { id: 'amber', fa: 'کهربایی', en: 'Amber', primary: '#d97706', soft: '#fbbf24' },
    ];

    const DefaultSettings = {
      palette: 'indigo',
      themeMode: 'auto', // 'light' | 'dark' | 'auto'
      showEnglishSub: true,
      hijriOffset: 0, // -2 .. +2
      defaultCalendar: 'jalali',
      startTab: 'section-home',
      defaultTz: 'Asia/Tehran',
      calWeekStart: 'sat', // 'sat' | 'sun' | 'mon'
      calSecondary: 'gregorian', // 'none' | 'gregorian' | 'islamic'
      calShowEventDot: true,
      copyFormat: 'number', // 'number' | 'with_unit'
      thousandSeparator: true,
      defaultPrecision: 'auto', // 'auto' | '2' | '4'
    };

    const AppUI = {
      settingsStorageKey: 'app_settings_v1',
      settings: { ...DefaultSettings },
      _resetConfirmArmed: false,
      _toastTimer: null,

      state: {
        convertCalType: 'jalali',
        diffCalType: 'jalali',
        calcCalType: 'jalali',
        calcOp: 'add',
        ageCalType: 'jalali',
        tzSource: 'Asia/Tehran',
        eventCat: 'all',
        activeCategory: 'length',
        sourceByCat: {},
        precisionByCat: {},
        pinnedByCat: {},
        lastConvJdn: null,
        lastCalcJdn: null,
        calModalType: 'jalali',
        calModalYear: null,
        calModalMonth: null,
        calModalSelectedJdn: null,
      },

      init() {
        this.cacheDOM();
        this.loadPreferences();
        this.initMonthDropdowns();
        this.initUnitDropdown();
        this.initTimezoneDropdown();
        this.initPersonalCalDropdown();
        this.initSettingsDefaultTzDropdown();
        this.bindEvents();
        this.setupDateConverter();
        this.setupDateDiff();
        this.setupDateCalc();
        this.setupDateAge();
        this.setupUnitConverter();
        Toolbox.init();
        Home.init();
        this.switchMainTab(location.hash === '#home' ? 'section-home' : this.settings.startTab);
        document.body.classList.remove('starting');
      },

      cacheDOM() {
        this.el = {
          btnCalendarOpen: document.getElementById('btn-calendar-open'),
          calendarModal: document.getElementById('calendar-modal'),
          btnCalendarClose: document.getElementById('btn-calendar-close'),
          btnCalModalToday: document.getElementById('btn-cal-modal-today'),
          calModalSubtitle: document.getElementById('cal-modal-subtitle'),
          calModalTypeBtns: document.querySelectorAll('.calmodal-type-btn'),
          btnCalPrevYear: document.getElementById('btn-cal-prev-year'),
          btnCalPrevMonth: document.getElementById('btn-cal-prev-month'),
          btnCalNextMonth: document.getElementById('btn-cal-next-month'),
          btnCalNextYear: document.getElementById('btn-cal-next-year'),
          calModalMonthLabel: document.getElementById('cal-modal-month-label'),
          calModalWeekdays: document.getElementById('cal-modal-weekdays'),
          calModalGrid: document.getElementById('cal-modal-grid'),
          calDetailWeekday: document.getElementById('cal-detail-weekday'),
          btnCalModalApply: document.getElementById('btn-cal-modal-apply'),
          calDetailJalali: document.getElementById('cal-detail-jalali'),
          calDetailGregorian: document.getElementById('cal-detail-gregorian'),
          calDetailIslamic: document.getElementById('cal-detail-islamic'),
          calDetailEvents: document.getElementById('cal-detail-events'),
          specialDateAudio: document.getElementById('special-date-audio'),

          btnThemeToggle: document.getElementById('btn-theme-toggle'),
          btnDigitToggle: document.getElementById('btn-digit-toggle'),
          btnSettingsOpen: document.getElementById('btn-settings-open'),
          settingsModal: document.getElementById('settings-modal'),
          settingsSheet: document.getElementById('settings-sheet'),
          btnSettingsClose: document.getElementById('btn-settings-close'),
          settingsPaletteGrid: document.getElementById('settings-palette-grid'),
          setThemeBtns: document.querySelectorAll('.set-theme-btn'),
          toggleShowEn: document.getElementById('toggle-show-en'),
          setHijriBtns: document.querySelectorAll('.set-hijri-btn'),
          setHijriOffsetBadge: document.getElementById('set-hijri-offset-badge'),
          setDefCalBtns: document.querySelectorAll('.set-defcal-btn'),
          setStartTabBtns: document.querySelectorAll('.set-starttab-btn'),
          setDefaultTzSelect: document.getElementById('set-default-tz'),
          setDefaultTzWrapper: document.getElementById('set-default-tz-wrapper'),
          setCalWeekBtns: document.querySelectorAll('.set-calweek-btn'),
          setCalSecBtns: document.querySelectorAll('.set-calsec-btn'),
          toggleCalEventDot: document.getElementById('toggle-cal-event-dot'),
          setCopyBtns: document.querySelectorAll('.set-copy-btn'),
          toggleThousandSep: document.getElementById('toggle-thousand-sep'),
          setDefPrecBtns: document.querySelectorAll('.set-defprec-btn'),
          btnExportBackup: document.getElementById('btn-export-backup'),
          btnImportBackup: document.getElementById('btn-import-backup'),
          inputImportBackup: document.getElementById('input-import-backup'),
          btnResetSettings: document.getElementById('btn-reset-settings'),

          mainTabs: document.querySelectorAll('.main-tab-btn'),
          sectionDate: document.getElementById('section-date'),
          sectionUnit: document.getElementById('section-unit'),

          dateSubtabs: document.querySelectorAll('.date-subtab-btn'),
          subDateConvert: document.getElementById('sub-date-convert'),
          subDateDiff: document.getElementById('sub-date-diff'),
          subDateCalc: document.getElementById('sub-date-calc'),
          subDateAge: document.getElementById('sub-date-age'),
          subDateTimezone: document.getElementById('sub-date-timezone'),
          subDateEvents: document.getElementById('sub-date-events'),

          // تبدیل تاریخ
          calSourceBtns: document.querySelectorAll('.cal-source-btn'),
          convDay: document.getElementById('conv-day'),
          convMonth: document.getElementById('conv-month'),
          convYear: document.getElementById('conv-year'),
          btnPrevDay: document.getElementById('btn-prev-day'),
          btnToday: document.getElementById('btn-today'),
          btnNextDay: document.getElementById('btn-next-day'),
          convError: document.getElementById('conv-error'),
          convErrorText: document.getElementById('conv-error-text'),
          convResults: document.getElementById('conv-results'),
          resWeekday: document.getElementById('res-weekday'),
          resTodayBadge: document.getElementById('res-today-badge'),
          resWeekdayEn: document.getElementById('res-weekday-en'),
          resJalaliLeap: document.getElementById('res-jalali-leap'),
          resJalaliText: document.getElementById('res-jalali-text'),
          resJalaliNum: document.getElementById('res-jalali-num'),
          resJalaliEn: document.getElementById('res-jalali-en'),
          resGregorianLeap: document.getElementById('res-gregorian-leap'),
          resGregorianText: document.getElementById('res-gregorian-text'),
          resGregorianNum: document.getElementById('res-gregorian-num'),
          resGregorianEn: document.getElementById('res-gregorian-en'),
          resIslamicLeap: document.getElementById('res-islamic-leap'),
          resIslamicText: document.getElementById('res-islamic-text'),
          resIslamicNum: document.getElementById('res-islamic-num'),
          resIslamicEn: document.getElementById('res-islamic-en'),
          copyCalBtns: document.querySelectorAll('.copy-cal-btn'),
          btnGotoEventSearch: document.getElementById('btn-goto-event-search'),
          dailyEventsList: document.getElementById('daily-events-list'),
          dailyEventsLunarNote: document.getElementById('daily-events-lunar-note'),

          // اختلاف تاریخ
          diffCalBtns: document.querySelectorAll('.diff-cal-btn'),
          btnDiff1Today: document.getElementById('btn-diff1-today'),
          diff1Day: document.getElementById('diff1-day'),
          diff1Month: document.getElementById('diff1-month'),
          diff1Year: document.getElementById('diff1-year'),
          btnDiffSwap: document.getElementById('btn-diff-swap'),
          btnDiff2Today: document.getElementById('btn-diff2-today'),
          diff2Day: document.getElementById('diff2-day'),
          diff2Month: document.getElementById('diff2-month'),
          diff2Year: document.getElementById('diff2-year'),
          diffError: document.getElementById('diff-error'),
          diffErrorText: document.getElementById('diff-error-text'),
          diffResultCard: document.getElementById('diff-result-card'),
          diffTotalDays: document.getElementById('diff-total-days'),
          diffTotalDaysEn: document.getElementById('diff-total-days-en'),
          diffYears: document.getElementById('diff-years'),
          diffYearsEn: document.getElementById('diff-years-en'),
          diffMonths: document.getElementById('diff-months'),
          diffMonthsEn: document.getElementById('diff-months-en'),
          diffDays: document.getElementById('diff-days'),
          diffDaysEn: document.getElementById('diff-days-en'),
          diffSummaryNote: document.getElementById('diff-summary-note'),

          // جمع و تفریق تاریخ
          calcCalBtns: document.querySelectorAll('.calc-cal-btn'),
          calcDay: document.getElementById('calc-day'),
          calcMonth: document.getElementById('calc-month'),
          calcYear: document.getElementById('calc-year'),
          calcOpBtns: document.querySelectorAll('.calc-op-btn'),
          calcAddYears: document.getElementById('calc-add-years'),
          calcAddMonths: document.getElementById('calc-add-months'),
          calcAddWeeks: document.getElementById('calc-add-weeks'),
          calcAddDays: document.getElementById('calc-add-days'),
          calcQuickBtns: document.querySelectorAll('.calc-quick-btn'),
          btnCalcToday: document.getElementById('btn-calc-today'),
          calcError: document.getElementById('calc-error'),
          calcErrorText: document.getElementById('calc-error-text'),
          calcResultCard: document.getElementById('calc-result-card'),
          calcResWeekday: document.getElementById('calc-res-weekday'),
          calcResWeekdayEn: document.getElementById('calc-res-weekday-en'),
          btnCalcOpen: document.getElementById('btn-calc-open'),
          calcResJalali: document.getElementById('calc-res-jalali'),
          calcResJalaliEn: document.getElementById('calc-res-jalali-en'),
          calcResGregorian: document.getElementById('calc-res-gregorian'),
          calcResGregorianEn: document.getElementById('calc-res-gregorian-en'),
          calcResIslamic: document.getElementById('calc-res-islamic'),
          calcResIslamicEn: document.getElementById('calc-res-islamic-en'),
          copyCalcBtns: document.querySelectorAll('.copy-calc-btn'),

          // محاسبه سن
          ageCalBtns: document.querySelectorAll('.age-cal-btn'),
          ageDay: document.getElementById('age-day'),
          ageMonth: document.getElementById('age-month'),
          ageYear: document.getElementById('age-year'),
          ageError: document.getElementById('age-error'),
          ageErrorText: document.getElementById('age-error-text'),
          ageResultCard: document.getElementById('age-result-card'),
          ageYears: document.getElementById('age-years'),
          ageYearsEn: document.getElementById('age-years-en'),
          ageMonths: document.getElementById('age-months'),
          ageMonthsEn: document.getElementById('age-months-en'),
          ageDays: document.getElementById('age-days'),
          ageDaysEn: document.getElementById('age-days-en'),
          ageBirthWeekday: document.getElementById('age-birth-weekday'),
          ageBirthWeekdayEn: document.getElementById('age-birth-weekday-en'),
          ageNextBday: document.getElementById('age-next-bday'),
          ageNextBdaySub: document.getElementById('age-next-bday-sub'),
          ageTotalDays: document.getElementById('age-total-days'),
          ageTotalDaysEn: document.getElementById('age-total-days-en'),
          ageTotalWeeks: document.getElementById('age-total-weeks'),
          ageTotalWeeksEn: document.getElementById('age-total-weeks-en'),
          ageTotalHours: document.getElementById('age-total-hours'),
          ageTotalHoursEn: document.getElementById('age-total-hours-en'),

          // ساعت جهانی
          btnTzNow: document.getElementById('btn-tz-now'),
          tzSourceWrapper: document.getElementById('tz-source-wrapper'),
          tzSourceSelect: document.getElementById('tz-source-city'),
          tzTimeInput: document.getElementById('tz-time-input'),
          tzSearchInput: document.getElementById('tz-search-input'),
          btnClearTzSearch: document.getElementById('btn-clear-tz-search'),
          tzSearchCount: document.getElementById('tz-search-count'),
          tzResultsList: document.getElementById('tz-results-list'),

          // رویدادها
          btnTogglePersonalForm: document.getElementById('btn-toggle-personal-form'),
          personalEventForm: document.getElementById('personal-event-form'),
          peTitle: document.getElementById('pe-title'),
          peCalWrapper: document.getElementById('pe-cal-wrapper'),
          peCalSelect: document.getElementById('pe-cal'),
          peDay: document.getElementById('pe-day'),
          peMonth: document.getElementById('pe-month'),
          peYear: document.getElementById('pe-year'),
          btnSavePersonalEvent: document.getElementById('btn-save-personal-event'),
          eventSearchInput: document.getElementById('event-search-input'),
          btnClearEventSearch: document.getElementById('btn-clear-event-search'),
          eventCatBtns: document.querySelectorAll('.event-cat-btn'),
          eventSearchCount: document.getElementById('event-search-count'),
          eventSearchResults: document.getElementById('event-search-results'),

          // مبدل واحد
          unitCategoryBar: document.getElementById('unit-category-bar'),
          unitPrecisionGroup: document.getElementById('unit-precision-group'),
          precisionBtns: document.querySelectorAll('.precision-btn'),
          unitInput: document.getElementById('unit-input'),
          btnClearUnit: document.getElementById('btn-clear-unit'),
          unitSourceWrapper: document.getElementById('unit-source-wrapper'),
          unitSourceSelect: document.getElementById('unit-source-select'),
          unitCalcPreview: document.getElementById('unit-calc-preview'),
          unitCalcPreviewVal: document.getElementById('unit-calc-preview-val'),
          unitEmptyState: document.getElementById('unit-empty-state'),
          unitResultsList: document.getElementById('unit-results-list'),

          // Toast
          toast: document.getElementById('toast'),
          toastText: document.getElementById('toast-text'),
        };
      },

      createChevronSvg(sizeClass = 'w-4 h-4') {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2.2');
        svg.setAttribute('class', `${sizeClass} text-slate-400 shrink-0 transition-transform duration-200`);
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        path.setAttribute('d', 'M19 9l-7 7-7-7');
        svg.appendChild(path);
        return svg;
      },

      updateDigitToggleButton() {
        if (this.el.btnDigitToggle) {
          const isFa = Utils.digitMode === 'fa';
          const flagHtml = Utils.renderFlagHtml(isFa ? 'ir' : 'us', isFa ? 'Iran' : 'United States', 'sm');
          this.el.btnDigitToggle.innerHTML = `${flagHtml}<span class="leading-none inline-block translate-y-[0.5px]" style="font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;">${isFa ? 'FA' : 'EN'}</span>`;
        }
      },

      loadPreferences() {
        try {
          const savedDigit = localStorage.getItem('app_digit_mode');
          if (savedDigit === 'en' || savedDigit === 'fa') Utils.digitMode = savedDigit;
        } catch (e) {}
        this.updateDigitToggleButton();

        try {
          const savedPinned = localStorage.getItem('app_pinned_units');
          if (savedPinned) this.state.pinnedByCat = JSON.parse(savedPinned) || {};
        } catch (e) {}

        try {
          const raw = localStorage.getItem(this.settingsStorageKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              this.settings = { ...DefaultSettings, ...parsed };
            }
          } else {
            const legacyTheme = localStorage.getItem('app_theme');
            if (legacyTheme === 'dark' || legacyTheme === 'light') {
              this.settings.themeMode = legacyTheme;
            }
          }
        } catch (e) {}

        this.applyRuntimeSettings(true);
      },

      saveSettings() {
        try {
          localStorage.setItem(this.settingsStorageKey, JSON.stringify(this.settings));
          if (this.settings.themeMode === 'dark' || this.settings.themeMode === 'light') {
            localStorage.setItem('app_theme', this.settings.themeMode);
          } else {
            localStorage.removeItem('app_theme');
          }
        } catch (e) {}
      },

      savePinnedUnits() {
        try {
          localStorage.setItem('app_pinned_units', JSON.stringify(this.state.pinnedByCat));
        } catch (e) {}
      },

      applyThemeMode() {
        const mode = this.settings.themeMode || 'auto';
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const shouldDark = mode === 'dark' || (mode === 'auto' && prefersDark);
        document.documentElement.classList.toggle('dark', shouldDark);
        document.querySelector('meta[name=theme-color]').content=shouldDark?'#020617':'#f1f5f9';
      },

      applyRuntimeSettings(isInitialLoad = false) {
        const validPalette = ColorPalettes.some((p) => p.id === this.settings.palette) ? this.settings.palette : 'indigo';
        this.settings.palette = validPalette;
        document.documentElement.setAttribute('data-palette', validPalette);

        this.applyThemeMode();
        document.body.classList.toggle('hide-en-sub', !this.settings.showEnglishSub);

        Utils.useThousandSeparator = Boolean(this.settings.thousandSeparator);
        CalendarEngine.hijriOffset = Math.max(-2, Math.min(2, Number(this.settings.hijriOffset) || 0));

        if (isInitialLoad) {
          this.state.convertCalType = this.settings.defaultCalendar || 'jalali';
          this.state.diffCalType = this.settings.defaultCalendar || 'jalali';
          this.state.calcCalType = this.settings.defaultCalendar || 'jalali';
          this.state.ageCalType = this.settings.defaultCalendar || 'jalali';
          this.state.calModalType = this.settings.defaultCalendar || 'jalali';
          this.state.tzSource = this.settings.defaultTz || 'Asia/Tehran';
          this.updateCalSourceButtonsUI(this.state.convertCalType);
          this.updateDiffCalButtonsUI(this.state.diffCalType);
          this.updateCalcCalButtonsUI(this.state.calcCalType);
          this.updateAgeCalButtonsUI(this.state.ageCalType);
        }
      },

      openSettings() {
        this._resetConfirmArmed = false;
        this.renderSettingsUI();
        this.el.settingsModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      },

      closeSettings() {
        Dropdowns.close(true);
        this.el.settingsModal.classList.add('hidden');
        document.body.style.overflow = '';
        this._resetConfirmArmed = false;
      },

      setSwitchVisual(btn, isOn) {
        if (!btn) return;
        btn.setAttribute('aria-checked', String(isOn));
        btn.classList.toggle('bg-indigo-600', isOn);
        btn.classList.toggle('bg-slate-300', !isOn);
        btn.classList.toggle('dark:bg-slate-700', !isOn);
        const knob = btn.querySelector('span');
        if (knob) {
          knob.classList.toggle('-translate-x-5', isOn);
          knob.classList.toggle('translate-x-0', !isOn);
        }
      },

      renderSettingsUI() {
        if (this.el.settingsPaletteGrid) {
          this.el.settingsPaletteGrid.innerHTML = ColorPalettes.map((p) => {
            const active = this.settings.palette === p.id;
            return `
              <button
                type="button"
                data-set-palette="${p.id}"
                class="set-palette-btn relative p-2.5 rounded-2xl border text-right transition-all active:scale-95 ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/15 ring-2 ring-indigo-500/25'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                }"
              >
                <div class="flex items-center justify-between mb-1.5">
                  <span class="flex items-center -space-x-1.5 space-x-reverse">
                    <span class="w-5 h-5 rounded-full ring-2 ring-white dark:ring-slate-900 shadow-sm" style="background:${p.primary}"></span>
                    <span class="w-4 h-4 rounded-full ring-2 ring-white dark:ring-slate-900" style="background:${p.soft}"></span>
                  </span>
                  ${active ? '<svg class="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>' : ''}
                </div>
                <div class="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">${p.fa}</div>
                <div class="text-[9px] text-slate-400 dark:text-slate-500 truncate">${p.en}</div>
              </button>
            `;
          }).join('');

          this.el.settingsPaletteGrid.querySelectorAll('.set-palette-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              this.settings.palette = btn.getAttribute('data-set-palette');
              this.applyRuntimeSettings(false);
              this.saveSettings();
              this.renderSettingsUI();
              const chosen = ColorPalettes.find((x) => x.id === this.settings.palette);
              this.showToast(`پالت رنگی «${chosen ? chosen.fa : ''}» فعال شد`);
            });
          });
        }

        this.el.setThemeBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-theme') === this.settings.themeMode;
          btn.className = `set-theme-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        this.setSwitchVisual(this.el.toggleShowEn, Boolean(this.settings.showEnglishSub));
        this.setSwitchVisual(this.el.toggleThousandSep, Boolean(this.settings.thousandSeparator));
        this.setSwitchVisual(this.el.toggleCalEventDot, Boolean(this.settings.calShowEventDot));

        this.el.setCalWeekBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-calweek') === (this.settings.calWeekStart || 'sat');
          btn.className = `set-calweek-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        this.el.setCalSecBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-calsec') === (this.settings.calSecondary || 'gregorian');
          btn.className = `set-calsec-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        const off = Number(this.settings.hijriOffset) || 0;
        if (this.el.setHijriOffsetBadge) {
          this.el.setHijriOffsetBadge.textContent = off === 0 ? '۰ روز (استاندارد)' : `${off > 0 ? '+' : ''}${Utils.formatDigits(String(off))} روز`;
        }
        this.el.setHijriBtns.forEach((btn) => {
          const active = Number(btn.getAttribute('data-set-hijri')) === off;
          btn.className = `set-hijri-btn py-1.5 rounded-lg text-xs font-bold transition-all ${
            active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`;
        });

        this.el.setDefCalBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-defcal') === this.settings.defaultCalendar;
          btn.className = `set-defcal-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        this.el.setStartTabBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-starttab') === this.settings.startTab;
          btn.className = `set-starttab-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        this.el.setCopyBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-copy') === this.settings.copyFormat;
          btn.className = `set-copy-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        this.el.setDefPrecBtns.forEach((btn) => {
          const active = btn.getAttribute('data-set-defprec') === this.settings.defaultPrecision;
          btn.className = `set-defprec-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });

        this.syncSettingsDefaultTzUI();

        if (this.el.btnResetSettings) {
          this.el.btnResetSettings.textContent = this._resetConfirmArmed
            ? 'برای تایید بازنشانی دوباره کلیک کنید'
            : 'بازنشانی تنظیمات به حالت پیش‌فرض';
        }
      },

      /* -------------------- منوهای بازشو اختصاصی (Dropdowns) -------------------- */
      initMonthDropdowns() {
        this.monthDropdowns = new Map();
        const wrappers = document.querySelectorAll('.month-dropdown-wrapper');

        wrappers.forEach((wrapper) => {
          const selectId = wrapper.getAttribute('data-for');
          const heightClass = wrapper.getAttribute('data-height') || 'h-11';
          const textClass = wrapper.getAttribute('data-text') || 'text-xs sm:text-sm';
          const selectEl = document.getElementById(selectId);
          if (!selectEl) return;

          const field = Dropdowns.create(wrapper, selectEl, 'ماه', heightClass + ' ' + textClass, 166);
          this.monthDropdowns.set(selectId, field);
          field.calType = 'jalali';
          field.menu.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-month-val]');
            if (!btn) return;
            selectEl.value = btn.getAttribute('data-month-val');
            this.syncMonthDropdownUI(selectId);
            Dropdowns.close(true);
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          });
        });

        Dropdowns.bind();
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            if (Dropdowns.close(true)) return;
            if (!document.getElementById('alert-overlay').hidden) return Home.close();
            if (this.el.calendarModal && !this.el.calendarModal.classList.contains('hidden')) {
              this.closeCalendarModal();
            }
            if (this.el.settingsModal && !this.el.settingsModal.classList.contains('hidden')) {
              this.closeSettings();
            }
          }
        });
      },

      formatMonthOptionText(calType, monthNum) {
        const names = CalendarEngine.monthNames[calType];
        const primary = Utils.digitMode === 'en' ? names.en[monthNum - 1] : names.fa[monthNum - 1];
        const secondary = Utils.digitMode === 'en' ? names.fa[monthNum - 1] : names.en[monthNum - 1];
        const numStr = Utils.formatDigits(String(monthNum));
        return {
          main: `${numStr} - (${primary})`,
          sub: secondary,
        };
      },

      populateMonthsSelect(selectId, calType, selectedMonth) {
        const selectEl = document.getElementById(selectId);
        if (!selectEl) return;
        const currentVal = selectedMonth || Number(selectEl.value) || 1;
        selectEl.innerHTML = Array.from({ length: 12 }, (_, idx) => {
          const m = idx + 1;
          const fmt = this.formatMonthOptionText(calType, m);
          return `<option value="${m}">${fmt.main}</option>`;
        }).join('');
        selectEl.value = String(Math.max(1, Math.min(12, currentVal)));

        const dd = this.monthDropdowns && this.monthDropdowns.get(selectId);
        if (dd) {
          dd.calType = calType;
          this.syncMonthDropdownUI(selectId);
        }
      },

      syncMonthDropdownUI(selectId) {
        const dd = this.monthDropdowns && this.monthDropdowns.get(selectId);
        if (!dd) return;
        const activeVal = Number(dd.selectEl.value) || 1;
        const activeFmt = this.formatMonthOptionText(dd.calType, activeVal);
        dd.labelSpan.textContent = activeFmt.main;

        dd.menu.innerHTML = Array.from({ length: 12 }, (_, idx) => {
          const m = idx + 1;
          const fmt = this.formatMonthOptionText(dd.calType, m);
          const active = m === activeVal;
          return `
            <button
              type="button"
              role="option"
              data-month-val="${m}"
              aria-selected="${active}" tabindex="-1"
            >
              <span class="text-xs tabular-nums truncate">${fmt.main}</span>
              <span class="flex items-center gap-1.5 shrink-0">
                <span class="en-sub text-[10px] text-slate-400 dark:text-slate-500">${fmt.sub}</span>
              </span>
            </button>
          `;
        }).join('');
      },

      initUnitDropdown() {
        const wrapper = this.el.unitSourceWrapper;
        const selectEl = this.el.unitSourceSelect;
        if (!wrapper || !selectEl) return;

        const field = Dropdowns.create(wrapper, selectEl, 'واحد مبدأ', 'h-12 text-xs sm:text-sm', 224);
        this.unitDropdown = field;
        field.menu.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-unit-val]');
          if (!btn) return;
          selectEl.value = btn.getAttribute('data-unit-val');
          this.state.sourceByCat[this.state.activeCategory] = selectEl.value;
          this.syncUnitDropdownUI();
          Dropdowns.close(true);
          this.updateUnitConversion();
        });
      },

      syncUnitDropdownUI() {
        const dd = this.unitDropdown;
        if (!dd) return;
        const cat = UnitConverterEngine.getCategory(this.state.activeCategory);
        const activeId = dd.selectEl.value || cat.defaultSource;
        const activeUnit = cat.units.find((u) => u.id === activeId) || cat.units[0];

        const activeTitle = Utils.digitMode === 'en' ? activeUnit.nameEn : activeUnit.name;
        dd.labelSpan.textContent = `${activeTitle} (${activeUnit.symbol})`;

        dd.menu.innerHTML = cat.units.map((u) => {
          const active = u.id === activeUnit.id;
          const mainName = Utils.digitMode === 'en' ? u.nameEn : u.name;
          const subName = Utils.digitMode === 'en' ? u.name : u.nameEn;
          return `
            <button
              type="button"
              role="option"
              data-unit-val="${u.id}"
              aria-selected="${active}" tabindex="-1"
            >
              <div class="min-w-0 flex-1">
                <div class="text-xs truncate">${mainName}</div>
                <div class="en-sub text-[10px] text-slate-400 dark:text-slate-500 truncate">${subName}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-semibold" dir="ltr">${u.symbol}</span>
              </div>
            </button>
          `;
        }).join('');
      },

      initTimezoneDropdown() {
        const wrapper = this.el.tzSourceWrapper;
        const selectEl = this.el.tzSourceSelect;
        if (!wrapper || !selectEl) return;

        selectEl.innerHTML = WorldCities.map((c) => `<option value="${c.id}">${c.fa}</option>`).join('');
        selectEl.value = this.state.tzSource || 'Asia/Tehran';

        const field = Dropdowns.create(wrapper, selectEl, 'شهر مبدأ', 'h-12 text-xs sm:text-sm', 265);
        this.tzDropdown = field;
        field.menu.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-tz-val]');
          if (!btn) return;
          const val = btn.getAttribute('data-tz-val');
          selectEl.value = val;
          this.state.tzSource = val;
          this.syncTimezoneDropdownUI();
          Dropdowns.close(true);
          this.updateTimezone();
        });

        this.syncTimezoneDropdownUI();
      },

      syncTimezoneDropdownUI() {
        const dd = this.tzDropdown;
        if (!dd) return;
        const activeCity = WorldCities.find((c) => c.id === this.state.tzSource) || WorldCities[0];
        const title = Utils.digitMode === 'en' ? activeCity.en : activeCity.fa;
        dd.labelSpan.innerHTML = `${Utils.renderFlagHtml(activeCity.flag, activeCity.countryEn, 'sm')}<span class="truncate">${title}</span>`;

        // Build the flag list on demand instead of rendering both menus at startup.
        dd.prepare = () => dd.menu.innerHTML = WorldCities.map((c) => {
          const active = c.id === activeCity.id;
          const sign = c.offset >= 0 ? '+' : '';
          const h = Math.trunc(c.offset);
          const m = Math.round(Math.abs(c.offset - h) * 60);
          const utcStr = m ? `UTC${sign}${h}:${Utils.pad2(m)}` : `UTC${sign}${h}`;
          return `
            <button
              type="button"
              role="option"
              data-tz-val="${c.id}"
              aria-selected="${active}" tabindex="-1"
            >
              <span class="flex items-center gap-2 min-w-0">
                ${Utils.renderFlagHtml(c.flag, c.countryEn, 'sm')}
                <span class="min-w-0">
                  <span class="block text-xs truncate">${c.fa} <span class="text-[10px] font-normal text-slate-400">${c.countryFa}</span></span>
                  <span class="en-sub block text-[10px] text-slate-400 truncate">${c.en}, ${c.countryEn}</span>
                </span>
              </span>
              <span class="flex items-center gap-1.5 shrink-0">
                <span class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-semibold tabular-nums" dir="ltr">${utcStr}</span>
              </span>
            </button>
          `;
        }).join('');
      },

      initPersonalCalDropdown() {
        const wrapper = this.el.peCalWrapper;
        const selectEl = this.el.peCalSelect;
        if (!wrapper || !selectEl) return;

        const field = Dropdowns.create(wrapper, selectEl, 'نوع تقویم');
        this.peCalDropdown = field;
        field.menu.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-pecal-val]');
          if (!btn) return;
          selectEl.value = btn.getAttribute('data-pecal-val');
          this.syncPersonalCalDropdownUI();
          Dropdowns.close(true);
        });

        this.syncPersonalCalDropdownUI();
      },

      syncPersonalCalDropdownUI() {
        const dd = this.peCalDropdown;
        if (!dd) return;
        const opts = [
          { val: 'jalali', fa: 'شمسی', en: 'Jalali' },
          { val: 'gregorian', fa: 'میلادی', en: 'Gregorian' },
        ];
        const activeVal = dd.selectEl.value || 'jalali';
        const activeObj = opts.find((o) => o.val === activeVal) || opts[0];
        dd.labelSpan.textContent = Utils.digitMode === 'en' ? activeObj.en : activeObj.fa;

        dd.menu.innerHTML = opts.map((o) => {
          const active = o.val === activeVal;
          return `
            <button
              type="button"
              role="option"
              data-pecal-val="${o.val}"
              aria-selected="${active}" tabindex="-1"
            >
              <span>${Utils.digitMode === 'en' ? o.en : o.fa}</span>

            </button>
          `;
        }).join('');
      },

      initSettingsDefaultTzDropdown() {
        const wrapper = this.el.setDefaultTzWrapper;
        const selectEl = this.el.setDefaultTzSelect;
        if (!wrapper || !selectEl) return;

        selectEl.innerHTML = WorldCities.map((c) => `<option value="${c.id}">${c.fa}</option>`).join('');
        selectEl.value = this.settings.defaultTz || 'Asia/Tehran';

        const field = Dropdowns.create(wrapper, selectEl, 'شهر پیش‌فرض', 'h-10 text-xs', 220);
        this.settingsTzDropdown = field;
        field.menu.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-set-deftz-val]');
          if (!btn) return;
          const val = btn.getAttribute('data-set-deftz-val');
          this.settings.defaultTz = val;
          this.state.tzSource = val;
          this.el.tzSourceSelect.value = val;
          this.saveSettings();
          this.syncSettingsDefaultTzUI();
          this.syncTimezoneDropdownUI();
          this.updateTimezone();
          Dropdowns.close(true);
          this.showToast('شهر پیش‌فرض ساعت جهانی ذخیره شد');
        });

      },

      syncSettingsDefaultTzUI() {
        const dd = this.settingsTzDropdown;
        if (!dd) return;
        const activeCity = WorldCities.find((c) => c.id === this.settings.defaultTz) || WorldCities[0];
        dd.labelSpan.innerHTML = `${Utils.renderFlagHtml(activeCity.flag, activeCity.countryEn, 'sm')}<span class="truncate">${activeCity.fa} (${activeCity.countryFa})</span>`;

        // Build the flag list on demand instead of rendering both menus at startup.
        dd.prepare = () => dd.menu.innerHTML = WorldCities.map((c) => {
          const active = c.id === activeCity.id;
          return `
            <button
              type="button"
              role="option"
              data-set-deftz-val="${c.id}"
              aria-selected="${active}" tabindex="-1"
            >
              <span class="flex items-center gap-2 min-w-0">
                ${Utils.renderFlagHtml(c.flag, c.countryEn, 'sm')}
                <span class="text-xs truncate">${c.fa} (${c.countryFa})</span>
              </span>

            </button>
          `;
        }).join('');
      },

      exportBackup() {
        try {
          const payload = {
            app: 'unit-date-converter',
            version: 1,
            exportedAt: new Date().toISOString(),
            digitMode: Utils.digitMode,
            settings: this.settings,
            pinnedUnits: this.state.pinnedByCat,
            personalEvents: CalendarEvents.getPersonalEvents(),
            reminders: Home.rules,
          };
          const filename = `converter-backup-${new Date().toISOString().slice(0, 10)}.json`;
          const jsonStr = JSON.stringify(payload, null, 2);

          Phone.file(filename, jsonStr, 'application/json');
        } catch (e) {
          this.showToast('خطا در تهیه فایل پشتیبان');
        }
      },

      importBackup(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result || ''));
            if (!data || data.app !== 'unit-date-converter' || data.version !== 1) throw new Error('Invalid backup');

            if (data.settings && typeof data.settings === 'object') {
              this.settings = { ...DefaultSettings, ...data.settings };
              this.saveSettings();
            }
            if (data.digitMode === 'fa' || data.digitMode === 'en') {
              Utils.digitMode = data.digitMode;
              localStorage.setItem('app_digit_mode', Utils.digitMode);
              this.updateDigitToggleButton();
            }
            if (data.pinnedUnits && typeof data.pinnedUnits === 'object') {
              this.state.pinnedByCat = data.pinnedUnits;
              this.savePinnedUnits();
            }
            if (Array.isArray(data.personalEvents)) {
              localStorage.setItem(CalendarEvents.personalStorageKey, JSON.stringify(data.personalEvents));
            }

            this.applyRuntimeSettings(true);
            Home.restore(data.reminders ?? Home.rules);
            this.renderSettingsUI();
            this.setupDateConverter();
            this.setupDateDiff();
            this.setupDateCalc();
            this.setupTimezone();
            this.renderEventSearch();
            this.updateUnitConversion();
            this.showToast('پشتیبان با موفقیت بازیابی شد');
          } catch (err) {
            this.showToast('فایل پشتیبان معتبر نیست');
          }
        };
        reader.readAsText(file);
      },

      resetSettings() {
        if (!this._resetConfirmArmed) {
          this._resetConfirmArmed = true;
          this.renderSettingsUI();
          this.showToast('برای تایید بازنشانی دوباره کلیک کنید');
          return;
        }
        this._resetConfirmArmed = false;
        this.settings = { ...DefaultSettings };
        this.state.precisionByCat = {};
        this.saveSettings();
        this.applyRuntimeSettings(true);
        Home.sync();
        this.renderSettingsUI();
        this.updateDateConversion();
        this.updateDateDiff();
        this.updateDateCalc();
        this.updateDateAge();
        this.syncTimezoneDropdownUI();
        this.updateTimezone();
        this.updatePrecisionButtonsUI(this.settings.defaultPrecision);
        this.updateUnitConversion();
        this.showToast('تنظیمات به حالت پیش‌فرض بازگشت');
      },

      /* -------------------- همگام‌سازی ارقام ورودی‌ها با FA/EN -------------------- */
      formatNumericInputsForDigitMode() {
        const ids = [
          'conv-day', 'conv-year',
          'diff1-day', 'diff1-year', 'diff2-day', 'diff2-year',
          'calc-day', 'calc-year', 'calc-add-years', 'calc-add-months', 'calc-add-weeks', 'calc-add-days',
          'age-day', 'age-year',
          'pe-day', 'pe-month', 'pe-year',
          'tz-time-input',
          'unit-input',
        ];
        ids.forEach((id) => {
          const inp = document.getElementById(id);
          if (inp && inp.value) {
            inp.value = Utils.formatDigits(inp.value);
          }
        });
      },

      bindDigitAwareNumericInput(inputEl, onChange) {
        if (!inputEl) return;
        inputEl.addEventListener('input', () => {
          const eng = Utils.toEnglishDigits(inputEl.value).replace(/[^\d]/g, '');
          const formatted = Utils.formatDigits(eng);
          if (inputEl.value !== formatted) {
            const pos = inputEl.selectionStart;
            inputEl.value = formatted;
            if (typeof pos === 'number') {
              try { inputEl.setSelectionRange(pos, pos); } catch (e) {}
            }
          }
          if (typeof onChange === 'function') onChange();
        });
      },

      bindEvents() {
        // تغییر تم روشن/تیره از دکمه هدر
        this.el.btnThemeToggle.addEventListener('click', () => {
          const isDarkNow = document.documentElement.classList.contains('dark');
          this.settings.themeMode = isDarkNow ? 'light' : 'dark';
          this.applyThemeMode();
          this.saveSettings();
          this.renderSettingsUI();
        });

        // همگام‌سازی خودکار با تم سیستم در حالت auto
        if (window.matchMedia) {
          const mq = window.matchMedia('(prefers-color-scheme: dark)');
          const onSysThemeChange = () => {
            if (this.settings.themeMode === 'auto') this.applyThemeMode();
          };
          if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onSysThemeChange);
          else if (typeof mq.addListener === 'function') mq.addListener(onSysThemeChange);
        }

        // پنجره تقویم ماهانه
        this.el.btnCalendarOpen.addEventListener('click', () => this.openCalendarModal());
        this.el.btnCalendarClose.addEventListener('click', () => this.closeCalendarModal());
        this.el.calendarModal.addEventListener('click', (e) => {
          if (e.target === this.el.calendarModal) this.closeCalendarModal();
        });
        this.el.calModalTypeBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const newType = btn.getAttribute('data-calmodal-type');
            if (newType === this.state.calModalType) return;
            const refJdn = this.state.calModalSelectedJdn || CalendarEngine.getTodayJdn();
            this.state.calModalType = newType;
            this.setCalendarModalFromJdn(refJdn);
          });
        });
        this.el.btnCalModalToday.addEventListener('click', () => {
          this.setCalendarModalFromJdn(CalendarEngine.getTodayJdn());
        });
        this.el.btnCalPrevMonth.addEventListener('click', () => this.shiftCalendarModalMonth(-1));
        this.el.btnCalNextMonth.addEventListener('click', () => this.shiftCalendarModalMonth(1));
        this.el.btnCalPrevYear.addEventListener('click', () => this.shiftCalendarModalMonth(-12));
        this.el.btnCalNextYear.addEventListener('click', () => this.shiftCalendarModalMonth(12));
        this.el.btnCalModalApply.addEventListener('click', () => {
          const picked = this.state.calModalSelectedJdn || CalendarEngine.getTodayJdn();
          this.setConverterInputsFromJdn(picked);
          this.updateDateConversion();
          this.switchMainTab('section-date');
          this.switchDateSubtab('sub-date-convert');
          this.closeCalendarModal();
        });

        // پنجره تنظیمات
        this.el.btnSettingsOpen.addEventListener('click', () => this.openSettings());
        this.el.btnSettingsClose.addEventListener('click', () => this.closeSettings());
        this.el.settingsModal.addEventListener('click', (e) => {
          if (e.target === this.el.settingsModal) this.closeSettings();
        });

        this.el.setThemeBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.themeMode = btn.getAttribute('data-set-theme');
            this.applyThemeMode();
            this.saveSettings();
            this.renderSettingsUI();
          });
        });

        this.el.toggleShowEn.addEventListener('click', () => {
          this.settings.showEnglishSub = !this.settings.showEnglishSub;
          this.applyRuntimeSettings(false);
          this.saveSettings();
          this.renderSettingsUI();
        });

        this.el.setHijriBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.hijriOffset = Number(btn.getAttribute('data-set-hijri')) || 0;
            this.applyRuntimeSettings(false);
            Home.sync();
            this.saveSettings();
            this.renderSettingsUI();
            this.updateDateConversion();
            this.updateDateCalc();
            this.renderEventSearch();
            if (this.el.calendarModal && !this.el.calendarModal.classList.contains('hidden')) {
              this.renderCalendarModal();
            }
            this.showToast('تنظیم تقویم قمری اعمال شد');
          });
        });

        this.el.setCalWeekBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.calWeekStart = btn.getAttribute('data-set-calweek') || 'sat';
            this.saveSettings();
            this.renderSettingsUI();
            if (this.el.calendarModal && !this.el.calendarModal.classList.contains('hidden')) {
              this.renderCalendarModal();
            }
            this.showToast('روز شروع هفته در تقویم ذخیره شد');
          });
        });

        this.el.setCalSecBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.calSecondary = btn.getAttribute('data-set-calsec') || 'none';
            this.saveSettings();
            this.renderSettingsUI();
            if (this.el.calendarModal && !this.el.calendarModal.classList.contains('hidden')) {
              this.renderCalendarModal();
            }
            this.showToast('نمایش تاریخ فرعی تقویم ذخیره شد');
          });
        });

        this.el.toggleCalEventDot.addEventListener('click', () => {
          this.settings.calShowEventDot = !this.settings.calShowEventDot;
          this.saveSettings();
          this.renderSettingsUI();
          if (this.el.calendarModal && !this.el.calendarModal.classList.contains('hidden')) {
            this.renderCalendarModal();
          }
        });

        this.el.setDefCalBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.defaultCalendar = btn.getAttribute('data-set-defcal');
            this.saveSettings();
            this.renderSettingsUI();
            this.showToast('تقویم پیش‌فرض ذخیره شد');
          });
        });

        this.el.setStartTabBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.startTab = btn.getAttribute('data-set-starttab');
            this.saveSettings();
            this.renderSettingsUI();
            this.showToast('صفحه شروع ذخیره شد');
          });
        });

        this.el.setCopyBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.settings.copyFormat = btn.getAttribute('data-set-copy');
            this.saveSettings();
            this.renderSettingsUI();
            this.updateUnitConversion();
          });
        });

        this.el.toggleThousandSep.addEventListener('click', () => {
          this.settings.thousandSeparator = !this.settings.thousandSeparator;
          this.applyRuntimeSettings(false);
          this.saveSettings();
          this.renderSettingsUI();
          this.updateUnitConversion();
        });

        this.el.setDefPrecBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = btn.getAttribute('data-set-defprec');
            this.settings.defaultPrecision = p;
            this.state.precisionByCat[this.state.activeCategory] = p;
            this.saveSettings();
            this.renderSettingsUI();
            this.updatePrecisionButtonsUI(p);
            this.updateUnitConversion();
          });
        });

        this.el.btnExportBackup.addEventListener('click', () => this.exportBackup());
        this.el.btnImportBackup.addEventListener('click', () => this.el.inputImportBackup.click());
        this.el.inputImportBackup.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) this.importBackup(file);
          e.target.value = '';
        });
        this.el.btnResetSettings.addEventListener('click', () => this.resetSettings());

        // دکمه تغییر زبان اعداد (FA / EN)
        this.el.btnDigitToggle.addEventListener('click', () => {
          Utils.digitMode = Utils.digitMode === 'fa' ? 'en' : 'fa';
          try { localStorage.setItem('app_digit_mode', Utils.digitMode); } catch (e) {}
          this.updateDigitToggleButton();
          Home.render();
          this.formatNumericInputsForDigitMode();
          if (this.monthDropdowns) {
            this.monthDropdowns.forEach((_, selectId) => this.syncMonthDropdownUI(selectId));
          }
          this.syncUnitDropdownUI();
          this.syncTimezoneDropdownUI();
          this.syncPersonalCalDropdownUI();
          this.renderSettingsUI();
          this.updateDateConversion();
          this.updateDateDiff();
          this.updateDateCalc();
          this.updateDateAge();
          this.updateTimezone();
          this.renderEventSearch();
          this.updateUnitConversion();
          if (this.el.calendarModal && !this.el.calendarModal.classList.contains('hidden')) {
            this.renderCalendarModal();
          }
        });

        // تب‌های اصلی
        this.el.mainTabs.forEach((btn) => {
          btn.addEventListener('click', () => this.switchMainTab(btn.getAttribute('data-target')));
        });

        // زیرتب‌های بخش تاریخ
        this.el.dateSubtabs.forEach((btn) => {
          btn.addEventListener('click', () => this.switchDateSubtab(btn.getAttribute('data-subtab')));
        });

        // بخش تبدیل تاریخ
        this.el.calSourceBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const newCal = btn.getAttribute('data-cal');
            if (newCal === this.state.convertCalType) return;
            const jdn = this.state.lastConvJdn || CalendarEngine.getTodayJdn();
            this.state.convertCalType = newCal;
            this.updateCalSourceButtonsUI(newCal);
            this.setConverterInputsFromJdn(jdn);
            this.updateDateConversion();
          });
        });

        this.bindDigitAwareNumericInput(this.el.convDay, () => this.updateDateConversion());
        this.bindDigitAwareNumericInput(this.el.convYear, () => this.updateDateConversion());
        this.el.convMonth.addEventListener('change', () => this.updateDateConversion());

        this.el.btnPrevDay.addEventListener('click', () => {
          const jdn = (this.state.lastConvJdn || CalendarEngine.getTodayJdn()) - 1;
          this.setConverterInputsFromJdn(jdn);
          this.updateDateConversion();
        });
        this.el.btnToday.addEventListener('click', () => {
          this.setConverterInputsFromJdn(CalendarEngine.getTodayJdn());
          this.updateDateConversion();
        });
        this.el.btnNextDay.addEventListener('click', () => {
          const jdn = (this.state.lastConvJdn || CalendarEngine.getTodayJdn()) + 1;
          this.setConverterInputsFromJdn(jdn);
          this.updateDateConversion();
        });

        this.el.copyCalBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const cal = btn.getAttribute('data-copy-cal');
            const jdn = this.state.lastConvJdn;
            if (!jdn) return;
            const fmt = CalendarEngine.formatDate(cal, CalendarEngine.fromJdn(cal, jdn));
            const text = Utils.digitMode === 'en' ? `${fmt.textEn} (${fmt.numEn})` : `${fmt.textFa} (${fmt.numFormatted})`;
            if (Utils.copyToClipboard(text)) this.showToast('تاریخ کپی شد');
          });
        });

        this.el.btnGotoEventSearch.addEventListener('click', () => {
          this.switchDateSubtab('sub-date-events');
          setTimeout(() => this.el.eventSearchInput && this.el.eventSearchInput.focus(), 50);
        });

        // بخش اختلاف تاریخ
        this.el.diffCalBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const newCal = btn.getAttribute('data-diff-cal');
            if (newCal === this.state.diffCalType) return;
            this.state.diffCalType = newCal;
            this.updateDiffCalButtonsUI(newCal);
            this.setupDateDiff();
          });
        });

        ['diff1Day', 'diff1Year', 'diff2Day', 'diff2Year'].forEach((k) => {
          this.bindDigitAwareNumericInput(this.el[k], () => this.updateDateDiff());
        });
        this.el.diff1Month.addEventListener('change', () => this.updateDateDiff());
        this.el.diff2Month.addEventListener('change', () => this.updateDateDiff());

        this.el.btnDiff1Today.addEventListener('click', () => {
          const d = CalendarEngine.fromJdn(this.state.diffCalType, CalendarEngine.getTodayJdn());
          this.el.diff1Day.value = Utils.formatDigits(d.day);
          this.el.diff1Year.value = Utils.formatDigits(d.year);
          this.populateMonthsSelect('diff1-month', this.state.diffCalType, d.month);
          this.updateDateDiff();
        });
        this.el.btnDiff2Today.addEventListener('click', () => {
          const d = CalendarEngine.fromJdn(this.state.diffCalType, CalendarEngine.getTodayJdn());
          this.el.diff2Day.value = Utils.formatDigits(d.day);
          this.el.diff2Year.value = Utils.formatDigits(d.year);
          this.populateMonthsSelect('diff2-month', this.state.diffCalType, d.month);
          this.updateDateDiff();
        });
        this.el.btnDiffSwap.addEventListener('click', () => {
          const tDay = this.el.diff1Day.value;
          const tMonth = this.el.diff1Month.value;
          const tYear = this.el.diff1Year.value;
          this.el.diff1Day.value = this.el.diff2Day.value;
          this.el.diff1Year.value = this.el.diff2Year.value;
          this.populateMonthsSelect('diff1-month', this.state.diffCalType, Number(this.el.diff2Month.value));
          this.el.diff2Day.value = tDay;
          this.el.diff2Year.value = tYear;
          this.populateMonthsSelect('diff2-month', this.state.diffCalType, Number(tMonth));
          this.updateDateDiff();
        });

        // بخش جمع و تفریق تاریخ
        this.el.calcCalBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const newCal = btn.getAttribute('data-calc-cal');
            if (newCal === this.state.calcCalType) return;
            this.state.calcCalType = newCal;
            this.updateCalcCalButtonsUI(newCal);
            this.setupDateCalc();
          });
        });

        this.el.calcOpBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.state.calcOp = btn.getAttribute('data-calc-op');
            this.el.calcOpBtns.forEach((b) => {
              const active = b.getAttribute('data-calc-op') === this.state.calcOp;
              b.className = `calc-op-btn py-2 rounded-lg text-xs font-bold transition-all ${
                active
                  ? (this.state.calcOp === 'add' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-rose-600 text-white shadow-sm')
                  : 'text-slate-600 dark:text-slate-400'
              }`;
            });
            this.updateDateCalc();
          });
        });

        ['calcDay', 'calcYear', 'calcAddYears', 'calcAddMonths', 'calcAddWeeks', 'calcAddDays'].forEach((k) => {
          this.bindDigitAwareNumericInput(this.el[k], () => this.updateDateCalc());
        });
        this.el.calcMonth.addEventListener('change', () => this.updateDateCalc());

        this.el.calcQuickBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const days = Number(btn.getAttribute('data-quick-days')) || 0;
            this.el.calcAddYears.value = Utils.formatDigits(0);
            this.el.calcAddMonths.value = Utils.formatDigits(0);
            this.el.calcAddWeeks.value = Utils.formatDigits(0);
            this.el.calcAddDays.value = Utils.formatDigits(days);
            this.updateDateCalc();
          });
        });

        this.el.btnCalcToday.addEventListener('click', () => {
          const d = CalendarEngine.fromJdn(this.state.calcCalType, CalendarEngine.getTodayJdn());
          this.el.calcDay.value = Utils.formatDigits(d.day);
          this.el.calcYear.value = Utils.formatDigits(d.year);
          this.populateMonthsSelect('calc-month', this.state.calcCalType, d.month);
          this.updateDateCalc();
        });

        this.el.btnCalcOpen.addEventListener('click', () => {
          if (!this.state.lastCalcJdn) return;
          this.setConverterInputsFromJdn(this.state.lastCalcJdn);
          this.updateDateConversion();
          this.switchDateSubtab('sub-date-convert');
        });

        this.el.copyCalcBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!this.state.lastCalcJdn) return;
            const cal = btn.getAttribute('data-copy-calc');
            const fmt = CalendarEngine.formatDate(cal, CalendarEngine.fromJdn(cal, this.state.lastCalcJdn));
            if (Utils.copyToClipboard(`${fmt.textFa} (${fmt.numFormatted})`)) this.showToast('تاریخ کپی شد');
          });
        });

        // بخش محاسبه سن
        this.el.ageCalBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const newCal = btn.getAttribute('data-age-cal');
            if (newCal === this.state.ageCalType) return;
            this.state.ageCalType = newCal;
            this.updateAgeCalButtonsUI(newCal);
            this.setupDateAge();
          });
        });
        this.bindDigitAwareNumericInput(this.el.ageDay, () => this.updateDateAge());
        this.bindDigitAwareNumericInput(this.el.ageYear, () => this.updateDateAge());
        this.el.ageMonth.addEventListener('change', () => this.updateDateAge());

        // بخش ساعت جهانی
        this.el.btnTzNow.addEventListener('click', () => {
          this.setTimezoneToNow();
          this.updateTimezone();
        });
        this.el.tzTimeInput.addEventListener('input', () => {
          let eng = Utils.toEnglishDigits(this.el.tzTimeInput.value).replace(/[^0-9:]/g, '');
          if (!eng.includes(':') && eng.length > 2) {
            eng = eng.slice(0, 2) + ':' + eng.slice(2, 4);
          } else if (eng.includes(':')) {
            const parts = eng.split(':');
            eng = parts[0].slice(0, 2) + ':' + (parts[1] || '').slice(0, 2);
          }
          const formatted = Utils.formatDigits(eng);
          if (this.el.tzTimeInput.value !== formatted) {
            this.el.tzTimeInput.value = formatted;
          }
          this.updateTimezone();
        });
        this.el.tzTimeInput.addEventListener('blur', () => {
          const eng = Utils.toEnglishDigits(this.el.tzTimeInput.value || '').trim();
          let hh = 0;
          let mm = 0;
          if (eng.includes(':')) {
            const parts = eng.split(':');
            hh = Math.min(23, Math.max(0, Number(parts[0]) || 0));
            mm = Math.min(59, Math.max(0, Number(parts[1]) || 0));
          } else {
            const digits = eng.replace(/\D/g, '');
            if (digits.length >= 3) {
              hh = Math.min(23, Math.max(0, Number(digits.slice(0, 2)) || 0));
              mm = Math.min(59, Math.max(0, Number(digits.slice(2, 4)) || 0));
            } else if (digits.length > 0) {
              hh = Math.min(23, Math.max(0, Number(digits) || 0));
              mm = 0;
            }
          }
          this.el.tzTimeInput.value = Utils.formatDigits(`${Utils.pad2(hh)}:${Utils.pad2(mm)}`);
          this.updateTimezone();
        });
        this.el.tzSearchInput.addEventListener('input', () => {
          this.el.btnClearTzSearch.classList.toggle('hidden', !this.el.tzSearchInput.value);
          this.updateTimezone();
        });
        this.el.btnClearTzSearch.addEventListener('click', () => {
          this.el.tzSearchInput.value = '';
          this.el.btnClearTzSearch.classList.add('hidden');
          this.updateTimezone();
        });

        // بخش رویدادها و رویداد شخصی
        this.el.btnTogglePersonalForm.addEventListener('click', () => {
          const hidden = this.el.personalEventForm.classList.toggle('hidden');
          this.el.personalEventForm.classList.toggle('flex', !hidden);
        });
        ['peDay', 'peMonth', 'peYear'].forEach((k) => this.bindDigitAwareNumericInput(this.el[k]));
        this.el.btnSavePersonalEvent.addEventListener('click', () => this.savePersonalEvent());

        this.el.eventSearchInput.addEventListener('input', () => {
          this.el.btnClearEventSearch.classList.toggle('hidden', !this.el.eventSearchInput.value);
          this.renderEventSearch();
        });
        this.el.btnClearEventSearch.addEventListener('click', () => {
          this.el.eventSearchInput.value = '';
          this.el.btnClearEventSearch.classList.add('hidden');
          this.renderEventSearch();
        });
        this.el.eventCatBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.state.eventCat = btn.getAttribute('data-event-cat');
            this.el.eventCatBtns.forEach((b) => {
              const active = b.getAttribute('data-event-cat') === this.state.eventCat;
              b.className = `event-cat-btn shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`;
            });
            this.renderEventSearch();
          });
        });

        // بخش مبدل واحد
        this.el.unitInput.addEventListener('input', () => {
          this.updateUnitConversion();
        });
        this.el.btnClearUnit.addEventListener('click', () => {
          this.el.unitInput.value = '';
          this.el.unitInput.focus();
          this.updateUnitConversion();
        });
        this.el.precisionBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = btn.getAttribute('data-precision');
            this.state.precisionByCat[this.state.activeCategory] = p;
            this.updatePrecisionButtonsUI(p);
            this.updateUnitConversion();
          });
        });
      },

      switchMainTab(targetId) {
        const sections = ['section-home', 'section-date', 'section-unit'];
        if (!sections.includes(targetId)) targetId = 'section-home';
        for (const id of sections) {
          const section = document.getElementById(id);
          section.classList.toggle('hidden', id !== targetId);
          section.classList.toggle('flex', id === targetId);
        }
        if (targetId === 'section-home') Home.render();

        this.el.mainTabs.forEach((btn) => {
          const active = btn.getAttribute('data-target') === targetId;
          btn.setAttribute('aria-selected', String(active));
          btn.className = `main-tab-btn py-2.5 px-1 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
            active
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`;
        });
      },

      switchDateSubtab(subId) {
        if (subId === 'sub-date-timezone' && !this.timezoneReady) this.setupTimezone();
        if (subId === 'sub-date-events') this.renderEventSearch();
        const panels = [
          'sub-date-convert',
          'sub-date-diff',
          'sub-date-calc',
          'sub-date-age',
          'sub-date-timezone',
          'sub-date-events',
        ];
        panels.forEach((id) => {
          const el = document.getElementById(id);
          if (!el) return;
          const active = id === subId;
          el.classList.toggle('hidden', !active);
          el.classList.toggle('flex', active);
        });
        this.el.dateSubtabs.forEach((btn) => {
          const active = btn.getAttribute('data-subtab') === subId;
          btn.className = `date-subtab-btn shrink-0 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            active
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`;
        });
      },

      /* -------------------- پنجره تقویم ماهانه -------------------- */
      isBloodRedDate(jdn) {
        const j = CalendarEngine.jdnToJalali(jdn);
        return j.year >= 1404 && j.month === 10 && (j.day === 18 || j.day === 19);
      },

      isEsfandGreenDate(jdn) {
        const j = CalendarEngine.jdnToJalali(jdn);
        return j.year === 1404 && j.month === 12 && j.day === 9;
      },

      handleSpecialDateAudio(jdn) {
        const track=this.isBloodRedDate(jdn)?'violin_toneloom':this.isEsfandGreenDate(jdn)?'macarena':null;
        if(!track) return this.stopSpecialDateAudio();
        const audio=this.el.specialDateAudio;
        const src=Phone.tracks?.[track] || 'audio/'+track+'.mp3';
        if (audio.getAttribute('src')!==src) audio.setAttribute('src',src);
        if (audio.paused) audio.play().catch(()=>this.showToast('برای پخش، دوباره روز را لمس کنید'));
      },

      stopSpecialDateAudio() {
        const audio = this.el.specialDateAudio;
        if (!audio) return;
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (e) {}
      },

      openCalendarModal() {
        const refJdn = this.state.lastConvJdn || CalendarEngine.getTodayJdn();
        this.state.calModalType = this.settings.defaultCalendar || 'jalali';
        this.setCalendarModalFromJdn(refJdn);
        this.el.calendarModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      },

      closeCalendarModal() {
        this.stopSpecialDateAudio();
        this.el.calendarModal.classList.add('hidden');
        document.body.style.overflow = '';
      },

      setCalendarModalFromJdn(jdn) {
        const cal = this.state.calModalType || 'jalali';
        const d = CalendarEngine.fromJdn(cal, jdn);
        this.state.calModalYear = d.year;
        this.state.calModalMonth = d.month;
        this.state.calModalSelectedJdn = jdn;
        this.renderCalendarModal();
      },

      shiftCalendarModalMonth(delta) {
        const cal = this.state.calModalType || 'jalali';
        let y = this.state.calModalYear;
        let m = this.state.calModalMonth + delta;
        while (m > 12) { m -= 12; y += 1; }
        while (m < 1) { m += 12; y -= 1; }
        const minY = cal === 'gregorian' ? 622 : 1;
        const maxY = cal === 'gregorian' ? 3600 : 3000;
        if (y < minY || y > maxY) return;
        this.state.calModalYear = y;
        this.state.calModalMonth = m;
        this.renderCalendarModal();
      },

      renderCalendarModal() {
        const cal = this.state.calModalType || 'jalali';
        const y = this.state.calModalYear;
        const m = this.state.calModalMonth;
        if (!y || !m) return;

        // دکمه‌های انتخاب نوع تقویم
        this.el.calModalTypeBtns.forEach((btn) => {
          const active = btn.getAttribute('data-calmodal-type') === cal;
          btn.className = `calmodal-type-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
            active
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`;
        });

        const monthName = Utils.digitMode === 'en'
          ? CalendarEngine.monthNames[cal].en[m - 1]
          : CalendarEngine.monthNames[cal].fa[m - 1];
        this.el.calModalMonthLabel.textContent = `${monthName} ${Utils.formatDigits(y)}`;
        const calLabelFa = cal === 'jalali' ? 'تقویم خورشیدی (شمسی)' : cal === 'gregorian' ? 'تقویم میلادی' : 'تقویم هجری قمری';
        this.el.calModalSubtitle.textContent = calLabelFa;

        // ترتیب روزهای هفته بر اساس تنظیمات کاربر (0=Mon .. 5=Sat, 6=Sun)
        const startSetting = this.settings.calWeekStart || 'sat';
        const startIdx = startSetting === 'sun' ? 6 : startSetting === 'mon' ? 0 : 5;
        const shortNamesFa = ['د', 'س', 'چ', 'پ', 'ج', 'ش', 'ی'];
        const shortNamesEn = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
        const headerOrder = Array.from({ length: 7 }, (_, i) => (startIdx + i) % 7);

        this.el.calModalWeekdays.innerHTML = headerOrder.map((wdIdx) => {
          const lbl = Utils.digitMode === 'en' ? shortNamesEn[wdIdx] : shortNamesFa[wdIdx];
          return `<div class="py-1 text-[11px] font-bold text-slate-400 dark:text-slate-500">${lbl}</div>`;
        }).join('');

        // محاسبه روزهای ماه و خانه‌های خالی ابتدای ماه
        const firstJdn = CalendarEngine.toJdn(cal, y, m, 1);
        const firstWd = CalendarEngine.getWeekday(firstJdn).index;
        const leadingEmpty = (firstWd - startIdx + 7) % 7;
        const daysCount = CalendarEngine.daysInMonth(cal, y, m);
        const todayJdn = CalendarEngine.getTodayJdn();
        const selectedJdn = this.state.calModalSelectedJdn;

        // تقویم فرعی در هر خانه
        const secPref = this.settings.calSecondary || 'none';
        let secCal = null;
        if (secPref !== 'none') {
          secCal = secPref === cal ? (cal === 'jalali' ? 'gregorian' : 'jalali') : secPref;
        }
        const showDot = Boolean(this.settings.calShowEventDot);

        const cells = [];
        for (let i = 0; i < leadingEmpty; i++) {
          cells.push('<div class="h-11"></div>');
        }

        for (let day = 1; day <= daysCount; day++) {
          const jdn = firstJdn + (day - 1);
          const isToday = jdn === todayJdn;
          const isSelected = jdn === selectedJdn;
          const isBloodRed = this.isBloodRedDate(jdn);
          const isEsfandGreen = this.isEsfandGreenDate(jdn);
          const hasEvents = showDot && CalendarEvents.getEventsForJdn(jdn).length > 0;

          let subDayHtml = '';
          if (secCal) {
            const subObj = CalendarEngine.fromJdn(secCal, jdn);
            const subColorClass = (isBloodRed || isEsfandGreen)
              ? 'text-white/75'
              : 'text-slate-400 dark:text-slate-500';
            subDayHtml = `<span class="text-[9px] leading-none tabular-nums ${subColorClass}">${Utils.formatDigits(subObj.day)}</span>`;
          }

          let dotHtml = '';
          if (hasEvents) {
            const dotColor = (isBloodRed || isEsfandGreen) ? 'bg-white/85' : 'bg-indigo-500 dark:bg-indigo-400';
            dotHtml = `<span class="w-1 h-1 rounded-full ${dotColor}"></span>`;
          }

          let cellClasses = 'cal-day-cell relative h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 tabular-nums ';
          let inlineStyle = '';

          if (isBloodRed) {
            // رنگ قرمز خونی اختصاصی برای ۱۸ و ۱۹ دی از ۱۴۰۴ به بعد
            inlineStyle = 'style="background-color:#8B0000;color:#FFFFFF;"';
            cellClasses += isSelected
              ? 'font-extrabold shadow-md ring-2 ring-offset-1 ring-[#8B0000] dark:ring-offset-slate-900'
              : 'font-extrabold shadow-sm hover:opacity-90';
           } else if (isEsfandGreen) {
            // رنگ سبز اختصاصی برای ۹ اسفند ۱۴۰۴
            inlineStyle = 'style="background-color:#047857;color:#FFFFFF;"';
            cellClasses += isSelected
              ? 'font-extrabold shadow-md ring-2 ring-offset-1 ring-[#047857] dark:ring-offset-slate-900'
              : 'font-extrabold shadow-sm hover:opacity-90';
              } else if (isSelected) {
            cellClasses += 'bg-indigo-600 text-white font-extrabold shadow-sm';
          } else if (isToday) {
            cellClasses += 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/50 font-extrabold';
          } else {
            cellClasses += 'bg-slate-50/70 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold';
          }

          cells.push(`
            <button type="button" data-cal-jdn="${jdn}" class="${cellClasses}" ${inlineStyle}>
              <span class="text-xs leading-none">${Utils.formatDigits(day)}</span>
              ${subDayHtml}
              ${dotHtml}
            </button>
          `);
        }

        this.el.calModalGrid.innerHTML = cells.join('');

        this.el.calModalGrid.querySelectorAll('.cal-day-cell').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pickedJdn = Number(btn.getAttribute('data-cal-jdn'));
            if (!pickedJdn) return;
            this.state.calModalSelectedJdn = pickedJdn;
            this.handleSpecialDateAudio(pickedJdn);
            this.renderCalendarModal();
          });
        });

        this.renderCalendarModalDetails(selectedJdn || todayJdn);
      },

      renderCalendarModalDetails(jdn) {
        const wd = CalendarEngine.getWeekday(jdn);
        const jFmt = CalendarEngine.formatDate('jalali', CalendarEngine.jdnToJalali(jdn));
        const gFmt = CalendarEngine.formatDate('gregorian', CalendarEngine.jdnToGregorian(jdn));
        const iFmt = CalendarEngine.formatDate('islamic', CalendarEngine.jdnToIslamic(jdn));

        this.el.calDetailWeekday.textContent = wd.fa;
        this.el.calDetailJalali.textContent = `${jFmt.textFa} (${jFmt.numFormatted})`;
        this.el.calDetailGregorian.textContent = `${gFmt.textFa} (${gFmt.numFormatted})`;
        this.el.calDetailIslamic.textContent = `${iFmt.textFa} (${iFmt.numFormatted})`;

        const events = CalendarEvents.getEventsForJdn(jdn);
        if (!events.length) {
          this.el.calDetailEvents.innerHTML = '';
          return;
        }
        this.el.calDetailEvents.innerHTML = events.map((ev) => {
          const meta = CalendarEvents.catMeta[ev.cat] || CalendarEvents.catMeta.global;
          return `
            <div class="px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-snug">${Home.escape(ev.fa)}</span>
              <span class="shrink-0 px-1.5 py-0.5 rounded-md border text-[9px] font-semibold ${meta.badge}">${meta.fa}</span>
            </div>
          `;
        }).join('');
      },

      /* -------------------- بخش تبدیل تاریخ -------------------- */
      updateCalSourceButtonsUI(cal) {
        this.el.calSourceBtns.forEach((btn) => {
          const active = btn.getAttribute('data-cal') === cal;
          btn.className = `cal-source-btn px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });
      },

      setConverterInputsFromJdn(jdn) {
        const cal = this.state.convertCalType;
        const d = CalendarEngine.fromJdn(cal, jdn);
        this.el.convDay.value = Utils.formatDigits(d.day);
        this.el.convYear.value = Utils.formatDigits(d.year);
        this.populateMonthsSelect('conv-month', cal, d.month);
      },

      setupDateConverter() {
        this.updateCalSourceButtonsUI(this.state.convertCalType);
        this.setConverterInputsFromJdn(CalendarEngine.getTodayJdn());
        this.updateDateConversion();
      },

      updateDateConversion() {
        const cal = this.state.convertCalType;
        const d = Number(Utils.toEnglishDigits(this.el.convDay.value));
        const m = Number(this.el.convMonth.value);
        const y = Number(Utils.toEnglishDigits(this.el.convYear.value));

        const check = CalendarEngine.validate(cal, y, m, d);
        if (!check.valid) {
          this.el.convErrorText.textContent = check.message;
          this.el.convError.classList.remove('hidden');
          this.el.convResults.classList.add('opacity-40', 'pointer-events-none');
          return;
        }

        this.el.convError.classList.add('hidden');
        this.el.convResults.classList.remove('opacity-40', 'pointer-events-none');

        const jdn = CalendarEngine.toJdn(cal, y, m, d);
        this.state.lastConvJdn = jdn;
        const todayJdn = CalendarEngine.getTodayJdn();

        const wd = CalendarEngine.getWeekday(jdn);
        this.el.resWeekday.textContent = wd.fa;
        this.el.resWeekdayEn.textContent = wd.en;
        this.el.resTodayBadge.classList.toggle('hidden', jdn !== todayJdn);

        const jObj = CalendarEngine.jdnToJalali(jdn);
        const gObj = CalendarEngine.jdnToGregorian(jdn);
        const iObj = CalendarEngine.jdnToIslamic(jdn);

        const jFmt = CalendarEngine.formatDate('jalali', jObj);
        const gFmt = CalendarEngine.formatDate('gregorian', gObj);
        const iFmt = CalendarEngine.formatDate('islamic', iObj);

        this.el.resJalaliText.textContent = jFmt.textFa;
        this.el.resJalaliNum.textContent = jFmt.numFormatted;
        this.el.resJalaliEn.textContent = jFmt.textEn;
        this.el.resJalaliLeap.classList.toggle('hidden', !CalendarEngine.isJalaliLeap(jObj.year));

        this.el.resGregorianText.textContent = gFmt.textFa;
        this.el.resGregorianNum.textContent = gFmt.numFormatted;
        this.el.resGregorianEn.textContent = gFmt.textEn;
        this.el.resGregorianLeap.classList.toggle('hidden', !CalendarEngine.isGregorianLeap(gObj.year));

        this.el.resIslamicText.textContent = iFmt.textFa;
        this.el.resIslamicNum.textContent = iFmt.numFormatted;
        this.el.resIslamicEn.textContent = iFmt.textEn;
        this.el.resIslamicLeap.classList.toggle('hidden', !CalendarEngine.isIslamicLeap(iObj.year));

        this.renderDailyEvents(jdn);
      },

      renderDailyEvents(jdn) {
        const events = CalendarEvents.getEventsForJdn(jdn);
        const hasLunar = events.some((e) => e.cal === 'islamic');
        this.el.dailyEventsLunarNote.classList.toggle('hidden', !hasLunar);

        if (!events.length) {
          this.el.dailyEventsList.innerHTML = `
            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
              مناسبت یا رویداد ثبت‌شده‌ای برای این روز وجود ندارد.
            </div>
          `;
          return;
        }

        this.el.dailyEventsList.innerHTML = events.map((ev) => {
          const meta = CalendarEvents.catMeta[ev.cat] || CalendarEvents.catMeta.global;
          return `
            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-2.5">
              <div class="min-w-0 flex-1">
                <div class="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">${Home.escape(ev.fa)}</div>
                <div class="en-sub text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-snug" dir="ltr" style="text-align: right;">${Home.escape(ev.en)}</div>
              </div>
              <span class="shrink-0 px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${meta.badge}">${meta.fa}</span>
            </div>
          `;
        }).join('');
      },

      /* -------------------- بخش اختلاف تاریخ -------------------- */
      updateDiffCalButtonsUI(cal) {
        this.el.diffCalBtns.forEach((btn) => {
          const active = btn.getAttribute('data-diff-cal') === cal;
          btn.className = `diff-cal-btn px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });
      },

      setupDateDiff() {
        const cal = this.state.diffCalType;
        const todayJdn = CalendarEngine.getTodayJdn();
        const d1 = CalendarEngine.fromJdn(cal, todayJdn);
        const d2 = CalendarEngine.fromJdn(cal, todayJdn + 30);

        this.el.diff1Day.value = Utils.formatDigits(d1.day);
        this.el.diff1Year.value = Utils.formatDigits(d1.year);
        this.populateMonthsSelect('diff1-month', cal, d1.month);

        this.el.diff2Day.value = Utils.formatDigits(d2.day);
        this.el.diff2Year.value = Utils.formatDigits(d2.year);
        this.populateMonthsSelect('diff2-month', cal, d2.month);

        this.updateDateDiff();
      },

      updateDateDiff() {
        const cal = this.state.diffCalType;
        const d1 = {
          day: Number(Utils.toEnglishDigits(this.el.diff1Day.value)),
          month: Number(this.el.diff1Month.value),
          year: Number(Utils.toEnglishDigits(this.el.diff1Year.value)),
        };
        const d2 = {
          day: Number(Utils.toEnglishDigits(this.el.diff2Day.value)),
          month: Number(this.el.diff2Month.value),
          year: Number(Utils.toEnglishDigits(this.el.diff2Year.value)),
        };

        const v1 = CalendarEngine.validate(cal, d1.year, d1.month, d1.day);
        const v2 = CalendarEngine.validate(cal, d2.year, d2.month, d2.day);
        if (!v1.valid || !v2.valid) {
          this.el.diffErrorText.textContent = !v1.valid ? `تاریخ شروع: ${v1.message}` : `تاریخ پایان: ${v2.message}`;
          this.el.diffError.classList.remove('hidden');
          this.el.diffResultCard.classList.add('opacity-40');
          return;
        }

        this.el.diffError.classList.add('hidden');
        this.el.diffResultCard.classList.remove('opacity-40');

        const diff = CalendarEngine.calculateDiff(cal, d1, d2);
        const totalStr = Utils.formatNumericResult(diff.totalDays, 'auto', false);
        const totalEn = Utils.formatNumericResult(diff.totalDays, 'auto', true);

        this.el.diffTotalDays.textContent = `${totalStr} روز`;
        this.el.diffTotalDaysEn.textContent = `${totalEn} ${diff.totalDays === 1 ? 'day' : 'days'}`;
        this.el.diffYears.textContent = Utils.formatDigits(diff.years);
        this.el.diffYearsEn.textContent = `${diff.years} ${diff.years === 1 ? 'year' : 'years'}`;
        this.el.diffMonths.textContent = Utils.formatDigits(diff.months);
        this.el.diffMonthsEn.textContent = `${diff.months} ${diff.months === 1 ? 'month' : 'months'}`;
        this.el.diffDays.textContent = Utils.formatDigits(diff.days);
        this.el.diffDaysEn.textContent = `${diff.days} ${diff.days === 1 ? 'day' : 'days'}`;

        const weeks = Math.floor(diff.totalDays / 7);
        const remDays = diff.totalDays % 7;
        this.el.diffSummaryNote.textContent = diff.totalDays === 0
          ? 'هر دو تاریخ یکسان هستند.'
          : `معادل ${Utils.formatDigits(weeks)} هفته و ${Utils.formatDigits(remDays)} روز${diff.isPast ? ' (تاریخ پایان قبل از شروع است)' : ''}`;
      },

      /* -------------------- بخش جمع و تفریق تاریخ -------------------- */
      updateCalcCalButtonsUI(cal) {
        this.el.calcCalBtns.forEach((btn) => {
          const active = btn.getAttribute('data-calc-cal') === cal;
          btn.className = `calc-cal-btn px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });
      },

      setupDateCalc() {
        const cal = this.state.calcCalType;
        const d = CalendarEngine.fromJdn(cal, CalendarEngine.getTodayJdn());
        this.el.calcDay.value = Utils.formatDigits(d.day);
        this.el.calcYear.value = Utils.formatDigits(d.year);
        this.populateMonthsSelect('calc-month', cal, d.month);
        this.el.calcAddYears.value = Utils.formatDigits(0);
        this.el.calcAddMonths.value = Utils.formatDigits(0);
        this.el.calcAddWeeks.value = Utils.formatDigits(0);
        this.el.calcAddDays.value = Utils.formatDigits(45);
        this.updateDateCalc();
      },

      updateDateCalc() {
        const cal = this.state.calcCalType;
        const base = {
          day: Number(Utils.toEnglishDigits(this.el.calcDay.value)),
          month: Number(this.el.calcMonth.value),
          year: Number(Utils.toEnglishDigits(this.el.calcYear.value)),
        };

        const check = CalendarEngine.validate(cal, base.year, base.month, base.day);
        if (!check.valid) {
          this.el.calcErrorText.textContent = check.message;
          this.el.calcError.classList.remove('hidden');
          this.el.calcResultCard.classList.add('opacity-40');
          return;
        }

        this.el.calcError.classList.add('hidden');
        this.el.calcResultCard.classList.remove('opacity-40');

        const delta = {
          years: Number(Utils.toEnglishDigits(this.el.calcAddYears.value)) || 0,
          months: Number(Utils.toEnglishDigits(this.el.calcAddMonths.value)) || 0,
          weeks: Number(Utils.toEnglishDigits(this.el.calcAddWeeks.value)) || 0,
          days: Number(Utils.toEnglishDigits(this.el.calcAddDays.value)) || 0,
        };
        const sign = this.state.calcOp === 'sub' ? -1 : 1;
        const resJdn = CalendarEngine.addToDate(cal, base, delta, sign);
        this.state.lastCalcJdn = resJdn;

        const wd = CalendarEngine.getWeekday(resJdn);
        this.el.calcResWeekday.textContent = wd.fa;
        this.el.calcResWeekdayEn.textContent = wd.en;

        const jFmt = CalendarEngine.formatDate('jalali', CalendarEngine.jdnToJalali(resJdn));
        const gFmt = CalendarEngine.formatDate('gregorian', CalendarEngine.jdnToGregorian(resJdn));
        const iFmt = CalendarEngine.formatDate('islamic', CalendarEngine.jdnToIslamic(resJdn));

        this.el.calcResJalali.textContent = `${jFmt.textFa} (${jFmt.numFormatted})`;
        this.el.calcResJalaliEn.textContent = jFmt.textEn;
        this.el.calcResGregorian.textContent = `${gFmt.textFa} (${gFmt.numFormatted})`;
        this.el.calcResGregorianEn.textContent = gFmt.textEn;
        this.el.calcResIslamic.textContent = `${iFmt.textFa} (${iFmt.numFormatted})`;
        this.el.calcResIslamicEn.textContent = iFmt.textEn;
      },

      /* -------------------- بخش محاسبه سن -------------------- */
      updateAgeCalButtonsUI(cal) {
        this.el.ageCalBtns.forEach((btn) => {
          const active = btn.getAttribute('data-age-cal') === cal;
          btn.className = `age-cal-btn px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            active ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`;
        });
      },

      setupDateAge() {
        const cal = this.state.ageCalType;
        const today = CalendarEngine.fromJdn(cal, CalendarEngine.getTodayJdn());
        this.el.ageDay.value = Utils.formatDigits(1);
        this.el.ageYear.value = Utils.formatDigits(Math.max(1, today.year - 25));
        this.populateMonthsSelect('age-month', cal, 1);
        this.updateDateAge();
      },

      updateDateAge() {
        const cal = this.state.ageCalType;
        const birth = {
          day: Number(Utils.toEnglishDigits(this.el.ageDay.value)),
          month: Number(this.el.ageMonth.value),
          year: Number(Utils.toEnglishDigits(this.el.ageYear.value)),
        };

        const check = CalendarEngine.validate(cal, birth.year, birth.month, birth.day);
        if (!check.valid) {
          this.el.ageErrorText.textContent = check.message;
          this.el.ageError.classList.remove('hidden');
          this.el.ageResultCard.classList.add('opacity-40');
          return;
        }

        const todayJdn = CalendarEngine.getTodayJdn();
        const birthJdn = CalendarEngine.toJdn(cal, birth.year, birth.month, birth.day);
        if (birthJdn > todayJdn) {
          this.el.ageErrorText.textContent = 'تاریخ تولد نمی‌تواند در آینده باشد.';
          this.el.ageError.classList.remove('hidden');
          this.el.ageResultCard.classList.add('opacity-40');
          return;
        }

        this.el.ageError.classList.add('hidden');
        this.el.ageResultCard.classList.remove('opacity-40');

        const todayObj = CalendarEngine.fromJdn(cal, todayJdn);
        const diff = CalendarEngine.calculateDiff(cal, birth, todayObj);

        this.el.ageYears.textContent = Utils.formatDigits(diff.years);
        this.el.ageYearsEn.textContent = `${diff.years} years`;
        this.el.ageMonths.textContent = Utils.formatDigits(diff.months);
        this.el.ageMonthsEn.textContent = `${diff.months} months`;
        this.el.ageDays.textContent = Utils.formatDigits(diff.days);
        this.el.ageDaysEn.textContent = `${diff.days} days`;

        const bWd = CalendarEngine.getWeekday(birthJdn);
        this.el.ageBirthWeekday.textContent = bWd.fa;
        this.el.ageBirthWeekdayEn.textContent = bWd.en;

        // محاسبه روزشمار تا تولد بعدی
        let nextY = todayObj.year;
        let maxD = CalendarEngine.daysInMonth(cal, nextY, birth.month);
        let nextBdayJdn = CalendarEngine.toJdn(cal, nextY, birth.month, Math.min(birth.day, maxD));
        if (nextBdayJdn < todayJdn) {
          nextY += 1;
          maxD = CalendarEngine.daysInMonth(cal, nextY, birth.month);
          nextBdayJdn = CalendarEngine.toJdn(cal, nextY, birth.month, Math.min(birth.day, maxD));
        }
        const daysToNext = nextBdayJdn - todayJdn;
        if (daysToNext === 0) {
          this.el.ageNextBday.textContent = 'امروز تولدتان است!';
          this.el.ageNextBdaySub.textContent = 'تولدتان مبارک 🎉';
        } else {
          this.el.ageNextBday.textContent = `${Utils.formatDigits(daysToNext)} روز دیگر`;
          const nextWd = CalendarEngine.getWeekday(nextBdayJdn);
          this.el.ageNextBdaySub.textContent = `روز ${nextWd.fa}`;
        }

        const totalWeeks = Math.floor(diff.totalDays / 7);
        const totalHours = diff.totalDays * 24;
        this.el.ageTotalDays.textContent = Utils.formatNumericResult(diff.totalDays, 'auto', false);
        this.el.ageTotalDaysEn.textContent = `${Utils.formatNumericResult(diff.totalDays, 'auto', true)} days`;
        this.el.ageTotalWeeks.textContent = Utils.formatNumericResult(totalWeeks, 'auto', false);
        this.el.ageTotalWeeksEn.textContent = `${Utils.formatNumericResult(totalWeeks, 'auto', true)} weeks`;
        this.el.ageTotalHours.textContent = Utils.formatNumericResult(totalHours, 'auto', false);
        this.el.ageTotalHoursEn.textContent = `${Utils.formatNumericResult(totalHours, 'auto', true)} hours`;
      },

      /* -------------------- بخش ساعت جهانی -------------------- */
      setTimezoneToNow() {
        const now = new Date();
        this.el.tzTimeInput.value = Utils.formatDigits(`${Utils.pad2(now.getHours())}:${Utils.pad2(now.getMinutes())}`);
      },

      setupTimezone() {
        this.timezoneReady = true;
        this.setTimezoneToNow();
        this.syncTimezoneDropdownUI();
        this.updateTimezone();
      },

      updateTimezone() {
        const srcCity = WorldCities.find((c) => c.id === this.state.tzSource) || WorldCities[0];
        const rawVal = Utils.toEnglishDigits(this.el.tzTimeInput.value || '12:00').trim();
        let hh = 12;
        let mm = 0;
        if (rawVal.includes(':')) {
          const parts = rawVal.split(':');
          hh = Math.min(23, Math.max(0, Number(parts[0]) || 0));
          mm = Math.min(59, Math.max(0, Number(parts[1]) || 0));
        } else {
          const digits = rawVal.replace(/\D/g, '');
          if (digits.length >= 3) {
            hh = Math.min(23, Math.max(0, Number(digits.slice(0, 2)) || 0));
            mm = Math.min(59, Math.max(0, Number(digits.slice(2, 4)) || 0));
          } else if (digits.length > 0) {
            hh = Math.min(23, Math.max(0, Number(digits) || 0));
            mm = 0;
          }
        }
        const srcTotalMin = hh * 60 + mm;

        const q = Utils.normalizeSearch(this.el.tzSearchInput.value);
        let list = [];

        if (!q) {
          list = WorldCities.filter((c) => c.popular && c.id !== srcCity.id).slice(0, 8);
          this.el.tzSearchCount.textContent = `${Utils.formatDigits(list.length)} شهر محبوب (بقیه را جستجو کنید)`;
        } else {
          const tokens = q.split(' ').filter(Boolean);
          list = WorldCities.filter((c) => {
            if (c.id === srcCity.id) return false;
            const hay = Utils.normalizeSearch(`${c.fa} ${c.en} ${c.countryFa} ${c.countryEn}`);
            const words = hay.split(' ').filter(Boolean);
            return tokens.every((t) => Utils.matchTokenFuzzy(t, hay, words).matched);
          });
          this.el.tzSearchCount.textContent = `${Utils.formatDigits(list.length)} نتیجه پیدا شد`;
        }

        if (!list.length) {
          this.el.tzResultsList.innerHTML = `
            <div class="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
              شهر یا کشوری با این نام پیدا نشد.
            </div>
          `;
          return;
        }

        this.el.tzResultsList.innerHTML = list.map((city) => {
          const diffHours = city.offset - srcCity.offset;
          const rawTargetMin = srcTotalMin + Math.round(diffHours * 60);
          let dayLabel = 'امروز';
          let dayBadgeClass = 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
          let normMin = rawTargetMin;
          if (normMin >= 1440) {
            normMin -= 1440;
            dayLabel = 'فردا';
            dayBadgeClass = 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
          } else if (normMin < 0) {
            normMin += 1440;
            dayLabel = 'دیروز';
            dayBadgeClass = 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300';
          }
          const th = Math.floor(normMin / 60);
          const tm = normMin % 60;
          const timeStr = Utils.formatDigits(`${Utils.pad2(th)}:${Utils.pad2(tm)}`);

          const sign = diffHours > 0 ? '+' : '';
          const diffText = diffHours === 0
            ? 'هم‌زمان'
            : `${sign}${Utils.formatDigits(String(diffHours))} ساعت`;

          return `
            <div class="bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                ${Utils.renderFlagHtml(city.flag, city.countryEn, 'md')}
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-bold text-slate-900 dark:text-white truncate">${city.fa}</span>
                    <span class="text-[10px] text-slate-400 dark:text-slate-500 truncate">${city.countryFa}</span>
                  </div>
                  <div class="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate" dir="ltr" style="text-align: right;"><span class="en-sub">${city.en}, ${city.countryEn} • </span>${diffText}</div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <div class="text-left">
                  <div class="text-base font-extrabold text-slate-900 dark:text-white tabular-nums" dir="ltr">${timeStr}</div>
                  <span class="inline-block px-1.5 py-0.5 rounded-md text-[9px] font-semibold ${dayBadgeClass}">${dayLabel}</span>
                </div>
                <button
                  type="button"
                  data-set-src-tz="${city.id}"
                  title="انتخاب به‌عنوان شهر مبدا"
                  class="set-src-tz-btn w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors"
                >
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </button>
              </div>
            </div>
          `;
        }).join('');

        this.el.tzResultsList.querySelectorAll('.set-src-tz-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-set-src-tz');
            this.state.tzSource = id;
            this.el.tzSourceSelect.value = id;
            this.syncTimezoneDropdownUI();
            this.updateTimezone();
          });
        });
      },

      /* -------------------- بخش جستجوی رویدادها و رویداد شخصی -------------------- */
      savePersonalEvent() {
        const title = (this.el.peTitle.value || '').trim();
        const cal = this.el.peCalSelect.value || 'jalali';
        const d = Number(Utils.toEnglishDigits(this.el.peDay.value));
        const m = Number(Utils.toEnglishDigits(this.el.peMonth.value));
        const yRaw = Utils.toEnglishDigits(this.el.peYear.value).trim();
        const y = yRaw ? Number(yRaw) : null;

        if (!title) {
          this.showToast('لطفاً عنوان رویداد را وارد کنید');
          return;
        }
        const testY = y ?? (cal === 'jalali' ? 1403 : 2024);
        const check = CalendarEngine.validate(cal, testY, m, d);
        if (!check.valid) {
          this.showToast(check.message);
          return;
        }

        const event = CalendarEvents.addPersonalEvent({ title, cal, day: d, month: m, year: y });
        const alert = document.getElementById('pe-alert');
        const count = document.getElementById('pe-count');
        if (count.checked) Toolbox.toggleCountdown(Home.key(event));
        count.checked = false;
        if (alert.checked) Home.open(event);
        alert.checked = false;
        this.el.peTitle.value = '';
        this.el.peDay.value = '';
        this.el.peMonth.value = '';
        this.el.peYear.value = '';
        this.el.personalEventForm.classList.add('hidden');
        this.el.personalEventForm.classList.remove('flex');
        this.renderEventSearch();
        if (this.state.lastConvJdn) this.renderDailyEvents(this.state.lastConvJdn);
        this.showToast('رویداد شخصی ذخیره شد');
      },

      renderEventSearch() {
        const q = this.el.eventSearchInput.value || '';
        const { items, mode, usedFuzzy } = CalendarEvents.search(q, this.state.eventCat);

        if (mode === 'week') {
          this.el.eventSearchCount.textContent = items.length
            ? `رویدادهای این هفته (${Utils.formatDigits(items.length)} مورد)`
            : 'رویداد ثبت‌شده‌ای در این هفته وجود ندارد';
        } else {
          this.el.eventSearchCount.textContent = `${Utils.formatDigits(items.length)} رویداد پیدا شد`;
        }

        if (!items.length) {
          this.el.eventSearchResults.innerHTML = `
            <div class="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
              ${mode === 'week' ? 'برای مشاهده سایر مناسبت‌ها، نام رویداد را در کادر بالا جستجو کنید.' : 'نتیجه‌ای با این عبارت پیدا نشد.'}
            </div>
          `;
          return;
        }

        const fuzzyBanner = usedFuzzy
          ? `<div class="px-3 py-2 rounded-xl bg-indigo-50/80 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 text-[11px] text-indigo-700 dark:text-indigo-300 font-medium">نمایش نزدیک‌ترین نتایج با تصحیح خودکار املا</div>`
          : '';

        const cards = items.map((ev) => {
          const meta = CalendarEvents.catMeta[ev.cat] || CalendarEvents.catMeta.global;
          const jFmt = CalendarEngine.formatDate('jalali', CalendarEngine.jdnToJalali(ev.jdn));
          const gFmt = CalendarEngine.formatDate('gregorian', CalendarEngine.jdnToGregorian(ev.jdn));
          const todayTag = ev.isToday
            ? '<span class="px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">امروز</span>'
            : '';
          const delBtn = ev.cat === 'personal' && ev.id
            ? `<button type="button" data-del-pe="${Home.escape(ev.id)}" title="حذف رویداد" class="del-pe-btn p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>`
            : '';

          return `
            <div data-jump-jdn="${ev.jdn}" class="event-card cursor-pointer bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-500/70 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-start justify-between gap-2.5 active:scale-[0.99] transition-all">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-xs font-bold text-slate-900 dark:text-white">${Home.escape(ev.fa)}</span>
                  ${todayTag}
                </div>
                <div class="en-sub text-[11px] text-slate-400 dark:text-slate-500 mt-0.5" dir="ltr" style="text-align: right;">${Home.escape(ev.en)}</div>
                <div class="flex items-center gap-2 mt-1.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 flex-wrap">
                  <span>${jFmt.textFa}</span>
                  <span class="text-slate-300 dark:text-slate-700">•</span>
                  <span class="text-slate-500 dark:text-slate-400 font-medium">${gFmt.textFa}</span>
                </div>
              </div>
              <div class="flex flex-col items-end gap-1.5 shrink-0">
                <span class="px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${meta.badge}">${meta.fa}</span>
                <button type="button" class="event-alert text-xs text-indigo-600 dark:text-indigo-300 py-1">${Home.rules.some(r => r.id === Home.key(ev)) ? 'ویرایش یادآور' : '＋ یادآور'}</button>
                ${delBtn}
              </div>
            </div>
          `;
        }).join('');

        this.el.eventSearchResults.innerHTML = fuzzyBanner + cards;

        this.el.eventSearchResults.querySelectorAll('.event-alert').forEach((btn, i) => {
          btn.onclick = e => { e.stopPropagation(); Home.open(items[i]); };
        });

        this.el.eventSearchResults.querySelectorAll('.del-pe-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const key = btn.getAttribute('data-del-pe');
            CalendarEvents.deletePersonalEvent(key);
            Toolbox.write('counts',Toolbox.read('counts').filter(id=>id!==key));
            Home.sync();
            this.renderEventSearch();
            if (this.state.lastConvJdn) this.renderDailyEvents(this.state.lastConvJdn);
            this.showToast('رویداد شخصی حذف شد');
          });
        });

        this.el.eventSearchResults.querySelectorAll('.event-card').forEach((card) => {
          card.addEventListener('click', () => {
            const jdn = Number(card.getAttribute('data-jump-jdn'));
            if (!jdn) return;
            this.setConverterInputsFromJdn(jdn);
            this.updateDateConversion();
            this.switchDateSubtab('sub-date-convert');
          });
        });
      },

      /* -------------------- بخش مبدل واحدها -------------------- */
      setupUnitConverter() {
        this.el.unitInput.value = Utils.formatDigits('1');
        this.renderCategoryBar();
        this.selectCategory(this.state.activeCategory);
      },

      renderCategoryBar() {
        this.el.unitCategoryBar.innerHTML = UnitCategories.map((cat) => {
          const active = cat.id === this.state.activeCategory;
          return `
            <button
              type="button"
              data-unit-cat="${cat.id}"
              class="unit-cat-btn shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
              }"
            >${cat.name}</button>
          `;
        }).join('');

        this.el.unitCategoryBar.querySelectorAll('.unit-cat-btn').forEach((btn) => {
          btn.addEventListener('click', () => this.selectCategory(btn.getAttribute('data-unit-cat')));
        });
      },

      updatePrecisionButtonsUI(precision) {
        this.el.precisionBtns.forEach((btn) => {
          const active = btn.getAttribute('data-precision') === precision;
          btn.className = `precision-btn px-2 py-1 rounded-md text-[11px] font-semibold transition-all ${
            active
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400'
          }`;
        });
      },

      selectCategory(catId) {
        const cat = UnitConverterEngine.getCategory(catId);
        this.state.activeCategory = cat.id;
        this.renderCategoryBar();

        const savedSrc = this.state.sourceByCat[cat.id] || cat.defaultSource;
        this.el.unitSourceSelect.innerHTML = cat.units
          .map((u) => `<option value="${u.id}">${u.name} (${u.symbol})</option>`)
          .join('');
        this.el.unitSourceSelect.value = savedSrc;
        this.syncUnitDropdownUI();

        const savedPrecision = this.state.precisionByCat[cat.id] || this.settings.defaultPrecision || 'auto';
        this.updatePrecisionButtonsUI(savedPrecision);

        this.updateUnitConversion();
      },

      isUnitPinned(catId, unitId) {
        const arr = this.state.pinnedByCat[catId];
        return Array.isArray(arr) && arr.includes(unitId);
      },

      togglePinUnit(catId, unitId) {
        const arr = Array.isArray(this.state.pinnedByCat[catId]) ? [...this.state.pinnedByCat[catId]] : [];
        const idx = arr.indexOf(unitId);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(unitId);
        this.state.pinnedByCat[catId] = arr;
        this.savePinnedUnits();
        this.updateUnitConversion();
      },

      updateUnitConversion() {
        const cat = UnitConverterEngine.getCategory(this.state.activeCategory);
        const evalRes = Utils.evalMathExpression(this.el.unitInput.value);

        if (evalRes.isExpr && evalRes.valid) {
          this.el.unitCalcPreviewVal.textContent = Utils.formatNumericResult(evalRes.value, 'auto', false);
          this.el.unitCalcPreview.classList.remove('hidden');
        } else {
          this.el.unitCalcPreview.classList.add('hidden');
        }

        if (evalRes.empty || !evalRes.valid) {
          this.el.unitEmptyState.classList.remove('hidden');
          this.el.unitEmptyState.textContent = evalRes.empty
            ? 'برای مشاهده تبدیل هم‌زمان واحدها، یک عدد وارد کنید.'
            : 'عبارت واردشده معتبر نیست (مثال معتبر: 15+2.5).';
          this.el.unitResultsList.innerHTML = '';
          return;
        }

        this.el.unitEmptyState.classList.add('hidden');
        const sourceId = this.el.unitSourceSelect.value || cat.defaultSource;
        const precision = this.state.precisionByCat[cat.id] || this.settings.defaultPrecision || 'auto';
        const results = UnitConverterEngine.convert(cat.id, sourceId, evalRes.value, precision);

        // مرتب‌سازی: سنجاق‌شده‌ها در بالا
        const sortedResults = [...results].sort((a, b) => {
          const pa = this.isUnitPinned(cat.id, a.unit.id) ? 1 : 0;
          const pb = this.isUnitPinned(cat.id, b.unit.id) ? 1 : 0;
          return pb - pa;
        });

        this.el.unitResultsList.innerHTML = sortedResults.map((item) => {
          const { unit, isSource, primaryText, secondaryText, copyText } = item;
          const pinned = this.isUnitPinned(cat.id, unit.id);
          const displayName = Utils.digitMode === 'en' ? unit.nameEn : unit.name;
          const subName = Utils.digitMode === 'en' ? unit.name : unit.nameEn;
          const finalCopyText = this.settings.copyFormat === 'with_unit' ? `${copyText} ${unit.symbol}` : copyText;

          return `
            <div
              data-copy-val="${String(finalCopyText).replace(/"/g, '&quot;')}"
              class="unit-result-card cursor-pointer group bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-500/70 rounded-2xl p-3.5 border ${
                isSource
                  ? 'border-indigo-300 dark:border-indigo-500/50 bg-indigo-50/30 dark:bg-indigo-500/5'
                  : 'border-slate-200/80 dark:border-slate-800'
              } shadow-sm flex items-center justify-between gap-3 active:scale-[0.99] transition-all"
            >
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">${displayName}</span>
                  <span class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-semibold" dir="ltr">${unit.symbol}</span>
                  ${isSource ? '<span class="px-1.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">مبدا</span>' : ''}
                </div>
                <div class="en-sub text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">${subName}</div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <div class="text-left ml-1">
                  <div class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums" dir="ltr">${primaryText}</div>
                  ${Utils.digitMode === 'fa' ? `<div class="en-sub text-[10px] text-slate-400 dark:text-slate-500 tabular-nums" dir="ltr">${secondaryText}</div>` : ''}
                </div>

                <button
                  type="button"
                  data-pin-unit="${unit.id}"
                  title="${pinned ? 'حذف سنجاق' : 'سنجاق به بالای لیست'}"
                  class="pin-unit-btn w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                    pinned
                      ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-amber-500'
                  }"
                >
                  <svg class="w-3.5 h-3.5" fill="${pinned ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </button>

                <button
                  type="button"
                  data-make-src="${unit.id}"
                  title="انتخاب به‌عنوان واحد مبدا"
                  class="make-src-btn w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors"
                >
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </button>
              </div>
            </div>
          `;
        }).join('');

        this.el.unitResultsList.querySelectorAll('.pin-unit-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.togglePinUnit(cat.id, btn.getAttribute('data-pin-unit'));
          });
        });

        this.el.unitResultsList.querySelectorAll('.make-src-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const uid = btn.getAttribute('data-make-src');
            this.el.unitSourceSelect.value = uid;
            this.state.sourceByCat[cat.id] = uid;
            this.syncUnitDropdownUI();
            this.updateUnitConversion();
          });
        });

        this.el.unitResultsList.querySelectorAll('.unit-result-card').forEach((card) => {
          card.addEventListener('click', () => {
            const val = card.getAttribute('data-copy-val');
            if (val && Utils.copyToClipboard(val)) this.showToast(`کپی شد: ${val}`);
          });
        });
      },

      showToast(message) {
        if (!this.el.toast) return;
        this.el.toastText.textContent = message;
        this.el.toast.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
        this.el.toast.classList.add('opacity-100', 'translate-y-0');
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => {
          this.el.toast.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
          this.el.toast.classList.remove('opacity-100', 'translate-y-0');
        }, 2200);
      },
    };

    // Close the active overlay first.
    window.closeActiveSheet = function () {
      if (Dropdowns.close(true)) return true;
      if (Toolbox.back()) return true;
      if (!document.getElementById('alert-overlay').hidden) {
        Home.close();
        return true;
      }
      try {
        if (AppUI.el && AppUI.el.calendarModal && !AppUI.el.calendarModal.classList.contains('hidden')) {
          AppUI.closeCalendarModal();
          return true;
        }
        if (AppUI.el && AppUI.el.settingsModal && !AppUI.el.settingsModal.classList.contains('hidden')) {
          AppUI.closeSettings();
          return true;
        }
      } catch (e) {}
      return false;
    };

    (function startApp() {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => AppUI.init());
      } else {
        AppUI.init();
      }
    })();
