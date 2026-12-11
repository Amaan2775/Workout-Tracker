import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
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
    <Box sx={{ position: 'relative', width: '100%', height, py: 1, '& canvas': { maxHeight: '100%' } }} style={style}>
      <canvas ref={ref} />
    </Box>
  );
}
