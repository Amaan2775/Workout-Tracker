import { useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { clearAllData, exportData, importData, updateSettings } from '../lib/storage.js';
import Icon from '../components/Icon.jsx';
import NumField from '../components/NumField.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import { THEME_COLORS } from '../context/UIContext.jsx';

function Row({ label, desc, children, last }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', py: 1.5, borderBottom: last ? 0 : 1, borderColor: 'divider' }}>
      <Box sx={{ minWidth: 0, flex: '1 1 200px' }}>
        <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
        <Typography variant="body2" color="text.secondary">{desc}</Typography>
      </Box>
      {children}
    </Box>
  );
}

export default function Settings({ embedded }) {
  const { settings } = useData();
  const { theme, setTheme, showToast, showConfirm } = useUI();
  const fileRef = useRef(null);

  const update = (changes) => { updateSettings(changes); showToast('Settings updated', 'success'); };

  const onFile = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      showConfirm('Import data', 'This will merge imported data with your current data. Proceed?', () => {
        if (importData(ev.target.result, 'merge')) showToast('Data imported', 'success');
        else showToast('Invalid backup file', 'error');
      });
    };
    reader.readAsText(file);
  };

  const pdf = async () => {
    try {
      const { exportPDF } = await import('../lib/pdfExport.js');
      await exportPDF();
    } catch (err) {
      console.error(err);
      showToast('Could not create the PDF', 'error');
    }
  };

  const Section = ({ title, children }) => (
    <Box sx={{ mb: 3 }}>
      <Typography variant="overline" color="text.secondary" sx={{ ml: 1 }}>{title}</Typography>
      <Panel sx={{ py: 0.5 }}>{children}</Panel>
    </Box>
  );

  return (
    <Box id="page-settings">
      {!embedded && <PageHeader title="Settings" />}

      <Section title="Appearance">
        <Row label="Theme" desc="Bordeaux (dark) or Oat (light)" last>
          <ToggleButtonGroup exclusive value={theme} size="small" aria-label="Theme" onChange={(e, v) => v && setTheme(v, e)}>
            {[['bordeaux', 'Bordeaux'], ['oat', 'Oat']].map(([v, label]) => (
              <ToggleButton key={v} value={v} sx={{ gap: 1, minHeight: 40 }}>
                <Box component="span" sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: THEME_COLORS[v], border: 1, borderColor: 'divider' }} />
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{label}</Box>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Row>
      </Section>

      <Section title="Units">
        <Row label="Weight unit" desc="Choose kg or lbs for weight tracking" last>
          <TextField select value={settings.units || 'metric'} onChange={e => update({ units: e.target.value })} slotProps={{ htmlInput: { 'aria-label': 'Weight unit' } }}>
            <MenuItem value="metric">kg / cm</MenuItem><MenuItem value="imperial">lbs / inches</MenuItem>
          </TextField>
        </Row>
      </Section>

      <Section title="Rest timer">
        <Row label="Enable rest timer" desc="Automatically start rest timer between sets">
          <Switch checked={settings.enableRestTimer !== false} onChange={e => update({ enableRestTimer: e.target.checked })} slotProps={{ input: { 'aria-label': 'Enable rest timer' } }} />
        </Row>
        <Row label="Default rest duration" desc="Default rest time between sets (seconds)" last>
          <NumField aria-label="Default rest" min={10} max={300} step={5} sx={{ width: 100 }} key={settings.defaultRest}
            defaultValue={settings.defaultRest || 60}
            onBlur={e => { const v = parseInt(e.target.value, 10) || 60; if (v !== settings.defaultRest) update({ defaultRest: v }); }} />
        </Row>
      </Section>

      <Section title="Data management">
        <Row label="Export data" desc="Download all your workout data as JSON">
          <Button variant="outlined" color="inherit" startIcon={<Icon name="download" />} onClick={() => { exportData(); showToast('Data exported', 'success'); }}>Export JSON</Button>
        </Row>
        <Row label="Import data" desc="Import a previously exported JSON backup">
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={onFile} />
          <Button variant="outlined" color="inherit" startIcon={<Icon name="upload" />} onClick={() => fileRef.current.click()}>Import JSON</Button>
        </Row>
        <Row label="Export PDF report" desc="Generate a progress report as PDF">
          <Button variant="outlined" color="inherit" startIcon={<Icon name="file-text" />} onClick={pdf}>Export PDF</Button>
        </Row>
        <Row label="Clear all data" desc="Permanently delete all data. This cannot be undone." last>
          <Button variant="outlined" color="error" startIcon={<Icon name="trash-2" />} onClick={() =>
            showConfirm('Clear all data', 'This action is irreversible. All your routines, history, and progress will be lost.',
              () => { clearAllData(); window.location.reload(); }, 'Delete everything', true)}>Clear all</Button>
        </Row>
      </Section>

      <Section title="About">
        <Row label="Workout Tracker" desc="Version 2.0.0 · Data stays on this device" last />
      </Section>
    </Box>
  );
}
