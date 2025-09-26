import React, { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import statesData from '../data/states.json';
import statesBoundaries from '../data/statesBoundaries.json';
import villagesData from '../data/villages.json';
// Leaflet imports removed - using SentinelMap instead
import FRAAtlas from './FRAAtlas';
import UploadDropzone from '../components/UploadDropzone';
import documentsData from '../data/documents.json';
import dssData from '../data/dss.json';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'atlas', label: 'FRA Atlas' },
  { key: 'assets', label: 'Asset Mapping' },
  { key: 'docs', label: 'Document Processing' },
  { key: 'dss', label: 'Decision Support (DSS)' },
];

const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={
      'px-3 py-2 text-sm rounded-md border ' +
      (active
        ? 'border-dark-600 bg-dark-800 text-white'
        : 'border-dark-800 bg-dark-900 text-dark-300 hover:text-white hover:bg-dark-800')
    }
  >
    {children}
  </button>
);

const StateDashboard = () => {
  const { code } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const tab = searchParams.get('tab') || 'overview';

  const stateMeta = useMemo(() => statesBoundaries.states.find(s => s.code === code), [code]);
  const stateStats = useMemo(() => statesData.states.find(s => s.code === code), [code]);

  const villages = useMemo(
    () => villagesData.villages.filter(v => v.stateCode === code),
    [code]
  );

  if (!stateMeta || !stateStats) {
    return (
      <div className="space-y-4">
        <div className="text-xl">State not found.</div>
        <button className="px-3 py-2 rounded bg-dark-800 border border-dark-700" onClick={() => navigate('/')}>Back to Overview</button>
      </div>
    );
  }

  const setTab = (t) => setSearchParams({ tab: t });

  const approvalRate = Math.round((stateStats.stats.approvedPattas / Math.max(1, stateStats.stats.totalClaims)) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">{stateMeta.name} • Dashboard</h1>
        <div className="flex gap-2">
          {TABS.map(t => (
            <TabButton key={t.key} active={tab === t.key} onClick={() => setTab(t.key)}>
              {t.label}
            </TabButton>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Map focused on state */}
          <div className="xl:col-span-2 panel overflow-hidden" style={{ height: '60vh' }}>
            <div className="h-full bg-gray-100 rounded flex items-center justify-center text-gray-600">
              State Map View (Sentinel Hub integration coming soon)
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-3">
            <div className="card p-4">
              <div className="text-sm text-dark-300">Total Claims</div>
              <div className="text-2xl font-semibold text-primary-400">{stateStats.stats.totalClaims.toLocaleString()}</div>
            </div>
            <div className="card p-4">
              <div className="text-sm text-dark-300">Approved Pattas</div>
              <div className="text-2xl font-semibold text-success-400">{stateStats.stats.approvedPattas.toLocaleString()}</div>
            </div>
            <div className="card p-4">
              <div className="text-sm text-dark-300">Pending</div>
              <div className="text-2xl font-semibold text-warning-400">{stateStats.stats.pending.toLocaleString()}</div>
            </div>
            <div className="card p-4">
              <div className="text-sm text-dark-300">Approval Rate</div>
              <div className="text-2xl font-semibold text-success-400">{approvalRate}%</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'dss' && (
        <div className="panel p-3 mt-4">
          <div className="text-white font-semibold mb-2">Priority Hotspots (mock heat)</div>
          <div style={{ height: '50vh' }} className="rounded overflow-hidden bg-gray-100 flex items-center justify-center text-gray-600">
            DSS Priority Hotspots (Sentinel Hub integration coming soon)
          </div>
          <div className="text-xs text-dark-400 mt-2">Red intensities indicate higher pending claims (mock visualization).</div>
        </div>
      )}

      {tab === 'atlas' && (
        <div className="panel overflow-hidden" style={{ minHeight: '65vh' }}>
          <FRAAtlas forceStateCode={code} />
        </div>
      )}

      {tab === 'assets' && (
        <div className="bg-dark-800 rounded-lg border border-dark-700 p-6 text-dark-300">
          Asset Mapping module for {stateMeta.name} (coming soon). See global Asset Mapping for a preview.
        </div>
      )}

      {tab === 'docs' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Left: Upload + Queue */}
          <div className="xl:col-span-1 space-y-3">
            <div className="card p-4">
              <div className="text-white font-semibold mb-2">Upload Documents</div>
              <UploadDropzone onFiles={(files) => console.log('Queued files:', files)} />
              <div className="text-xs text-dark-400 mt-2">Coming soon: OCR pipeline + progress tracking</div>
            </div>
            <div className="card p-4">
              <div className="text-white font-semibold mb-2">Queue & Recent</div>
              <ul className="divide-y divide-dark-700 text-sm">
                {documentsData.documents.filter(d => d.stateCode === code).map(d => {
                  const status = (d.status || 'uploaded').toLowerCase();
                  const badge = status === 'verified'
                    ? 'bg-success-500/15 text-success-300 border-success-500/30'
                    : status === 'processing'
                    ? 'bg-warning-500/15 text-warning-300 border-warning-500/30'
                    : 'bg-primary-500/15 text-primary-300 border-primary-500/30';
                  const step = status === 'verified' ? 3 : status === 'processing' ? 2 : 1;
                  return (
                    <li key={d.id} className="py-2">
                      <div className="flex items-center justify-between">
                        <div className="text-white truncate pr-2">{d.fileName}</div>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${badge}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                      </div>
                      <div className="text-[11px] text-dark-400">{new Date(d.uploadedAt).toLocaleString()}</div>
                      {/* Pipeline cue */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <span className={`inline-block h-1.5 w-8 rounded ${step >= 1 ? 'bg-primary-500' : 'bg-dark-800'}`} title="Uploaded" />
                          <span className={`inline-block h-1.5 w-8 rounded ${step >= 2 ? 'bg-warning-500' : 'bg-dark-800'}`} title="Processing" />
                          <span className={`inline-block h-1.5 w-8 rounded ${step >= 3 ? 'bg-success-500' : 'bg-dark-800'}`} title="Verified" />
                        </div>
                        <span className="text-[10px] text-dark-500">Uploaded • Processing • Verified</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right: OCR Preview & Correction */}
          <div className="xl:col-span-2 card p-4">
            <div className="text-white font-semibold mb-2">OCR Preview & NER</div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="panel p-3 text-sm leading-6 min-h-[220px]">
                {(() => {
                  const first = documentsData.documents.find(d => d.stateCode === code && d.ocrText);
                  if (!first) return <div className="text-dark-400">No processed documents yet.</div>;
                  const text = first.ocrText;
                  const highlights = first.entities || [];
                  let display = text;
                  highlights.forEach(ent => {
                    const re = new RegExp(ent.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
                    display = display.replace(re, `[[${ent.type}]]${ent.text}[[/]]`);
                  });
                  const parts = display.split(/(\[\[(?:PERSON|PLACE|TYPE)\]\].*?\[\[\/\]\])/g);
                  return (
                    <div>
                      {parts.map((p, i) => {
                        const m = p.match(/^\[\[(PERSON|PLACE|TYPE)\]\](.*)\[\[\/\]\]$/);
                        if (!m) return <span key={i}>{p}</span>;
                        const type = m[1]; const content = m[2];
                        const color = type === 'PERSON' ? 'bg-primary-500/20 text-primary-300 border-primary-500/30'
                          : type === 'PLACE' ? 'bg-success-500/20 text-success-300 border-success-500/30'
                          : 'bg-warning-500/20 text-warning-300 border-warning-500/30';
                        return <span key={i} className={`px-1 rounded border ${color}`}>{content}</span>;
                      })}
                    </div>
                  );
                })()}
              </div>
              <div className="panel p-3">
                <label className="block text-xs text-dark-400 mb-1">Manual Correction</label>
                <textarea className="w-full bg-dark-800 text-white border border-dark-700 rounded p-2 h-40" placeholder="Corrected text..." />
                <div className="mt-3">
                  <label className="block text-xs text-dark-400 mb-1">Link to Feature (Village)</label>
                  <select className="w-full bg-dark-800 text-white border border-dark-700 rounded p-2">
                    {villages.map(v => <option key={v.id} value={v.id}>{v.name}, {v.district}</option>)}
                  </select>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="px-3 py-1.5 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-sm">Save</button>
                  <button className="px-3 py-1.5 rounded bg-dark-800 border border-dark-700 hover:bg-dark-700 text-sm">Mark Reviewed</button>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs text-dark-400">Note: OCR/NER is mocked in this MVP. Integration with real services will come next.</div>
          </div>
        </div>
      )}

      {tab === 'dss' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Schemes table */}
          <div className="xl:col-span-2 card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-white font-semibold">DSS • Scheme Eligibility & Priority</div>
              <div className="text-xs text-dark-400">Mock scoring for demo</div>
            </div>
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-dark-400 border-b border-dark-700">
                    <th className="py-2 pr-4">Scheme</th>
                    <th className="py-2 pr-4">Eligible Units</th>
                    <th className="py-2 pr-4">Priority Score</th>
                  </tr>
                </thead>
                <tbody>
                  {(dssData.states[code]?.schemes || []).map(s => (
                    <tr key={s.name} className="border-b border-dark-800">
                      <td className="py-2 pr-4 text-white">{s.name}</td>
                      <td className="py-2 pr-4 text-primary-300">{s.eligible}</td>
                      <td className="py-2 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-dark-900 rounded">
                            <div className="h-2 bg-success-500 rounded" style={{ width: `${Math.round(s.priority * 100)}%` }} />
                          </div>
                          <span className="text-success-300 text-xs">{Math.round(s.priority * 100)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3">
              <button
                onClick={() => {
                  const schemes = dssData.states[code]?.schemes || [];
                  const head = '"Scheme","Eligible Units","Priority"\n';
                  const lines = schemes.map(s => `"${s.name}","${s.eligible}","${Math.round(s.priority*100)}%"`).join('\n');
                  const csv = head + lines;
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = `dss_${code}_report.csv`; a.click(); URL.revokeObjectURL(url);
                }}
                className="px-3 py-2 text-sm rounded bg-dark-800 border border-dark-700 hover:bg-dark-700"
              >
                Generate Report (CSV)
              </button>
            </div>
          </div>

          {/* Eligibility checker */}
          <div className="card p-4">
            <div className="text-white font-semibold mb-2">Eligibility Checker</div>
            {(() => {
              const schemes = dssData.states[code]?.schemes || [];
              if (schemes.length === 0) return <div className="text-sm text-dark-400">No schemes configured.</div>;
              const top = [...schemes].sort((a,b)=>b.priority-a.priority)[0];
              return (
                <div className="space-y-3 text-sm">
                  <div className="text-dark-300">Recommended focus for {stateStats.name}:</div>
                  <div className="bg-dark-900 border border-dark-700 rounded p-3">
                    <div className="text-white font-medium">{top.name}</div>
                    <div className="text-xs text-dark-400">Priority: {Math.round(top.priority*100)}% • Eligible Units: {top.eligible}</div>
                  </div>
                  <div>
                    <label className="block text-xs text-dark-400 mb-1">Select Scheme</label>
                    <select className="w-full bg-dark-900 text-white border border-dark-700 rounded p-2">
                      {schemes.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="text-xs text-dark-400">Note: Real DSS would apply layered criteria and map overlays to compute priority.</div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default StateDashboard;
