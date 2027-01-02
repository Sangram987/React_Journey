export function formatNumber(value, maxDecimals = 6) {
  if (value === '' || value === null || value === undefined || Number.isNaN(Number(value))) {
    return '';
  }

  const num = Number(value);
  if (num === 0) return '0';

  const abs = Math.abs(num);
  // Use scientific notation only for extreme magnitudes
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return num.toExponential(4);
  }

  // Determine sensible decimal places based on magnitude
  let decimals = maxDecimals;
  if (abs >= 1000) decimals = Math.min(maxDecimals, 2);
  else if (abs >= 1) decimals = Math.min(maxDecimals, 4);

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatRawValue(value, maxDecimals = 6) {
  if (value === '' || value === null || value === undefined || Number.isNaN(Number(value))) {
    return '';
  }
  const num = Number(value);
  if (num === 0) return '0';
  return parseFloat(num.toFixed(maxDecimals)).toString();
}

export function formatTimestamp(isoOrDate) {
  if (!isoOrDate) return '';
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return String(isoOrDate);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}