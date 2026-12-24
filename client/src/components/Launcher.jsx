import { useState } from 'react';

export default function Launcher({ apps, onOpen, onClose }) {
  const [search, setSearch] = useState('');
  const found = apps.filter((a) => a.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="launcher" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)}
        placeholder="Type to search" aria-label="Search apps" />
      <div>
        {found.map((a) => (
          <button key={a.id} onClick={() => onOpen(a.id)}>
            <b>{a.icon}</b>{a.label}
          </button>
        ))}
      </div>
      {found.length === 0 && <p>No apps match. Try another word.</p>}
      <button onClick={onClose}>Back to desktop</button>
    </div>
  );
}
