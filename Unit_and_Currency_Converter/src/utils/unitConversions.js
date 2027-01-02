// Digital storage uses binary units (1024 base):
// 1 B = 8 b, 1 KB (KiB) = 1024 B, 1 MB (MiB) = 1024^2 B, etc.

export const UNIT_CATEGORIES = {
  length: {
    id: 'length',
    label: 'Length',
    baseUnit: 'm',
    defaultFrom: 'km',
    defaultTo: 'mi',
    units: {
      m: { label: 'Meter', symbol: 'm', toBase: 1 },
      km: { label: 'Kilometer', symbol: 'km', toBase: 1000 },
      cm: { label: 'Centimeter', symbol: 'cm', toBase: 0.01 },
      mm: { label: 'Millimeter', symbol: 'mm', toBase: 0.001 },
      mi: { label: 'Mile', symbol: 'mi', toBase: 1609.344 },
      yd: { label: 'Yard', symbol: 'yd', toBase: 0.9144 },
      ft: { label: 'Foot', symbol: 'ft', toBase: 0.3048 },
      in: { label: 'Inch', symbol: 'in', toBase: 0.0254 },
    },
  },
  weight: {
    id: 'weight',
    label: 'Weight / Mass',
    baseUnit: 'kg',
    defaultFrom: 'kg',
    defaultTo: 'lb',
    units: {
      kg: { label: 'Kilogram', symbol: 'kg', toBase: 1 },
      g: { label: 'Gram', symbol: 'g', toBase: 0.001 },
      mg: { label: 'Milligram', symbol: 'mg', toBase: 0.000001 },
      t: { label: 'Metric Ton', symbol: 't', toBase: 1000 },
      lb: { label: 'Pound', symbol: 'lb', toBase: 0.45359237 },
      oz: { label: 'Ounce', symbol: 'oz', toBase: 0.028349523125 },
    },
  },
  temperature: {
    id: 'temperature',
    label: 'Temperature',
    isTemperature: true,
    defaultFrom: 'c',
    defaultTo: 'f',
    units: {
      c: { label: 'Celsius', symbol: '°C' },
      f: { label: 'Fahrenheit', symbol: '°F' },
      k: { label: 'Kelvin', symbol: 'K' },
    },
  },
  area: {
    id: 'area',
    label: 'Area',
    baseUnit: 'm2',
    defaultFrom: 'm2',
    defaultTo: 'ft2',
    units: {
      m2: { label: 'Square Meter', symbol: 'm²', toBase: 1 },
      km2: { label: 'Square Kilometer', symbol: 'km²', toBase: 1e6 },
      cm2: { label: 'Square Centimeter', symbol: 'cm²', toBase: 0.0001 },
      ha: { label: 'Hectare', symbol: 'ha', toBase: 10000 },
      ac: { label: 'Acre', symbol: 'ac', toBase: 4046.8564224 },
      ft2: { label: 'Square Foot', symbol: 'ft²', toBase: 0.09290304 },
    },
  },
  volume: {
    id: 'volume',
    label: 'Volume',
    baseUnit: 'l',
    defaultFrom: 'l',
    defaultTo: 'gal',
    units: {
      l: { label: 'Liter', symbol: 'L', toBase: 1 },
      ml: { label: 'Milliliter', symbol: 'mL', toBase: 0.001 },
      m3: { label: 'Cubic Meter', symbol: 'm³', toBase: 1000 },
      gal: { label: 'Gallon (US)', symbol: 'gal', toBase: 3.785411784 },
      qt: { label: 'Quart (US)', symbol: 'qt', toBase: 0.946352946 },
      cup: { label: 'Cup (US)', symbol: 'cup', toBase: 0.2365882365 },
    },
  },
  speed: {
    id: 'speed',
    label: 'Speed',
    baseUnit: 'ms',
    defaultFrom: 'kmh',
    defaultTo: 'mph',
    units: {
      ms: { label: 'Meter per Second', symbol: 'm/s', toBase: 1 },
      kmh: { label: 'Kilometer per Hour', symbol: 'km/h', toBase: 1 / 3.6 },
      mph: { label: 'Mile per Hour', symbol: 'mph', toBase: 0.44704 },
      kn: { label: 'Knot', symbol: 'kn', toBase: 0.514444 },
    },
  },
  time: {
    id: 'time',
    label: 'Time',
    baseUnit: 's',
    defaultFrom: 'h',
    defaultTo: 'min',
    units: {
      s: { label: 'Second', symbol: 's', toBase: 1 },
      min: { label: 'Minute', symbol: 'min', toBase: 60 },
      h: { label: 'Hour', symbol: 'h', toBase: 3600 },
      day: { label: 'Day', symbol: 'd', toBase: 86400 },
      week: { label: 'Week', symbol: 'wk', toBase: 604800 },
      month: { label: 'Month (30 days)', symbol: 'mo', toBase: 2592000 },
      year: { label: 'Year (365 days)', symbol: 'yr', toBase: 31536000 },
    },
  },
  storage: {
    id: 'storage',
    label: 'Digital Storage',
    note: 'Binary units (1024-based)',
    baseUnit: 'b',
    defaultFrom: 'gb',
    defaultTo: 'mb',
    units: {
      b: { label: 'Bit', symbol: 'b', toBase: 1 },
      B: { label: 'Byte', symbol: 'B', toBase: 8 },
      kb: { label: 'Kilobyte (1024 B)', symbol: 'KB', toBase: 8 * 1024 },
      mb: { label: 'Megabyte (1024 KB)', symbol: 'MB', toBase: 8 * 1024 ** 2 },
      gb: { label: 'Gigabyte (1024 MB)', symbol: 'GB', toBase: 8 * 1024 ** 3 },
      tb: { label: 'Terabyte (1024 GB)', symbol: 'TB', toBase: 8 * 1024 ** 4 },
    },
  },
};

export function convertTemperature(value, fromUnit, toUnit) {
  if (fromUnit === toUnit) return value;

  // Step 1: Convert source to Celsius
  let celsius;
  if (fromUnit === 'c') celsius = value;
  else if (fromUnit === 'f') celsius = (value - 32) * (5 / 9);
  else if (fromUnit === 'k') celsius = value - 273.15;
  else return NaN;

  // Step 2: Convert Celsius to target
  if (toUnit === 'c') return celsius;
  if (toUnit === 'f') return celsius * (9 / 5) + 32;
  if (toUnit === 'k') return celsius + 273.15;
  return NaN;
}

export function convertUnit(value, categoryId, fromUnit, toUnit) {
  const numericValue = Number(value);
  if (value === '' || Number.isNaN(numericValue)) return null;

  const category = UNIT_CATEGORIES[categoryId];
  if (!category) return null;

  const fromDef = category.units[fromUnit];
  const toDef = category.units[toUnit];
  if (!fromDef || !toDef) return null;

  if (category.isTemperature) {
    return convertTemperature(numericValue, fromUnit, toUnit);
  }

  if (fromUnit === toUnit) return numericValue;

  const baseValue = numericValue * fromDef.toBase;
  return baseValue / toDef.toBase;
}

export function getUnitOptions(categoryId) {
  const category = UNIT_CATEGORIES[categoryId];
  if (!category) return [];
  return Object.entries(category.units).map(([code, meta]) => ({
    code,
    label: meta.label,
    symbol: meta.symbol,
    searchText: `${meta.label} ${meta.symbol} ${code}`.toLowerCase(),
  }));
}

export const POPULAR_CONVERSIONS = [
  { id: 'pop-km-mi', type: 'unit', category: 'length', from: 'km', to: 'mi', label: 'Kilometers → Miles' },
  { id: 'pop-kg-lb', type: 'unit', category: 'weight', from: 'kg', to: 'lb', label: 'Kilograms → Pounds' },
  { id: 'pop-c-f', type: 'unit', category: 'temperature', from: 'c', to: 'f', label: 'Celsius → Fahrenheit' },
  { id: 'pop-inr-usd', type: 'currency', category: 'currency', from: 'INR', to: 'USD', label: 'INR → USD' },
  { id: 'pop-usd-inr', type: 'currency', category: 'currency', from: 'USD', to: 'INR', label: 'USD → INR' },
];