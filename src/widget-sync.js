// Standalone Android Widget & Nothing Glyph Toy sync for DFWBureacracy (Zero DFWS-Core)
export function startBureacracyWidgetSync(stateManager) {
  const push = () => {
    try {
      const plugin = window.Capacitor?.Plugins?.DFWWidget;
      if (!plugin?.updateWidget) return;
      const snap = stateManager?.getState?.() || {};
      const stamps = Number(snap.stamps || snap.totalStamps || 0);
      const pct = Number(snap.humanityProgress || snap.progress || 0);
      const ratio = Math.max(0, Math.min(1, pct > 1 ? pct / 100 : pct));
      const pctDisplay = `${(ratio * 100).toFixed(1)}%`;
      const cycleName = snap.cycleName || `Cycle ${snap.cycle || 1}`;
      const fmt = (n) => {
        if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
        if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
        if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
        return String(Math.floor(n));
      };
      plugin.updateWidget({
        stampsFormatted: fmt(stamps),
        stampsShort: fmt(stamps),
        progressFormatted: pctDisplay,
        progressShort: `${Math.round(ratio * 100)}%`,
        progressRatio: ratio,
        cycleName
      }).catch(() => {});
    } catch (_) {}
  };
  setTimeout(push, 1500);
  setInterval(push, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') push();
  });
}
