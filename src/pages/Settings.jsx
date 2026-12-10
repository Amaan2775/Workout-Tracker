import { useRef } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { clearAllData, exportData, importData, updateSettings } from '../lib/storage.js';
import Icon from '../components/Icon.jsx';

function Row({ label, desc, children }) {
  return (
    <div className="settings-row">
      <div className="settings-row-left">
        <div className="settings-row-label">{label}</div>
        <div className="settings-row-desc">{desc}</div>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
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

  return (
    <section id="page-settings" className="page-view active">
      <div className="page-header"><h1 className="page-title">Settings</h1></div>

      <div className="settings-section">
        <h3 className="settings-section-title">Appearance</h3>
        <Row label="Theme" desc="Bordeaux (dark) or Oat (light)">
          <div className="theme-picker" role="radiogroup" aria-label="Theme">
            {[['bordeaux', 'Bordeaux'], ['oat', 'Oat']].map(([value, label]) => (
              <button key={value} role="radio" aria-checked={theme === value}
                className={`theme-option ${theme === value ? 'active' : ''}`} onClick={(e) => setTheme(value, e)}>
                <span className={`theme-swatch ${value}`} /><span>{label}</span>
              </button>
            ))}
          </div>
        </Row>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">Units</h3>
        <Row label="Weight unit" desc="Choose kg or lbs for weight tracking">
          <select className="form-select form-input-sm" style={{ width: 'auto' }} aria-label="Weight unit"
            value={settings.units || 'metric'} onChange={e => update({ units: e.target.value })}>
            <option value="metric">kg / cm</option>
            <option value="imperial">lbs / inches</option>
          </select>
        </Row>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">Rest timer</h3>
        <Row label="Enable rest timer" desc="Automatically start rest timer between sets">
          <label className="toggle">
            <input type="checkbox" aria-label="Enable rest timer" checked={settings.enableRestTimer !== false}
              onChange={e => update({ enableRestTimer: e.target.checked })} />
            <span className="toggle-slider" />
          </label>
        </Row>
        <Row label="Default rest duration" desc="Default rest time between sets (seconds)">
          <input type="number" className="form-input number-input form-input-sm" aria-label="Default rest" min="10" max="300" step="5"
            key={settings.defaultRest} defaultValue={settings.defaultRest || 60}
            onBlur={e => { const v = parseInt(e.target.value, 10) || 60; if (v !== settings.defaultRest) update({ defaultRest: v }); }} />
        </Row>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">Data management</h3>
        <Row label="Export data" desc="Download all your workout data as JSON">
          <button className="btn btn-secondary btn-sm" onClick={() => { exportData(); showToast('Data exported', 'success'); }}>
            <Icon name="download" /> Export JSON
          </button>
        </Row>
        <Row label="Import data" desc="Import a previously exported JSON backup">
          <div className="flex gap-sm">
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={onFile} />
            <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current.click()}>
              <Icon name="upload" /> Import JSON
            </button>
          </div>
        </Row>
        <Row label="Export PDF report" desc="Generate a progress report as PDF">
          <button className="btn btn-secondary btn-sm" onClick={pdf}><Icon name="file-text" /> Export PDF</button>
        </Row>
        <Row label="Clear all data" desc="Permanently delete all data. This cannot be undone.">
          <button className="btn btn-danger btn-sm" onClick={() =>
            showConfirm('Clear all data', 'This action is irreversible. All your routines, history, and progress will be lost.',
              () => { clearAllData(); window.location.reload(); }, 'Delete everything', true)}>
            <Icon name="trash-2" /> Clear all
          </button>
        </Row>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">About</h3>
        <Row label="Workout Tracker" desc="Version 2.0.0 · Data stays on this device" />
      </div>
    </section>
  );
}
