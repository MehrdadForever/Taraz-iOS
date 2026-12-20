'use strict';

    /* =========================================================================
       ۵. دسته‌بندی‌ها و موتور تبدیل واحدها (۱۳ دسته مرتب بر اساس کاربرد)
       ========================================================================= */
    const UnitCategories = [
      {
        id: 'length', name: 'طول', defaultSource: 'm',
        units: [
          { id: 'mm', name: 'میلی‌متر', nameEn: 'Millimeter', symbol: 'mm', factor: 0.001 },
          { id: 'cm', name: 'سانتی‌متر', nameEn: 'Centimeter', symbol: 'cm', factor: 0.01 },
          { id: 'm', name: 'متر', nameEn: 'Meter', symbol: 'm', factor: 1 },
          { id: 'km', name: 'کیلومتر', nameEn: 'Kilometer', symbol: 'km', factor: 1000 },
          { id: 'in', name: 'اینچ', nameEn: 'Inch', symbol: 'in', factor: 0.0254 },
          { id: 'ft', name: 'فوت', nameEn: 'Foot', symbol: 'ft', factor: 0.3048 },
          { id: 'yd', name: 'یارد', nameEn: 'Yard', symbol: 'yd', factor: 0.9144 },
          { id: 'mi', name: 'مایل', nameEn: 'Mile', symbol: 'mi', factor: 1609.344 },
        ],
      },
      {
        id: 'mass', name: 'وزن و جرم', defaultSource: 'kg',
        units: [
          { id: 'mg', name: 'میلی‌گرم', nameEn: 'Milligram', symbol: 'mg', factor: 0.000001 },
          { id: 'g', name: 'گرم', nameEn: 'Gram', symbol: 'g', factor: 0.001 },
          { id: 'kg', name: 'کیلوگرم', nameEn: 'Kilogram', symbol: 'kg', factor: 1 },
          { id: 't', name: 'تن', nameEn: 'Metric Ton', symbol: 't', factor: 1000 },
          { id: 'oz', name: 'اونس', nameEn: 'Ounce', symbol: 'oz', factor: 0.028349523125 },
          { id: 'lb', name: 'پوند', nameEn: 'Pound', symbol: 'lb', factor: 0.45359237 },
          { id: 'mesghal', name: 'مثقال', nameEn: 'Mesghal', symbol: 'مثقال', factor: 0.0046083 },
          { id: 'ct', name: 'قیراط', nameEn: 'Carat', symbol: 'ct', factor: 0.0002 },
        ],
      },
      {
        id: 'temperature', name: 'دما', defaultSource: 'c', nonLinear: true,
        units: [
          { id: 'c', name: 'سانتی‌گراد', nameEn: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
          { id: 'f', name: 'فارنهایت', nameEn: 'Fahrenheit', symbol: '°F', toBase: (v) => (v - 32) * (5 / 9), fromBase: (v) => v * (9 / 5) + 32 },
          { id: 'k', name: 'کلوین', nameEn: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
        ],
      },
      {
        id: 'area', name: 'مساحت', defaultSource: 'm2',
        units: [
          { id: 'mm2', name: 'میلی‌متر مربع', nameEn: 'Square Millimeter', symbol: 'mm²', factor: 1e-6 },
          { id: 'cm2', name: 'سانتی‌متر مربع', nameEn: 'Square Centimeter', symbol: 'cm²', factor: 1e-4 },
          { id: 'm2', name: 'متر مربع', nameEn: 'Square Meter', symbol: 'm²', factor: 1 },
          { id: 'ha', name: 'هکتار', nameEn: 'Hectare', symbol: 'ha', factor: 10000 },
          { id: 'km2', name: 'کیلومتر مربع', nameEn: 'Square Kilometer', symbol: 'km²', factor: 1e6 },
          { id: 'ft2', name: 'فوت مربع', nameEn: 'Square Foot', symbol: 'ft²', factor: 0.09290304 },
          { id: 'yd2', name: 'یارد مربع', nameEn: 'Square Yard', symbol: 'yd²', factor: 0.83612736 },
          { id: 'acre', name: 'جریب (آکر)', nameEn: 'Acre', symbol: 'ac', factor: 4046.8564224 },
        ],
      },
      {
        id: 'volume', name: 'حجم', defaultSource: 'l',
        units: [
          { id: 'ml', name: 'میلی‌لیتر (سی‌سی)', nameEn: 'Milliliter', symbol: 'mL', factor: 0.001 },
          { id: 'l', name: 'لیتر', nameEn: 'Liter', symbol: 'L', factor: 1 },
          { id: 'm3', name: 'متر مکعب', nameEn: 'Cubic Meter', symbol: 'm³', factor: 1000 },
          { id: 'tsp', name: 'قاشق چای‌خوری', nameEn: 'Teaspoon', symbol: 'tsp', factor: 0.00492892 },
          { id: 'tbsp', name: 'قاشق غذاخوری', nameEn: 'Tablespoon', symbol: 'tbsp', factor: 0.0147868 },
          { id: 'cup', name: 'پیمانه (لیوان)', nameEn: 'US Cup', symbol: 'cup', factor: 0.236588 },
          { id: 'floz', name: 'اونس مایع', nameEn: 'Fluid Ounce', symbol: 'fl oz', factor: 0.0295735 },
          { id: 'gal', name: 'گالن آمریکایی', nameEn: 'US Gallon', symbol: 'gal', factor: 3.785411784 },
        ],
      },
      {
        id: 'speed', name: 'سرعت', defaultSource: 'kmh',
        units: [
          { id: 'ms', name: 'متر بر ثانیه', nameEn: 'Meter/second', symbol: 'm/s', factor: 1 },
          { id: 'kmh', name: 'کیلومتر بر ساعت', nameEn: 'Kilometer/hour', symbol: 'km/h', factor: 1 / 3.6 },
          { id: 'mph', name: 'مایل بر ساعت', nameEn: 'Mile/hour', symbol: 'mph', factor: 0.44704 },
          { id: 'knot', name: 'گره دریایی', nameEn: 'Knot', symbol: 'kn', factor: 0.514444 },
          { id: 'fts', name: 'فوت بر ثانیه', nameEn: 'Foot/second', symbol: 'ft/s', factor: 0.3048 },
        ],
      },
      {
        id: 'time', name: 'زمان', defaultSource: 'hr',
        units: [
          { id: 'ms', name: 'میلی‌ثانیه', nameEn: 'Millisecond', symbol: 'ms', factor: 0.001 },
          { id: 's', name: 'ثانیه', nameEn: 'Second', symbol: 's', factor: 1 },
          { id: 'min', name: 'دقیقه', nameEn: 'Minute', symbol: 'min', factor: 60 },
          { id: 'hr', name: 'ساعت', nameEn: 'Hour', symbol: 'h', factor: 3600 },
          { id: 'day', name: 'روز', nameEn: 'Day', symbol: 'd', factor: 86400 },
          { id: 'wk', name: 'هفته', nameEn: 'Week', symbol: 'wk', factor: 604800 },
          { id: 'mo', name: 'ماه (۳۰ روزه)', nameEn: 'Month (30d)', symbol: 'mo', factor: 2592000 },
          { id: 'yr', name: 'سال (۳۶۵ روزه)', nameEn: 'Year (365d)', symbol: 'yr', factor: 31536000 },
        ],
      },
      {
        id: 'data', name: 'حجم داده', defaultSource: 'gb',
        units: [
          { id: 'bit', name: 'بیت', nameEn: 'Bit', symbol: 'b', factor: 0.125 },
          { id: 'B', name: 'بایت', nameEn: 'Byte', symbol: 'B', factor: 1 },
          { id: 'kb', name: 'کیلوبایت', nameEn: 'Kilobyte', symbol: 'KB', factor: 1024 },
          { id: 'mb', name: 'مگابایت', nameEn: 'Megabyte', symbol: 'MB', factor: 1024 ** 2 },
          { id: 'gb', name: 'گیگابایت', nameEn: 'Gigabyte', symbol: 'GB', factor: 1024 ** 3 },
          { id: 'tb', name: 'ترابایت', nameEn: 'Terabyte', symbol: 'TB', factor: 1024 ** 4 },
          { id: 'pb', name: 'پتابایت', nameEn: 'Petabyte', symbol: 'PB', factor: 1024 ** 5 },
        ],
      },
      {
        id: 'fuel', name: 'مصرف سوخت', defaultSource: 'l100km', nonLinear: true,
        units: [
          { id: 'l100km', name: 'لیتر در ۱۰۰ کیلومتر', nameEn: 'L/100km', symbol: 'L/100km', toBase: (v) => (v > 0 ? 100 / v : NaN), fromBase: (b) => (b > 0 ? 100 / b : NaN) },
          { id: 'kml', name: 'کیلومتر بر لیتر', nameEn: 'Kilometer/Liter', symbol: 'km/L', toBase: (v) => v, fromBase: (b) => b },
          { id: 'mpg_us', name: 'مایل بر گالن (آمریکا)', nameEn: 'MPG (US)', symbol: 'mpg US', toBase: (v) => v * 0.425143707, fromBase: (b) => b / 0.425143707 },
          { id: 'mpg_uk', name: 'مایل بر گالن (انگلیس)', nameEn: 'MPG (UK)', symbol: 'mpg UK', toBase: (v) => v * 0.35400619, fromBase: (b) => b / 0.35400619 },
        ],
      },
      {
        id: 'shoe', name: 'سایز کفش', defaultSource: 'eu', nonLinear: true,
        units: [
          { id: 'eu', name: 'اروپا و ایران (EU)', nameEn: 'EU Size', symbol: 'EU', toBase: (v) => (v - 1.5) * (2 / 3), fromBase: (cm) => cm * 1.5 + 1.5 },
          { id: 'us_m', name: 'آمریکا مردانه (US M)', nameEn: 'US Men', symbol: 'US M', toBase: (v) => (v + 22) * (2.54 / 3), fromBase: (cm) => cm * (3 / 2.54) - 22 },
          { id: 'us_w', name: 'آمریکا زنانه (US W)', nameEn: 'US Women', symbol: 'US W', toBase: (v) => (v + 20.5) * (2.54 / 3), fromBase: (cm) => cm * (3 / 2.54) - 20.5 },
          { id: 'uk', name: 'انگلیس (UK)', nameEn: 'UK Size', symbol: 'UK', toBase: (v) => (v + 23) * (2.54 / 3), fromBase: (cm) => cm * (3 / 2.54) - 23 },
          { id: 'cm', name: 'طول پا (سانتی‌متر)', nameEn: 'Foot Length (cm)', symbol: 'cm', toBase: (v) => v, fromBase: (cm) => cm },
        ],
      },
      {
        id: 'pressure', name: 'فشار', defaultSource: 'bar',
        units: [
          { id: 'pa', name: 'پاسکال', nameEn: 'Pascal', symbol: 'Pa', factor: 1 },
          { id: 'kpa', name: 'کیلوپاسکال', nameEn: 'Kilopascal', symbol: 'kPa', factor: 1000 },
          { id: 'bar', name: 'بار', nameEn: 'Bar', symbol: 'bar', factor: 100000 },
          { id: 'psi', name: 'پی‌اس‌آی', nameEn: 'PSI', symbol: 'psi', factor: 6894.757293 },
          { id: 'atm', name: 'اتمسفر', nameEn: 'Atmosphere', symbol: 'atm', factor: 101325 },
          { id: 'mmhg', name: 'میلی‌متر جیوه', nameEn: 'mmHg', symbol: 'mmHg', factor: 133.322368 },
        ],
      },
      {
        id: 'energy', name: 'انرژی', defaultSource: 'kcal',
        units: [
          { id: 'j', name: 'ژول', nameEn: 'Joule', symbol: 'J', factor: 1 },
          { id: 'kj', name: 'کیلوژول', nameEn: 'Kilojoule', symbol: 'kJ', factor: 1000 },
          { id: 'cal', name: 'کالری', nameEn: 'Calorie', symbol: 'cal', factor: 4.184 },
          { id: 'kcal', name: 'کیلوکالری', nameEn: 'Kilocalorie', symbol: 'kcal', factor: 4184 },
          { id: 'wh', name: 'وات‌ساعت', nameEn: 'Watt-hour', symbol: 'Wh', factor: 3600 },
          { id: 'kwh', name: 'کیلووات‌ساعت', nameEn: 'Kilowatt-hour', symbol: 'kWh', factor: 3600000 },
        ],
      },
      {
        id: 'power', name: 'توان', defaultSource: 'kw',
        units: [
          { id: 'w', name: 'وات', nameEn: 'Watt', symbol: 'W', factor: 1 },
          { id: 'kw', name: 'کیلووات', nameEn: 'Kilowatt', symbol: 'kW', factor: 1000 },
          { id: 'mw', name: 'مگاوات', nameEn: 'Megawatt', symbol: 'MW', factor: 1000000 },
          { id: 'hp', name: 'اسب بخار (مکانیکی)', nameEn: 'Horsepower', symbol: 'hp', factor: 745.699872 },
          { id: 'ps', name: 'اسب بخار متریک', nameEn: 'Metric HP', symbol: 'PS', factor: 735.49875 },
        ],
      },
    ];

    const UnitConverterEngine = {
      getCategory(id) {
        return UnitCategories.find((c) => c.id === id) || UnitCategories[0];
      },

      convert(catId, sourceUnitId, value, precision = 'auto') {
        const cat = this.getCategory(catId);
        const src = cat.units.find((u) => u.id === sourceUnitId) || cat.units[0];
        const baseVal = cat.nonLinear ? src.toBase(value) : value * src.factor;

        return cat.units.map((u) => {
          const converted = u.id === src.id
            ? value
            : cat.nonLinear
              ? u.fromBase(baseVal)
              : baseVal / u.factor;
          return {
            unit: u,
            isSource: u.id === src.id,
            rawValue: converted,
            primaryText: Utils.formatNumericResult(converted, precision, false),
            secondaryText: Utils.formatNumericResult(converted, precision, true),
            copyText: Utils.formatNumericResult(converted, precision, Utils.digitMode === 'en'),
          };
        });
      },
    };
