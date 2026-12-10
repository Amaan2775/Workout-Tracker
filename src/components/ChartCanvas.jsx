import { useEffect, useRef } from 'react';
import { Chart, applyChartDefaults, getChartColors } from '../lib/chartTheme.js';
import { useUI } from '../context/UIContext.jsx';

// build(colors) returns a Chart.js config (or null for "nothing to draw").
// The chart is rebuilt when `deps` change or the theme finishes switching.
export default function ChartCanvas({ build, deps = [], height, style }) {
  const ref = useRef(null);
  const { chartTheme } = useUI();

  useEffect(() => {
    const colors = getChartColors();
    const config = build(colors);
    if (!config || !ref.current) return;
    applyChartDefaults(colors);
    const chart = new Chart(ref.current, config);
    return () => chart.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartTheme, ...deps]);

  return (
    <div className="chart-container" style={{ height, ...style }}>
      <canvas ref={ref} />
    </div>
  );
}
