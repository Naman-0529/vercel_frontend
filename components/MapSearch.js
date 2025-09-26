import React, { useMemo, useState } from 'react';

const MapSearch = ({ villages = [], onSelect }) => {
  const [q, setQ] = useState('');

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return villages
      .filter(v =>
        v.name.toLowerCase().includes(query) ||
        v.district.toLowerCase().includes(query) ||
        v.state.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [q, villages]);

  return (
    <div className="absolute top-3 left-3 right-3 md:right-auto md:w-80">
      <div className="bg-white/95 backdrop-blur border border-gray-200 rounded-md shadow p-2">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search village, district, or state"
          className="w-full bg-transparent outline-none text-gray-900 placeholder-gray-400 text-sm"
        />
        {results.length > 0 && (
          <ul className="mt-2 max-h-56 overflow-auto divide-y divide-gray-100">
            {results.map(v => (
              <li
                key={v.id}
                className="py-1.5 cursor-pointer hover:bg-gray-50 px-1 rounded"
                onClick={() => { onSelect(v); setQ(`${v.name}, ${v.district}`); }}
              >
                <div className="text-sm text-gray-900">{v.name} <span className="text-gray-400">• {v.district}</span></div>
                <div className="text-[11px] text-gray-500">{v.state}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default MapSearch;
