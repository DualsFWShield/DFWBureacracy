const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];

/**
 * Format large numeric quantities with French grouping and compact suffixes.
 * @param {number} value
 * @param {boolean} [compact=false]
 * @returns {string}
 */
export function formatNumber(value, compact = false) {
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

  const tier = Math.min(Math.floor(Math.log10(value) / 3), SUFFIXES.length - 1);
  if (tier <= 0) {
    return Math.floor(value).toString();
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
    return `${pct.toFixed(2).replace('.', ',')} %`;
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
    return `${hours} h ${mins} min`;
  }
  if (mins > 0) {
    return `${mins} min ${rem} s`;
  }
  return `${rem} s`;
}
