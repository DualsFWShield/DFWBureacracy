const SUFFIXES = [
  '',
  'K',
  'M',
  'B',
  'T',
  'Qa',
  'Qi',
  'Sx',
  'Sp',
  'Oc',
  'No',
  'Dc',
  'Ud',
  'Dd',
  'Td',
  'Qad',
  'Qid'
];

/**
 * Format large numeric quantities with French grouping, extended suffixes, and scientific fallback.
 * @param {number} value
 * @param {boolean} [compact=false]
 * @returns {string}
 */
export function formatNumber(value, compact = false) {
  if (value === Infinity) {
    return '∞';
  }
  if (!Number.isFinite(value) || value < 0) {
    return '0';
  }
  if (value < 1000) {
    return Math.floor(value).toString();
  }
  if (!compact && value < 100000) {
    return Math.floor(value)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  const tier = Math.floor(Math.log10(value) / 3);
  if (tier <= 0) {
    return Math.floor(value).toString();
  }
  if (tier >= SUFFIXES.length) {
    return value.toExponential(2).replace('.', ',').replace('+', '');
  }
  const scaled = value / 10 ** (tier * 3);
  const decimals = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
  const formatted = scaled.toFixed(decimals).replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1').replace('.', ',');
  return `${formatted}${SUFFIXES[tier]}`;
}

/**
 * Format percentage of world population validated (out of 8.2B).
 * @param {number} totalValidated
 * @param {number} [worldPopulation=8200000000]
 * @returns {string}
 */
export function formatHumanityPercent(totalValidated, worldPopulation = 8200000000) {
  const pct = Math.min(100, Math.max(0, (totalValidated / worldPopulation) * 100));
  if (pct >= 100) {
    return '100 %';
  }
  if (pct >= 10) {
    const capped = Math.min(99.99, Math.floor(pct * 100) / 100);
    return `${capped.toFixed(2).replace('.', ',')} %`;
  }
  if (pct >= 0.1) {
    return `${pct.toFixed(3).replace('.', ',')} %`;
  }
  return `${pct.toFixed(4).replace('.', ',')} %`;
}

/**
 * Format duration in seconds into readable French time string.
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  if (hours > 0) {
    return `${hours} h ${String(mins).padStart(2, '0')} min ${String(rem).padStart(2, '0')} s`;
  }
  if (mins > 0) {
    return `${mins} min ${String(rem).padStart(2, '0')} s`;
  }
  return `${rem} s`;
}

/**
 * Format duration as compact live timer (MM:SS under 1h, H:MM:SS above).
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatClock(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(mins)}:${pad(rem)}`;
  }
  return `${pad(mins)}:${pad(rem)}`;
}
