'use client';

import { useEffect, useState, useCallback } from 'react';

const COMPETENCIES = [
  { label: 'UX/UI', sub: 'Subject expertise' },
  { label: 'HTML/CSS', sub: 'Subject expertise' },
  { label: 'Javascript Basics', sub: 'Subject expertise' },
  { label: 'Agency 1', sub: 'Course delivery' },
  { label: 'Advanced Javascript', sub: 'Subject expertise' },
  { label: 'Backend Programming', sub: 'Subject expertise' },
  { label: 'CSS Frameworks', sub: 'Subject expertise' },
  { label: 'Javascript Frameworks', sub: 'Subject expertise' },
  { label: 'Agency 2', sub: 'Course delivery' },
  { label: 'Advanced Git Workflow', sub: 'Subject expertise' },
  { label: 'Noroff FED API', sub: 'Subject expertise' },
];

type Score = 'green' | 'yellow' | 'red' | null;

interface Teacher {
  name: string;
  position: string;
  seniority: string;
  competence: string;
  pptve: string;
  personalFit: string;
  delivery: string;
  socialFactors: string;
}

const DEFAULT_TEACHERS: Teacher[] = [
  { name: '', position: 'Programme Manager', seniority: '2022', competence: 'Bachelors Degree', pptve: '', personalFit: 'Worked in the industry since 2007. Online delivery since 2021.', delivery: 'Online', socialFactors: '' },
  { name: '', position: 'Team Leader & Teacher', seniority: '2023', competence: 'Diploma', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 2006. Online delivery since 2017.', delivery: 'Online', socialFactors: '' },
  { name: '', position: 'Teacher', seniority: '2021', competence: 'Master Degree', pptve: 'PPTVE 2', personalFit: 'Worked in the industry since 2006. Campus delivery since 2021.', delivery: 'Campus', socialFactors: 'Economically - family responsibility' },
  { name: '', position: 'Teacher', seniority: '2019', competence: 'Bachelors Degree', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 1999. Campus delivery since 2019.', delivery: 'Campus', socialFactors: 'Only source of income' },
  { name: '', position: 'Teacher', seniority: '2022', competence: 'Diploma', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 2016. Campus delivery since 2022.', delivery: 'Campus', socialFactors: 'Economically - family responsibility' },
  { name: '', position: 'Teacher', seniority: '2023', competence: 'Diploma', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 2005. Campus delivery since 2023.', delivery: 'Campus', socialFactors: 'Economically - family responsibility' },
  { name: '', position: 'Teacher', seniority: '2023', competence: 'Bachelors Degree', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 2005. Online delivery since 2020.', delivery: 'Online', socialFactors: 'Economically - family responsibility' },
  { name: '', position: 'Teacher', seniority: '2024', competence: 'Diploma', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 2009. Online delivery since 2020.', delivery: 'Online', socialFactors: 'Economically - family responsibility' },
  { name: '', position: 'Teacher', seniority: '2023', competence: 'Bachelors Degree', pptve: 'PPTVE 1', personalFit: 'Worked in the industry since 2007. Online delivery since 2015.', delivery: 'Online', socialFactors: 'Single parent, dependent on steady income' },
];

function scoreValue(s: Score): number {
  if (s === 'green') return 2;
  if (s === 'yellow') return 1;
  return 0;
}

function cycleScore(s: Score): Score {
  if (s === null) return 'green';
  if (s === 'green') return 'yellow';
  if (s === 'yellow') return 'red';
  return null;
}

function scoreColor(s: Score): string {
  if (s === 'green') return '#22c55e';
  if (s === 'yellow') return '#eab308';
  if (s === 'red') return '#ef4444';
  return '#e5e7eb';
}

export default function Home() {
  const [teachers, setTeachers] = useState<Teacher[]>(DEFAULT_TEACHERS);
  const [scores, setScores] = useState<Score[][]>(DEFAULT_TEACHERS.map(() => COMPETENCIES.map(() => null)));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editData, setEditData] = useState<Teacher | null>(null);
  const [passwordModal, setPasswordModal] = useState<{ action: 'save' | 'delete', data?: object } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    fetch('/api/data')
      .then(r => r.json())
      .then(d => {
        if (d.teachers && d.teachers.length > 0) {
          setTeachers(d.teachers);
          setScores(d.scores.length > 0 ? d.scores : d.teachers.map(() => COMPETENCIES.map(() => null)));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const namedTeachers = teachers.map((t, i) => ({ ...t, idx: i })).filter(t => t.name && t.name.trim() !== '');

  const saveToServer = useCallback(async (pwd: string, newTeachers: Teacher[], newScores: Score[][]) => {
    setSaving(true);
    setSaveError('');
    const res = await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pwd, teachers: newTeachers, scores: newScores }),
    });
    setSaving(false);
    if (!res.ok) {
      const d = await res.json();
      return d.error || 'Save failed';
    }
    return null;
  }, []);

  function openEdit(idx: number) {
    setEditIdx(idx);
    setEditData({ ...teachers[idx] });
  }

  function handleCellClick(ti: number, ci: number) {
    const newScores = scores.map(row => [...row]);
    if (!newScores[ti]) newScores[ti] = COMPETENCIES.map(() => null);
    newScores[ti][ci] = cycleScore(newScores[ti][ci]);
    setScores(newScores);
    setPasswordModal({ action: 'save', data: { teachers, scores: newScores } });
  }

  async function handlePasswordSubmit() {
    setPasswordError('');
    if (!passwordModal) return;
    const data = passwordModal.data as { teachers: Teacher[]; scores: Score[][] };
    const err = await saveToServer(passwordInput, data.teachers, data.scores);
    if (err) {
      setPasswordError(err);
      return;
    }
    setPasswordModal(null);
    setPasswordInput('');
  }

  async function handleEditSave() {
    if (editIdx === null || !editData) return;
    const newTeachers = teachers.map((t, i) => i === editIdx ? editData : t);
    setTeachers(newTeachers);
    setEditIdx(null);
    setEditData(null);
    setPasswordModal({ action: 'save', data: { teachers: newTeachers, scores } });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-full">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Team Competency Map</h1>
          <p className="text-sm text-gray-500 mt-1">Green = 2 pts &nbsp;|&nbsp; Yellow = 1 pt &nbsp;|&nbsp; Red = 0 pts &nbsp;|&nbsp; Max score = {COMPETENCIES.length * 2} per teacher</p>
          {saveError && <p className="text-red-600 text-sm mt-1">{saveError}</p>}
          {saving && <p className="text-blue-600 text-sm mt-1">Saving...</p>}
        </div>

        {/* Legend */}
        <div className="flex gap-4 mb-4 text-sm">
          <span className="flex items-center gap-1"><span className="w-4 h-4 rounded" style={{ background: '#22c55e' }}></span> Expert (2)</span>
          <span className="flex items-center gap-1"><span className="w-4 h-4 rounded" style={{ background: '#eab308' }}></span> Developing (1)</span>
          <span className="flex items-center gap-1"><span className="w-4 h-4 rounded" style={{ background: '#ef4444' }}></span> Limited (0)</span>
          <span className="flex items-center gap-1"><span className="w-4 h-4 rounded border border-gray-300" style={{ background: '#e5e7eb' }}></span> Not rated</span>
        </div>

        {namedTeachers.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            <p className="text-lg mb-2">No teachers added yet.</p>
            <p className="text-sm">Edit a teacher slot to get started.</p>
            <button
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              onClick={() => openEdit(0)}
            >Add First Teacher</button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="border-collapse" style={{ minWidth: 'max-content' }}>
              <thead>
                <tr>
                  <th className="p-3 text-left text-xs font-semibold text-gray-600 bg-gray-100 border border-gray-200 sticky left-0 z-10" style={{ minWidth: 160 }}>Competency</th>
                  {namedTeachers.map(t => (
                    <th key={t.idx} className="p-2 text-center text-xs font-semibold text-gray-700 bg-gray-100 border border-gray-200" style={{ minWidth: 110 }}>
                      <div className="font-bold">{t.name}</div>
                      <div className="text-gray-500 font-normal truncate" style={{ maxWidth: 100 }}>{t.position}</div>
                      <button
                        className="mt-1 text-blue-600 hover:underline text-xs font-normal"
                        onClick={() => openEdit(t.idx)}
                      >Edit</button>
                    </th>
                  ))}
                  <th className="p-2 text-center text-xs font-semibold text-gray-600 bg-gray-100 border border-gray-200" style={{ minWidth: 80 }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {COMPETENCIES.map((comp, ci) => {
                  const colScore = namedTeachers.reduce((sum, t) => sum + scoreValue((scores[t.idx] || [])[ci] ?? null), 0);
                  const maxCol = namedTeachers.length * 2;
                  const pct = maxCol > 0 ? Math.round((colScore / maxCol) * 100) : 0;
                  return (
                    <tr key={ci} className="hover:bg-gray-50">
                      <td className="p-3 text-xs text-gray-700 border border-gray-200 bg-white sticky left-0 z-10">
                        <div className="font-medium">{comp.label}</div>
                        <div className="text-gray-400">{comp.sub}</div>
                      </td>
                      {namedTeachers.map(t => {
                        const s = (scores[t.idx] || [])[ci] ?? null;
                        return (
                          <td
                            key={t.idx}
                            className="border border-gray-200 text-center cursor-pointer hover:opacity-80 transition-opacity"
                            style={{ background: scoreColor(s) }}
                            onClick={() => handleCellClick(t.idx, ci)}
                            title="Click to cycle: not rated → green → yellow → red"
                          >
                            <span className="text-xs font-bold text-white drop-shadow">
                              {s ? scoreValue(s) : ''}
                            </span>
                          </td>
                        );
                      })}
                      <td className="p-2 text-center border border-gray-200">
                        <div className="text-sm font-bold text-gray-700">{pct}%</div>
                        <div className="text-xs text-gray-400">{colScore}/{maxCol}</div>
                      </td>
                    </tr>
                  );
                })}
                {/* Total row */}
                <tr className="bg-gray-50 font-semibold">
                  <td className="p-3 text-xs text-gray-700 border border-gray-200 bg-gray-100 sticky left-0 z-10">Total Score</td>
                  {namedTeachers.map(t => {
                    const total = (scores[t.idx] || []).reduce((sum, s) => sum + scoreValue(s ?? null), 0);
                    const max = COMPETENCIES.length * 2;
                    const pct = Math.round((total / max) * 100);
                    return (
                      <td key={t.idx} className="p-2 text-center border border-gray-200 bg-gray-100">
                        <div className="text-sm font-bold text-gray-800">{pct}%</div>
                        <div className="text-xs text-gray-500">{total}/{max}</div>
                      </td>
                    );
                  })}
                  <td className="border border-gray-200 bg-gray-100"></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Add teacher button */}
        <div className="mt-4 flex gap-2 flex-wrap">
          {teachers.map((t, i) => !t.name && (
            <button
              key={i}
              className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-600"
              onClick={() => openEdit(i)}
            >+ Add Teacher (slot {i + 1})</button>
          ))}
        </div>
      </div>

      {/* Edit modal */}
      {editIdx !== null && editData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Edit Teacher</h2>
              <div className="space-y-3">
                {(Object.keys(editData) as (keyof Teacher)[]).map(field => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-gray-700 mb-1 capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                    {field === 'personalFit' || field === 'socialFactors' ? (
                      <textarea
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={2}
                        value={editData[field]}
                        onChange={e => setEditData({ ...editData, [field]: e.target.value })}
                      />
                    ) : (
                      <input
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={editData[field]}
                        onChange={e => setEditData({ ...editData, [field]: e.target.value })}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
                  onClick={handleEditSave}
                >Save Changes</button>
                <button
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 text-sm text-gray-700"
                  onClick={() => { setEditIdx(null); setEditData(null); }}
                >Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password modal */}
      {passwordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2">Enter Password to Save</h2>
              <p className="text-sm text-gray-500 mb-4">Changes require the edit password.</p>
              <input
                type="password"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Password"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handlePasswordSubmit()}
                autoFocus
              />
              {passwordError && <p className="text-red-600 text-sm mt-2">{passwordError}</p>}
              <div className="flex gap-3 mt-4">
                <button
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
                  onClick={handlePasswordSubmit}
                >Confirm</button>
                <button
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 text-sm text-gray-700"
                  onClick={() => { setPasswordModal(null); setPasswordInput(''); setPasswordError(''); }}
                >Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
