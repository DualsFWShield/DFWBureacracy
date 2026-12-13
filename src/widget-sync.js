// Standalone Android Widget & Nothing Glyph Toy sync for DFWBureacracy (Zero DFWS-Core)
export function startBureacracyWidgetSync(stateManager) {
  const fmt = (n) => {
    if (n >= 1e12) return `${(n / 1e12).toFixed(1)}T`;
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return String(Math.floor(n));
  };

  const push = () => {
    try {
      const plugin = window.Capacitor?.Plugins?.DFWWidget;
      if (!plugin?.updateWidget) return;
      const st = stateManager?.state || {};
      const stamps = Number(st.statsTracker?.totalStamps || st.lifetimeEntries || st.runEntries || 0);
      const goal = typeof stateManager?.getCyclePopulationGoal === 'function'
        ? Number(stateManager.getCyclePopulationGoal())
        : 8e9;
      const ratio = Math.max(0, Math.min(1, Number(st.runEntries || 0) / Math.max(1, goal)));
      const pctDisplay = `${(ratio * 100).toFixed(1)}%`;
      const cycleIdx = Number(st.ascensionLevel || 0) + 1;
      const scaleMeta = typeof stateManager?.getCycleScaleMeta === 'function' ? stateManager.getCycleScaleMeta() : null;
      const cycleName = scaleMeta?.title || `Cycle ${cycleIdx}`;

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

  setTimeout(push, 350);
  setInterval(push, 5000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') push();
  });
}
