'use strict';

    /* =========================================================================
       ۱. ابزارهای کمکی عمومی (Utils)
       ========================================================================= */
    const Utils = {
      digitMode: 'fa', // 'fa' یا 'en'
      useThousandSeparator: true,

      toEnglishDigits(str) {
        if (str === null || str === undefined) return '';
        return String(str)
          .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
          .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
      },

      toPersianDigits(str) {
        if (str === null || str === undefined) return '';
        const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return String(str).replace(/\d/g, (d) => faDigits[Number(d)]);
      },

      formatDigits(str) {
        const eng = this.toEnglishDigits(str);
        return this.digitMode === 'fa' ? this.toPersianDigits(eng) : eng;
      },

      pad2(n) {
        return String(n).padStart(2, '0');
      },

      normalizeSearch(str) {
        return this.toEnglishDigits(String(str || ''))
          .toLowerCase()
          .replace(/ي/g, 'ی')
          .replace(/ك/g, 'ک')
          .replace(/[أإآ]/g, 'ا')
          .replace(/ة/g, 'ه')
          .replace(/[\u200c\u064b-\u065f]/g, ' ')
          .replace(/['’`\-_.,/()]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      },

      // الگوریتم Damerau-Levenshtein برای تشخیص غلط املایی
      editDistance(a, b) {
        const m = a.length;
        const n = b.length;
        if (m === 0) return n;
        if (n === 0) return m;
        const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;
        for (let i = 1; i <= m; i++) {
          for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
              dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
            }
          }
        }
        return dp[m][n];
      },

      matchTokenFuzzy(token, haystack, words) {
        if (!token) return { matched: true, fuzzy: false, score: 0 };
        if (haystack.includes(token)) return { matched: true, fuzzy: false, score: 0 };
        // سال‌ها و اعداد باید دقیق مطابقت داشته باشند
        if (/^\d+$/.test(token)) return { matched: false, fuzzy: false, score: 99 };
        if (token.length < 3) return { matched: false, fuzzy: false, score: 99 };

        const maxDist = token.length <= 4 ? 1 : 2;
        let best = 99;
        for (let i = 0; i < words.length; i++) {
          const w = words[i];
          if (!w || Math.abs(w.length - token.length) > maxDist) continue;
          const d = this.editDistance(token, w);
          if (d < best) best = d;
          if (best === 1) break;
        }
        if (best <= maxDist) return { matched: true, fuzzy: true, score: best };
        return { matched: false, fuzzy: false, score: 99 };
      },

      renderFlagHtml(code, alt, size = 'md') {
        const c = String(code || '').toLowerCase();
        const upper = c.toUpperCase();
        const dim = size === 'sm' ? 'w-5 h-3.5 text-[8px]' : 'w-7 h-5 text-[10px]';
        const svgInner = OfflineFlags[c];
        if (svgInner) {
          return `<span class="relative inline-flex items-center justify-center ${dim} rounded-[4px] overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700/80 shrink-0" title="${alt || upper}">
            <svg class="w-full h-full block" viewBox="0 0 36 24" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-label="${alt || upper}">${svgInner}</svg>
          </span>`;
        }
        return `<span class="relative inline-flex items-center justify-center ${dim} rounded-[4px] overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700/80 shrink-0 font-bold text-slate-600 dark:text-slate-300">${upper}</span>`;
      },

      // ارزیابی امن عبارات ریاضی ساده (+ - * / و پرانتز) بدون eval
      evalMathExpression(raw) {
        const str = this.toEnglishDigits(String(raw || ''))
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/−/g, '-')
          .replace(/,/g, '')
          .replace(/٫/g, '.')
          .trim();

        if (!str) return { empty: true, valid: false, value: NaN, isExpr: false };
        if (!/^[0-9+\-*/().\s]+$/.test(str)) return { empty: false, valid: false, value: NaN, isExpr: false };

        const isExpr = /[+*/()]|\d-/.test(str);
        if (!isExpr) {
          const n = Number(str);
          return Number.isFinite(n)
            ? { empty: false, valid: true, value: n, isExpr: false }
            : { empty: false, valid: false, value: NaN, isExpr: false };
        }

        try {
          const tokens = [];
          let i = 0;
          while (i < str.length) {
            const ch = str[i];
            if (ch === ' ') { i++; continue; }
            if (/[0-9.]/.test(ch)) {
              let num = '';
              while (i < str.length && /[0-9.]/.test(str[i])) num += str[i++];
              const val = Number(num);
              if (!Number.isFinite(val)) return { empty: false, valid: false, value: NaN, isExpr: true };
              tokens.push({ type: 'num', value: val });
            } else if ('+-*/()'.includes(ch)) {
              tokens.push({ type: 'op', value: ch });
              i++;
            } else {
              return { empty: false, valid: false, value: NaN, isExpr: true };
            }
          }

          let pos = 0;
          const peek = () => tokens[pos];
          const consume = () => tokens[pos++];

          const parseExpr = () => {
            let left = parseTerm();
            while (peek() && (peek().value === '+' || peek().value === '-')) {
              const op = consume().value;
              const right = parseTerm();
              left = op === '+' ? left + right : left - right;
            }
            return left;
          };

          const parseTerm = () => {
            let left = parseFactor();
            while (peek() && (peek().value === '*' || peek().value === '/')) {
              const op = consume().value;
              const right = parseFactor();
              if (op === '/' && right === 0) return NaN;
              left = op === '*' ? left * right : left / right;
            }
            return left;
          };

          const parseFactor = () => {
            const t = peek();
            if (!t) return NaN;
            if (t.value === '+') { consume(); return parseFactor(); }
            if (t.value === '-') { consume(); return -parseFactor(); }
            if (t.value === '(') {
              consume();
              const val = parseExpr();
              if (!peek() || peek().value !== ')') return NaN;
              consume();
              return val;
            }
            if (t.type === 'num') { consume(); return t.value; }
            return NaN;
          };

          const result = parseExpr();
          if (pos !== tokens.length || !Number.isFinite(result)) {
            return { empty: false, valid: false, value: NaN, isExpr: true };
          }
          return { empty: false, valid: true, value: result, isExpr: true };
        } catch (e) {
          return { empty: false, valid: false, value: NaN, isExpr: true };
        }
      },

      formatNumericResult(num, precision = 'auto', forceEnglish = false) {
        if (!Number.isFinite(num)) return '—';
        if (Math.abs(num) < 1e-12) num = 0;

        let formatted;
        if (precision === '2' || precision === '4') {
          const dec = Number(precision);
          formatted = num.toFixed(dec);
          if (formatted === '-0.00' || formatted === '-0.0000') formatted = (0).toFixed(dec);
        } else {
          const abs = Math.abs(num);
          if (abs !== 0 && (abs >= 1e12 || abs < 1e-6)) {
            formatted = num.toExponential(4).replace(/\.?0+e/, 'e');
          } else {
            formatted = Number(num.toPrecision(10)).toString();
          }
        }

        if (formatted.includes('e')) {
          return forceEnglish ? formatted : this.formatDigits(formatted);
        }

        const parts = formatted.split('.');
        const intPart = parts[0];
        const decPart = parts[1];
        const sign = intPart.startsWith('-') ? '-' : '';
        const cleanInt = sign ? intPart.slice(1) : intPart;
        const groupedInt = this.useThousandSeparator
          ? cleanInt.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
          : cleanInt;
        const withSep = decPart !== undefined ? `${sign}${groupedInt}.${decPart}` : `${sign}${groupedInt}`;
        return forceEnglish ? withSep : this.formatDigits(withSep);
      },

      copyToClipboard(text) {
        try {
          const ta = document.createElement('textarea');
          ta.value = String(text);
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0,ta.value.length);
          const copied=document.execCommand('copy');
          document.body.removeChild(ta);
          if (!copied && navigator.clipboard) {
            navigator.clipboard.writeText(String(text)).catch(()=>AppUI.showToast('اجازهٔ کپی داده نشد'));
            return true;
          }
          return copied;
        } catch (e) {
          return false;
        }
      },
    };
