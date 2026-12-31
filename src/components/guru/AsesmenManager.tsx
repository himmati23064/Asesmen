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
import { Assessment, AssessmentType, PublishStatus } from '../../types';
import { getDomainLabel } from '../../utils/scoring';
import { formatIndonesianDate } from '../../utils/security';

export function AsesmenManager() {
  const { db, upsertAssessment, setAssessmentStatus } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Assessment | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<AssessmentType>('diagnostik');
  const [instructions, setInstructions] = useState('');
  const [startAt, setStartAt] = useState('2026-01-01');
  const [endAt, setEndAt] = useState('2028-12-31');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [selectedItems, setSelectedItems] = useState<
    Array<{ question_id: string; is_paired_ngain: boolean }>
  >([]);

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);
  const qMap = useMemo(() => new Map(db.questions.map((q) => [q.id, q])), [db.questions]);

  const activeQuestions = useMemo(
    () => db.questions.filter((q) => !q.is_archived),
    [db.questions]
  );

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setType('diagnostik');
    setInstructions(
      'Bacalah setiap stimulus dengan cermat dan pilih satu jawaban yang paling tepat. Jawaban kosong akan dihitung bernilai 0.'
    );
    setStartAt('2026-01-01');
    setEndAt('2028-12-31');
    setDurationMinutes(45);
    setStatus('draft');
    setSelectedItems([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (a: Assessment) => {
    setEditing(a);
    setTitle(a.title);
    setType(a.type);
    setInstructions(a.instructions);
    setStartAt(a.start_at.slice(0, 10));
    setEndAt(a.end_at.slice(0, 10));
    setDurationMinutes(a.duration_minutes);
    setStatus(a.status);
    const items = db.assessment_questions
      .filter((aq) => aq.assessment_id === a.id)
      .sort((x, y) => x.order_number - y.order_number)
      .map((aq) => ({ question_id: aq.question_id, is_paired_ngain: aq.is_paired_ngain }));
    setSelectedItems(items);
    setFormError(null);
    setModalOpen(true);
  };

  const toggleQuestion = (qId: string) => {
    setSelectedItems((prev) => {
      if (prev.some((p) => p.question_id === qId)) {
        return prev.filter((p) => p.question_id !== qId);
      }
      return [...prev, { question_id: qId, is_paired_ngain: true }];
    });
  };

  const togglePaired = (qId: string) => {
    setSelectedItems((prev) =>
      prev.map((p) =>
        p.question_id === qId ? { ...p, is_paired_ngain: !p.is_paired_ngain } : p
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
    if (!title.trim()) {
      setFormError('Judul paket asesmen wajib diisi.');
      return;
    }
    if (selectedItems.length === 0) {
      setFormError('Pilih minimal 1 butir soal untuk dimasukkan ke dalam paket.');
      return;
    }
    if (new Date(endAt).getTime() < new Date(startAt).getTime()) {
      setFormError('Tanggal selesai periode tidak boleh mendahului tanggal mulai.');
      return;
    }
    upsertAssessment(
      {
        id: editing?.id,
        title: title.trim(),
        type,
        instructions: instructions.trim(),
        start_at: `${startAt}T00:00:00.000Z`,
        end_at: `${endAt}T23:59:59.000Z`,
        duration_minutes: Math.max(5, Number(durationMinutes) || 40),
        status,
      },
      selectedItems.map((it, idx) => ({
        question_id: it.question_id,
        order_number: idx + 1,
        is_paired_ngain: it.is_paired_ngain,
      }))
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Paket berstatus Draft belum tampil di dashboard siswa hingga dipublikasikan sesuai periode.
        </p>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Paket Asesmen</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {db.assessments.map((a) => {
          const items = db.assessment_questions.filter((aq) => aq.assessment_id === a.id);
          const pairedCount = items.filter((i) => i.is_paired_ngain).length;
          const litCount = items.filter((i) => {
            const q = qMap.get(i.question_id);
            const ind = q ? indMap.get(q.indicator_id) : null;
            return ind?.domain === 'literasi_membaca';
          }).length;
          const numCount = items.length - litCount;
          const attemptCount = db.assessment_attempts.filter(
            (at) => at.assessment_id === a.id && at.status === 'submitted'
          ).length;

          return (
            <div
              key={a.id}
              className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">
                    {a.type === 'diagnostik' ? 'Diagnostik / Pretest' : 'Posttest Paralel'}
                  </span>
                  <span aria-hidden="true">·</span>
                  {a.status === 'published' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      Dipublikasikan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                      <FileEdit className="w-3.5 h-3.5 text-amber-700" />
                      Draft
                    </span>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatIndonesianDate(a.start_at)} – {formatIndonesianDate(a.end_at)}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900">{a.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2 max-w-3xl">{a.instructions}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-mono tabular-nums text-slate-600">
                  <span>{items.length} butir soal</span>
                  <span>Literasi {litCount} · Numerasi {numCount}</span>
                  <span>{pairedCount} berpasangan N-Gain</span>
                  <span>{a.duration_minutes} menit</span>
                  <span>{attemptCount} siswa selesai</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(a)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ubah Paket</span>
                </button>
                {a.status === 'draft' ? (
                  <button
                    type="button"
                    onClick={() => setAssessmentStatus(a.id, 'published')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Publikasikan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAssessmentStatus(a.id, 'draft')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg whitespace-nowrap"
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    <span>Jadikan Draft</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editing ? 'Ubah Paket Asesmen' : 'Buat Paket Asesmen Baru'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900">
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Paket *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Asesmen Diagnostik Materi Routing"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Asesmen</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as AssessmentType)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    <option value="diagnostik">Diagnostik / Pretest</option>
                    <option value="posttest">Posttest</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mulai Periode</label>
                  <input
                    type="date"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Selesai Periode</label>
                  <input
                    type="date"
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Durasi (menit)</label>
                  <input
                    type="number"
                    min={5}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status Awal</label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Instruksi Pengerjaan</label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: Available Pool */}
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    Pilih Soal dari Bank Soal ({activeQuestions.length} aktif)
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {activeQuestions.map((q) => {
                      const ind = indMap.get(q.indicator_id);
                      const checked = selectedItems.some((s) => s.question_id === q.id);
                      return (
                        <label
                          key={q.id}
                          className="flex items-start gap-2.5 px-4 py-2.5 text-xs hover:bg-slate-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleQuestion(q.id)}
                            className="mt-0.5 accent-blue-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-mono font-semibold text-slate-800">
                              {ind?.code} · {q.pool} · {ind ? getDomainLabel(ind.domain) : ''}
                            </p>
                            <p className="text-slate-600 line-clamp-1 mt-0.5">{q.question_text}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Selected Order */}
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    Urutan Soal Terpilih ({selectedItems.length} butir)
                  </div>
                  {selectedItems.length === 0 ? (
                    <div className="p-6 text-xs text-slate-500 text-center">
                      Centang soal di sebelah kiri untuk menyusun paket asesmen.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {selectedItems.map((it, idx) => {
                        const q = qMap.get(it.question_id);
                        const ind = q ? indMap.get(q.indicator_id) : null;
                        return (
                          <div
                            key={it.question_id}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-semibold text-slate-500 w-5 shrink-0">
                                {idx + 1}.
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono font-semibold text-slate-900 truncate">
                                  {ind?.code} · {q?.bloom_level}
                                </p>
                                <p className="text-slate-500 truncate">{q?.question_text}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => togglePaired(it.question_id)}
                                title="Tandai butir berpasangan N-Gain"
                                className={`px-2 py-0.5 text-[10px] font-medium rounded ${
                                  it.is_paired_ngain
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                N-Gain
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItem(idx, -1)}
                                disabled={idx === 0}
                                className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItem(idx, 1)}
                                disabled={idx === selectedItems.length - 1}
                                className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded-lg">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
                  Simpan Paket Asesmen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
