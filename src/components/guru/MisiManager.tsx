import { FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  FileEdit,
  Globe,
  Plus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CognitiveLevelOrder, Mission, PublishStatus } from '../../types';
import { getDomainLabel } from '../../utils/scoring';

export function MisiManager() {
  const { db, upsertMission, setMissionStatus } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Mission | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [indicatorId, setIndicatorId] = useState(db.indicators[0]?.id || '');
  const [description, setDescription] = useState('');
  const [scenario, setScenario] = useState('');
  const [levelOrder, setLevelOrder] = useState(db.missions.length + 1);
  const [pointsReward, setPointsReward] = useState(60);
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [selectedItems, setSelectedItems] = useState<
    Array<{ question_id: string; step_level: CognitiveLevelOrder }>
  >([]);

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);
  const qMap = useMemo(() => new Map(db.questions.map((q) => [q.id, q])), [db.questions]);
  const practiceQuestions = useMemo(
    () => db.questions.filter((q) => q.pool === 'latihan' && !q.is_archived),
    [db.questions]
  );

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setIndicatorId(db.indicators[0]?.id || '');
    setDescription('');
    setScenario('');
    setLevelOrder(db.missions.length + 1);
    setPointsReward(60);
    setStatus('draft');
    setSelectedItems([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (m: Mission) => {
    setEditing(m);
    setTitle(m.title);
    setIndicatorId(m.indicator_id);
    setDescription(m.description);
    setScenario(m.scenario);
    setLevelOrder(m.level_order);
    setPointsReward(m.points_reward);
    setStatus(m.status);
    const items = db.mission_questions
      .filter((mq) => mq.mission_id === m.id)
      .sort((a, b) => a.order_number - b.order_number)
      .map((mq) => ({ question_id: mq.question_id, step_level: mq.step_level }));
    setSelectedItems(items);
    setFormError(null);
    setModalOpen(true);
  };

  const toggleQuestion = (qId: string) => {
    setSelectedItems((prev) => {
      if (prev.some((p) => p.question_id === qId)) {
        return prev.filter((p) => p.question_id !== qId);
      }
      const q = qMap.get(qId);
      const defaultStep: CognitiveLevelOrder = q?.bloom_level === 'C3' ? 'applying' : 'knowing';
      return [...prev, { question_id: qId, step_level: defaultStep }];
    });
  };

  const toggleStep = (qId: string) => {
    setSelectedItems((prev) =>
      prev.map((p) =>
        p.question_id === qId
          ? { ...p, step_level: p.step_level === 'knowing' ? 'applying' : 'knowing' }
          : p
      )
    );
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    setSelectedItems((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !scenario.trim() || !indicatorId) {
      setFormError('Judul misi, indikator sasaran, dan skenario kasus wajib diisi.');
      return;
    }
    if (selectedItems.length === 0) {
      setFormError('Pilih minimal 1 soal dari Bank Latihan Adaptif.');
      return;
    }
    upsertMission(
      {
        id: editing?.id,
        title: title.trim(),
        indicator_id: indicatorId,
        description: description.trim(),
        scenario: scenario.trim(),
        cognitive_level: 'bertahap',
        level_order: Number(levelOrder) || 1,
        points_reward: Math.max(10, Number(pointsReward) || 60),
        status,
      },
      selectedItems.map((it, idx) => ({
        question_id: it.question_id,
        order_number: idx + 1,
        step_level: it.step_level,
      }))
    );
    setModalOpen(false);
  };

  const sortedMissions = useMemo(
    () => [...db.missions].sort((a, b) => a.level_order - b.level_order),
    [db.missions]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Setiap misi menggunakan bank soal latihan terpisah dan diurutkan otomatis dari{' '}
          <span className="font-semibold text-slate-800">Knowing</span> ke{' '}
          <span className="font-semibold text-slate-800">Applying</span>.
        </p>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Misi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedMissions.map((m) => {
          const ind = indMap.get(m.indicator_id);
          const mItems = db.mission_questions.filter((mq) => mq.mission_id === m.id);
          const knowingCount = mItems.filter((i) => i.step_level === 'knowing').length;
          const applyingCount = mItems.filter((i) => i.step_level === 'applying').length;
          const doneCount = db.mission_attempts.filter(
            (ma) => ma.mission_id === m.id && ma.status === 'completed'
          ).length;

          return (
            <div key={m.id} className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-900">
                    {ind?.code || '-'} · Urutan #{m.level_order}
                  </span>
                  {m.status === 'published' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      Aktif
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                      <FileEdit className="w-3.5 h-3.5 text-amber-700" />
                      Draft
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">{m.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{m.scenario}</p>
                <p className="text-xs font-mono tabular-nums text-slate-500 pt-1">
                  {mItems.length} soal ({knowingCount} Knowing → {applyingCount} Applying) · +
                  {m.points_reward} poin · {doneCount} selesai
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </button>
                {m.status === 'draft' ? (
                  <button
                    type="button"
                    onClick={() => setMissionStatus(m.id, 'published')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Publikasikan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMissionStatus(m.id, 'draft')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-md"
                  >
                    <span>Draft</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editing ? 'Ubah Misi Latihan Adaptif' : 'Buat Misi Latihan Adaptif'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900">
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Misi *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Misi 9 · Evaluasi Jalur Cadangan"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Indikator Sasaran *</label>
                  <select
                    value={indicatorId}
                    onChange={(e) => setIndicatorId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {db.indicators.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.code} · {getDomainLabel(ind.domain)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Urutan Level</label>
                  <input
                    type="number"
                    min={1}
                    value={levelOrder}
                    onChange={(e) => setLevelOrder(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hadiah Poin</label>
                  <input
                    type="number"
                    min={10}
                    value={pointsReward}
                    onChange={(e) => setPointsReward(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PublishStatus)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Dipublikasikan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Singkat</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Skenario Kasus Jaringan *</label>
                <textarea
                  rows={2}
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    Bank Soal Latihan ({practiceQuestions.length} butir terpisah)
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {practiceQuestions.map((q) => {
                      const ind = indMap.get(q.indicator_id);
                      const checked = selectedItems.some((s) => s.question_id === q.id);
                      return (
                        <label
                          key={q.id}
                          className="flex items-start gap-2.5 px-4 py-2 text-xs hover:bg-slate-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleQuestion(q.id)}
                            className="mt-0.5 accent-blue-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-mono font-semibold text-slate-800">
                              {ind?.code} · {q.bloom_level}
                            </p>
                            <p className="text-slate-600 line-clamp-1">{q.question_text}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    Urutan Soal Misi ({selectedItems.length} dipilih · klik label untuk ubah level)
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {selectedItems.map((it, idx) => {
                      const q = qMap.get(it.question_id);
                      return (
                        <div key={it.question_id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                          <div className="min-w-0 flex items-center gap-2">
                            <span className="font-mono text-slate-400">{idx + 1}.</span>
                            <p className="text-slate-800 truncate">{q?.question_text}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleStep(it.question_id)}
                              className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                                it.step_level === 'knowing'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-teal-100 text-teal-800'
                              }`}
                            >
                              {it.step_level === 'knowing' ? 'Knowing' : 'Applying'}
                            </button>
                            <button type="button" onClick={() => moveItem(idx, -1)} disabled={idx === 0} className="p-1 disabled:opacity-30">
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => moveItem(idx, 1)} disabled={idx === selectedItems.length - 1} className="p-1 disabled:opacity-30">
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded-lg">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
                  Simpan Misi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
