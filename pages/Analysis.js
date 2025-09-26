import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import villagesData from '../data/villages.json';
import statesData from '../data/states.json';
import StateCharts from '../components/StateCharts';

const headers = [
  { key: 'state', label: 'State' },
  { key: 'district', label: 'District' },
  { key: 'name', label: 'Village' },
  { key: 'total', label: 'Total Claims', numeric: true },
  { key: 'approved', label: 'Approved', numeric: true },
  { key: 'pending', label: 'Pending', numeric: true },
  { key: 'rate', label: 'Approval %', numeric: true },
  { key: 'agri', label: 'Agri (km²)', numeric: true },
  { key: 'forest', label: 'Forest (km²)', numeric: true },
  { key: 'water', label: 'Water (km²)', numeric: true },
  { key: 'actions', label: 'Actions' },
];

const pageSizes = [10, 25, 50];

const Analysis = () => {
  const rows = useMemo(() => {
    return villagesData.villages.map(v => ({
      id: v.id,
      stateCode: v.stateCode,
      state: v.state,
      district: v.district,
      name: v.name,
      total: v.claims.total,
      approved: v.claims.approved,
      pending: v.claims.pending,
      rate: Math.round((v.claims.approved / Math.max(1, v.claims.total)) * 100),
      agri: v.assets.agricultureAreaSqKm,
      forest: v.assets.forestCoverSqKm,
      water: v.assets.waterBodiesSqKm,
    }));
  }, []);

  const [sort, setSort] = useState({ key: 'state', dir: 'asc' });
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter(r =>
      r.state.toLowerCase().includes(query) ||
      r.district.toLowerCase().includes(query) ||
      r.name.toLowerCase().includes(query)
    );
  }, [rows, q]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const { key, dir } = sort;
    arr.sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === 'number' && typeof bv === 'number') {
        return dir === 'asc' ? av - bv : bv - av;
      }
      return dir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const start = (page - 1) * pageSize;
  const paged = sorted.slice(start, start + pageSize);

  const onHeaderClick = (key) => {
    setPage(1);
    setSort((prev) => prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' });
  };

  const downloadCSV = () => {
    const head = headers.map(h => '"' + h.label + '"').join(',');
    const lines = sorted.map(r => headers.map(h => '"' + (r[h.key] ?? '') + '"').join(','));
    const csv = [head, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fra-analysis.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="text-white font-semibold mb-2">Comparative Charts</div>
        <StateCharts states={statesData.states} />
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Analysis</h1>
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search state, district, village"
            className="bg-dark-900 border border-dark-700 rounded px-3 py-2 text-sm text-white placeholder-dark-400"
          />
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="bg-dark-900 border border-dark-700 rounded px-2 py-2 text-sm">
            {pageSizes.map(s => <option key={s} value={s}>{s}/page</option>)}
          </select>
          <button onClick={downloadCSV} className="px-3 py-2 text-sm rounded bg-dark-800 border border-dark-700 hover:bg-dark-700">Export CSV</button>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-dark-900/95 backdrop-blur text-dark-300 border-b border-dark-800">
              {headers.map(h => (
                <th key={h.key} className={`text-left px-3 py-2 ${h.key !== 'actions' ? 'cursor-pointer select-none' : ''} ${h.numeric ? 'text-right' : ''}`} onClick={() => h.key !== 'actions' && onHeaderClick(h.key)}>
                  <span className="hover:text-white">{h.label}</span>
                  {sort.key === h.key && (
                    <span className="ml-1 text-[10px] text-dark-500">{sort.dir === 'asc' ? '▲' : '▼'}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((r, i) => (
              <tr key={`${r.state}-${r.district}-${r.name}-${i}`} className="border-b border-dark-800 hover:bg-dark-900">
                {headers.map(h => (
                  <td key={h.key} className={`px-3 py-2 ${h.numeric ? 'text-right' : ''}`}>
                    {h.key === 'actions' ? (
                      <div className="flex items-center gap-2">
                        <Link to={`/state/${r.stateCode}?tab=atlas&id=${encodeURIComponent(r.id)}`} className="px-2 py-1 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-xs">View</Link>
                      </div>
                    ) : (
                      r[h.key]
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="px-3 py-6 text-center text-dark-400">No records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-dark-400">
        <div>Showing {start + 1}–{Math.min(start + pageSize, sorted.length)} of {sorted.length}</div>
        <div className="flex items-center gap-1">
          <button disabled={page === 1} onClick={() => setPage(1)} className="px-2 py-1 rounded bg-dark-900 border border-dark-700 disabled:opacity-50">First</button>
          <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-2 py-1 rounded bg-dark-900 border border-dark-700 disabled:opacity-50">Prev</button>
          <span className="px-2">Page {page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-2 py-1 rounded bg-dark-900 border border-dark-700 disabled:opacity-50">Next</button>
          <button disabled={page === totalPages} onClick={() => setPage(totalPages)} className="px-2 py-1 rounded bg-dark-900 border border-dark-700 disabled:opacity-50">Last</button>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
