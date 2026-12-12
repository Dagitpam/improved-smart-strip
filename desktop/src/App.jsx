import { useMemo, useState } from 'react';

const ZONES = ['Departures', 'Arrivals', 'Clear', 'Startup', 'Transfer', 'Taxi', 'Active', 'Runway'];

const initialStrips = [
  { id: 1, acid: 'NGL421', type: 'B738', adep: 'DNMM', ades: 'DNAA', level: 'FL350', wtc: 'M', ssr: '4321', stage: 'Departures', tone: 'blue', time: '09:35' },
  { id: 2, acid: 'KLM783', type: 'B789', adep: 'DNMM', ades: 'EHAM', level: 'FL390', wtc: 'H', ssr: '2156', stage: 'Departures', tone: 'blue', time: '09:42' },
  { id: 3, acid: 'AWA206', type: 'A320', adep: 'DNAA', ades: 'DNMM', level: 'FL330', wtc: 'M', ssr: '6072', stage: 'Arrivals', tone: 'yellow', time: '09:28' },
  { id: 4, acid: 'GTI512', type: 'B738', adep: 'DNMM', ades: 'DGAA', level: 'FL370', wtc: 'M', ssr: '3410', stage: 'Clear', tone: 'pink', time: '09:50' },
  { id: 5, acid: 'BWA118', type: 'E190', adep: 'DNMM', ades: 'DNPO', level: 'FL310', wtc: 'M', ssr: '5520', stage: 'Active', tone: 'yellow', time: '09:18' },
];

const EMPTY_FORM = {
  acid: '', type: '', adep: '', ades: '', altn: '', index: '', wtc: 'M',
  level: '', etp: '', reg: '', fr: '', speed: '', ssr: '', eet: '',
};

function StripCard({ strip, selected, vertical = false, onSelect, onDragStart, onDragEnd }) {
  return (
    <button
      type="button"
      draggable
      className={`strip strip--${strip.tone} ${vertical ? 'strip--vertical' : ''} ${selected ? 'strip--selected' : ''}`}
      onClick={() => onSelect(strip.id)}
      onDragStart={(event) => onDragStart(event, strip.id)}
      onDragEnd={onDragEnd}
      aria-pressed={selected}
      title="Select or drag this flight strip to another working area"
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
        <div className="modal-heading"><div><p className="eyebrow">FLIGHT DATA</p><h2 id="new-strip-title">Create New Strip</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close">×</button></div>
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

function DropZone({ title, zone, strips, selectedId, vertical = false, onSelect, onDropStrip, onDragStart, onDragEnd, className = '' }) {
  return (
    <section
      className={`work-zone ${className}`}
      aria-label={title}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); onDropStrip(zone); }}
    >
      <header className="zone-heading"><span>{title}</span><b>{strips.length}</b></header>
      <div className={`zone-strips ${vertical ? 'zone-strips--vertical' : ''}`}>
        {strips.map((strip) => (
          <StripCard key={strip.id} strip={strip} selected={selectedId === strip.id} vertical={vertical}
            onSelect={onSelect} onDragStart={onDragStart} onDragEnd={onDragEnd} />
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [strips, setStrips] = useState(initialStrips);
  const [selectedId, setSelectedId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [notice, setNotice] = useState('Prototype data only — not connected to live flight systems.');
  const [history, setHistory] = useState([]);

  const selected = strips.find((strip) => strip.id === selectedId);
  const grouped = useMemo(() => Object.fromEntries(ZONES.map((zone) => [zone, strips.filter((strip) => strip.stage === zone)])), [strips]);

  function remember() {
    setHistory((items) => [...items, strips]);
  }

  function moveStripToZone(id, zone) {
    const strip = strips.find((item) => item.id === id);
    if (!strip || !ZONES.includes(zone) || strip.stage === zone) return;
    remember();
    setStrips((items) => items.map((item) => item.id === id ? { ...item, stage: zone } : item));
    setSelectedId(id);
    setNotice(`${strip.acid} moved to ${zone}. This changes its board position only; it does not issue an ATC instruction.`);
  }

  function handleDrop(zone) {
    if (draggedId !== null) moveStripToZone(draggedId, zone);
    setDraggedId(null);
  }

  function handleDragStart(event, id) {
    setDraggedId(id);
    setSelectedId(id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(id));
  }

  function createStrip(data) {
    const strip = { ...data, id: Math.max(0, ...strips.map((item) => item.id)) + 1, stage: 'Departures', tone: 'blue', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    remember();
    setStrips((items) => [...items, strip]);
    setSelectedId(strip.id);
    setShowCreate(false);
    setNotice(`Strip ${strip.acid} created in Departures.`);
  }

  function undo() {
    if (!history.length) { setNotice('There is no action to undo.'); return; }
    setStrips(history[history.length - 1]);
    setHistory((items) => items.slice(0, -1));
    setNotice('Last strip-board change undone.');
  }

  function archive() {
    if (!selected) { setNotice('Select a strip first.'); return; }
    remember();
    setStrips((items) => items.filter((item) => item.id !== selectedId));
    setSelectedId(null);
    setNotice('Selected strip removed from the working board in this prototype.');
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">SS</div><div><strong>SMART STRIP</strong><span>TOWER CONTROL SYSTEM</span></div></div>
        <div className="system-status"><span className="status-dot" /> LOCAL PROTOTYPE <span className="status-divider" /> <time>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time></div>
        <button type="button" className="icon-button settings-button" aria-label="Settings" onClick={() => setNotice('Settings are not configured in this prototype.')}>⚙</button>
      </header>

      <section className="board-heading"><div><p className="eyebrow">TOWER WORKING AREA</p><h1>Smart Strip Board</h1><p className="subheading">Select a strip, then drag it into the required working area.</p></div><div className="board-count"><strong>{strips.length}</strong><span>STRIPS ON BOARD</span></div></section>

      <section className="board" aria-label="Tower working area">
        <DropZone title="DEPARTURES" zone="Departures" strips={grouped.Departures} selectedId={selectedId} vertical onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} className="edge-zone departures-zone" />
        <div className="centre-workspace">
          <div className="workspace-top">
            <DropZone title="CLEAR" zone="Clear" strips={grouped.Clear} selectedId={selectedId} onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} className="clear-zone" />
            <div className="open-workspace" aria-hidden="true" />
          </div>
          <div className="workspace-middle">
            <DropZone title="STARTUP" zone="Startup" strips={grouped.Startup} selectedId={selectedId} onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} />
            <DropZone title="ACTIVE" zone="Active" strips={grouped.Active} selectedId={selectedId} onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} />
          </div>
          <div className="workspace-bottom">
            <DropZone title="TAXI" zone="Taxi" strips={grouped.Taxi} selectedId={selectedId} onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} />
            <DropZone title="RUNWAY" zone="Runway" strips={grouped.Runway} selectedId={selectedId} onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} />
          </div>
        </div>
        <div className="right-edge">
          <DropZone title="ARRIVALS" zone="Arrivals" strips={grouped.Arrivals} selectedId={selectedId} vertical onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} className="edge-zone arrivals-zone" />
        </div>
        <DropZone title="TRANSFER" zone="Transfer" strips={grouped.Transfer} selectedId={selectedId} vertical onSelect={setSelectedId} onDropStrip={handleDrop} onDragStart={handleDragStart} onDragEnd={() => setDraggedId(null)} className="transfer-zone" />
      </section>

      <footer className="controlbar">
        <div className="selection-label">{selected ? <><span className="selection-dot" /> SELECTED: <strong>{selected.acid}</strong></> : 'NO STRIP SELECTED'}</div>
        <div className="controls">
          <button type="button" className="button button--quiet" onClick={undo}>UNDO</button>
          <button type="button" className="button button--quiet" onClick={() => setNotice('Open ARC workflow requires its operational rules to be confirmed.')}>OPEN ARC</button>
          <button type="button" className="button button--quiet" onClick={archive}>ARCHIVE</button>
          <button type="button" className="button button--quiet" onClick={() => setNotice('Separate function needs its exact tower procedure before implementation.')}>SEPARATE</button>
          <button type="button" className="button button--quiet" onClick={() => setNotice('Vehicle strip workflow is not implemented yet.')}>VEHICLE</button>
          <button type="button" className="button button--primary" onClick={() => setShowCreate(true)}>＋ CREATE</button>
          <button type="button" className="button button--quiet" onClick={() => setNotice(selected ? `Selected strip: ${selected.acid}. Full edit form is next.` : 'Select a strip to edit.')}>EDIT</button>
        </div>
        <div className="joystick-panel" aria-label="Joystick controls preview"><span>◉</span><span>↗</span><span>⌖</span><span>↙</span></div>
      </footer>
      <div className="notice" role="status">{notice}</div>
      {showCreate && <NewStripModal onClose={() => setShowCreate(false)} onCreate={createStrip} />}
    </main>
  );
}
