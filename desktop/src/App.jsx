import { useMemo, useState } from 'react';

const STAGES = ['Departures', 'Arrivals', 'Clear', 'Startup', 'Transfer', 'Taxi', 'Active', 'Runway'];

const initialStrips = [
  { id: 1, acid: 'NGL421', type: 'B738', adep: 'DNMM', ades: 'DNAA', level: 'FL350', wtc: 'M', ssr: '4321', stage: 'Departures', tone: 'blue', time: '09:35' },
  { id: 2, acid: 'KLM783', type: 'B789', adep: 'DNMM', ades: 'EHAM', level: 'FL390', wtc: 'H', ssr: '2156', stage: 'Departures', tone: 'yellow', time: '09:42' },
  { id: 3, acid: 'AWA206', type: 'A320', adep: 'DNAA', ades: 'DNMM', level: 'FL330', wtc: 'M', ssr: '6072', stage: 'Arrivals', tone: 'blue', time: '09:28' },
  { id: 4, acid: 'GTI512', type: 'B738', adep: 'DNMM', ades: 'DGAA', level: 'FL370', wtc: 'M', ssr: '3410', stage: 'Clear', tone: 'pink', time: '09:50' },
  { id: 5, acid: 'BWA118', type: 'E190', adep: 'DNMM', ades: 'DNPO', level: 'FL310', wtc: 'M', ssr: '5520', stage: 'Active', tone: 'yellow', time: '09:18' },
];

const EMPTY_FORM = {
  acid: '', type: '', adep: '', ades: '', altn: '', index: '', wtc: 'M',
  level: '', etp: '', reg: '', fr: '', speed: '', ssr: '', eet: '',
};

function StripCard({ strip, selected, onSelect, onAdvance }) {
  return (
    <button
      className={`strip strip--${strip.tone} ${selected ? 'strip--selected' : ''}`}
      onClick={() => onSelect(strip.id)}
      onDoubleClick={() => onAdvance(strip.id)}
      title="Select strip; double-click to move it to the next stage"
    >
      <div className="strip-top"><strong>{strip.acid}</strong><span>{strip.time}</span></div>
      <div className="strip-route"><span>{strip.adep}</span><span className="route-line" /><span>{strip.ades}</span></div>
      <div className="strip-meta"><span>{strip.type}</span><span>{strip.level}</span><span>SSR {strip.ssr}</span></div>
    </button>
  );
}

function NewStripModal({ onClose, onCreate }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [attachment, setAttachment] = useState('');
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  function submit(event) {
    event.preventDefault();
    if (!form.acid.trim() || !form.type.trim() || !form.adep.trim() || !form.ades.trim()) return;
    onCreate({ ...form, acid: form.acid.toUpperCase(), adep: form.adep.toUpperCase(), ades: form.ades.toUpperCase(), attachment });
  }

  const fields = [
    ['acid', 'ACID', 'e.g. NGL421'], ['type', 'TYPE', 'e.g. B738'], ['adep', 'ADEP', 'Departure aerodrome'],
    ['ades', 'ADES', 'Destination aerodrome'], ['altn', 'ALTN', 'Alternate'], ['index', 'INDEX', 'Index'],
    ['wtc', 'WTC', 'Wake category'], ['level', 'LEVEL', 'e.g. FL350'], ['etp', 'ETP', 'ETP'],
    ['reg', 'REG', 'Registration'], ['fr', 'FR', 'Flight rules'], ['speed', 'SPEED', 'Cruising speed'],
    ['ssr', 'SSR', 'SSR code'], ['eet', 'EET', 'Estimated elapsed time'],
  ];

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="new-strip-title">
        <div className="modal-heading"><div><p className="eyebrow">FLIGHT DATA</p><h2 id="new-strip-title">Create New Strip</h2></div><button className="icon-button" onClick={onClose} aria-label="Close">×</button></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            {fields.map(([name, label, placeholder]) => (
              <label className="field" key={name}><span>{label}{['acid', 'type', 'adep', 'ades'].includes(name) && <b> *</b>}</span>
                {name === 'wtc' || name === 'fr' ? (
                  <select name={name} value={form[name]} onChange={update}>
                    {(name === 'wtc' ? ['L', 'M', 'H', 'J'] : ['I', 'V', 'Y', 'Z']).map((value) => <option key={value}>{value}</option>)}
                  </select>
                ) : <input name={name} value={form[name]} onChange={update} placeholder={placeholder} />}
              </label>
            ))}
          </div>
          <label className="field attachment-field"><span>TECH LOG / MOH ATTACHMENT</span><input type="file" onChange={(event) => setAttachment(event.target.files?.[0]?.name || '')} /><small>{attachment || 'No file selected'}</small></label>
          <div className="modal-actions"><button type="button" className="button button--quiet" onClick={onClose}>CANCEL</button><button className="button button--primary" type="submit">CREATE STRIP</button></div>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [strips, setStrips] = useState(initialStrips);
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [notice, setNotice] = useState('Prototype data only — not connected to live flight systems.');
  const [history, setHistory] = useState([]);

  const selected = strips.find((strip) => strip.id === selectedId);
  const grouped = useMemo(() => Object.fromEntries(STAGES.map((stage) => [stage, strips.filter((strip) => strip.stage === stage)])), [strips]);

  function changeSelected(transform, message) {
    if (!selected) { setNotice('Select a strip first.'); return; }
    setHistory((items) => [...items, strips]);
    setStrips((items) => items.map((strip) => strip.id === selectedId ? transform(strip) : strip));
    setNotice(message);
  }

  function createStrip(data) {
    const strip = { ...data, id: Math.max(0, ...strips.map((item) => item.id)) + 1, stage: 'Departures', tone: 'blue', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setStrips((items) => [...items, strip]);
    setSelectedId(strip.id);
    setShowCreate(false);
    setNotice(`Strip ${strip.acid} created in Departures.`);
  }

  function undo() {
    if (!history.length) { setNotice('There is no action to undo.'); return; }
    setStrips(history[history.length - 1]);
    setHistory((items) => items.slice(0, -1));
    setNotice('Last strip change undone.');
  }

  function moveNext() {
    changeSelected((strip) => ({ ...strip, stage: STAGES[Math.min(STAGES.indexOf(strip.stage) + 1, STAGES.length - 1)] }), 'Selected strip moved to the next board stage.');
  }

  function archive() {
    changeSelected((strip) => ({ ...strip, stage: 'Archived' }), 'Selected strip archived in this prototype.');
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">SS</div><div><strong>SMART STRIP</strong><span>TOWER CONTROL SYSTEM</span></div></div>
        <div className="system-status"><span className="status-dot" /> LOCAL PROTOTYPE <span className="status-divider" /> <time>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time></div>
        <button className="icon-button settings-button" aria-label="Settings" onClick={() => setNotice('Settings are not configured in this prototype.')}>⚙</button>
      </header>

      <section className="board-heading"><div><p className="eyebrow">OPERATIONAL OVERVIEW</p><h1>Flight Progress Board</h1><p className="subheading">Select a strip to inspect it. Double-click a strip to advance it one stage.</p></div><div className="board-count"><strong>{strips.length}</strong><span>STRIPS ON BOARD</span></div></section>

      <section className="board" aria-label="Flight progress board">
        {STAGES.map((stage, index) => (
          <section className="stage-column" key={stage}>
            <header className="stage-heading"><span className="stage-index">{String(index + 1).padStart(2, '0')}</span><h2>{stage}</h2><span className="stage-count">{grouped[stage].length}</span></header>
            <div className="stage-content">
              {grouped[stage].map((strip) => <StripCard key={strip.id} strip={strip} selected={selectedId === strip.id} onSelect={setSelectedId} onAdvance={(id) => { setSelectedId(id); setHistory((items) => [...items, strips]); setStrips((items) => items.map((item) => item.id === id ? { ...item, stage: STAGES[Math.min(STAGES.indexOf(item.stage) + 1, STAGES.length - 1)] } : item)); setNotice('Strip advanced to the next stage.'); }} />)}
              {grouped[stage].length === 0 && <div className="empty-stage">No strips</div>}
            </div>
          </section>
        ))}
      </section>

      <footer className="controlbar">
        <div className="selection-label">{selected ? <><span className="selection-dot" /> SELECTED: <strong>{selected.acid}</strong></> : 'NO STRIP SELECTED'}</div>
        <div className="controls">
          <button className="button button--quiet" onClick={undo}>UNDO</button>
          <button className="button button--quiet" onClick={() => setNotice('Open ARC workflow requires operational rules to be confirmed.')}>OPEN ARC</button>
          <button className="button button--quiet" onClick={archive}>ARCHIVE</button>
          <button className="button button--quiet" onClick={moveNext}>SEPARATE</button>
          <button className="button button--quiet" onClick={() => setNotice('Vehicle strip workflow is not implemented yet.')}>VEHICLE</button>
          <button className="button button--primary" onClick={() => setShowCreate(true)}>＋ CREATE</button>
          <button className="button button--quiet" onClick={() => setNotice(selected ? `Selected strip: ${selected.acid}. Full edit form is next.` : 'Select a strip to edit.')}>EDIT</button>
        </div>
      </footer>
      <div className="notice" role="status">{notice}</div>
      {showCreate && <NewStripModal onClose={() => setShowCreate(false)} onCreate={createStrip} />}
    </main>
  );
}
