import { FormEvent, useState } from 'react';
import { AlertCircle, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DomainType, Indicator, LearningObjective } from '../../types';
import { getDomainLabel } from '../../utils/scoring';
import { swalConfirm } from '../../utils/swal';

export function KurikulumManager() {
  const {
    db,
    upsertLearningObjective,
    deleteLearningObjective,
    upsertIndicator,
    deleteIndicator,
    pushToast,
  } = useApp();

  const [domainFilter, setDomainFilter] = useState<'all' | DomainType>('all');
  const [tpModal, setTpModal] = useState(false);
  const [editingTp, setEditingTp] = useState<LearningObjective | null>(null);
  const [tpForm, setTpForm] = useState({
    element: 'Konfigurasi Perangkat Jaringan',
    cp_description: '',
    tp_code: '',
    tp_description: '',
  });
  const [tpError, setTpError] = useState<string | null>(null);

  const [indModal, setIndModal] = useState(false);
  const [editingInd, setEditingInd] = useState<Indicator | null>(null);
  const [indForm, setIndForm] = useState({
    learning_objective_id: db.learning_objectives[0]?.id || '',
    code: '',
    description: '',
    domain: 'literasi_membaca' as DomainType,
    cognitive_process: 'Menemukan Informasi',
    mastery_threshold: 70,
  });
  const [indError, setIndError] = useState<string | null>(null);

  const handleConfirmDelete = async (type: 'tp' | 'ind', id: string, label: string) => {
    const ok = await swalConfirm({
      title: `Hapus ${label}?`,
      text: 'Data yang sudah dihapus tidak dapat dikembalikan.',
      confirmText: 'Ya, Hapus',
      tone: 'danger',
      icon: 'warning',
    });
    if (!ok) return;
    const res = type === 'tp' ? deleteLearningObjective(id) : deleteIndicator(id);
    if (!res.ok) {
      pushToast('warning', 'Tidak dapat dihapus', res.error);
    }
  };

  const openAddTp = () => {
    setEditingTp(null);
    setTpForm({
      element: db.learning_objectives[0]?.element || 'Konfigurasi Perangkat Jaringan',
      cp_description: db.learning_objectives[0]?.cp_description || '',
      tp_code: '',
      tp_description: '',
    });
    setTpError(null);
    setTpModal(true);
  };

  const openEditTp = (lo: LearningObjective) => {
    setEditingTp(lo);
    setTpForm({
      element: lo.element,
      cp_description: lo.cp_description,
      tp_code: lo.tp_code,
      tp_description: lo.tp_description,
    });
    setTpError(null);
    setTpModal(true);
  };

  const submitTp = (e: FormEvent) => {
    e.preventDefault();
    if (
      !tpForm.element.trim() ||
      !tpForm.cp_description.trim() ||
      !tpForm.tp_code.trim() ||
      !tpForm.tp_description.trim()
    ) {
      setTpError('Seluruh kolom Elemen, CP, Kode TP, dan Deskripsi TP wajib diisi.');
      return;
    }
    upsertLearningObjective({ ...tpForm, id: editingTp?.id });
    setTpModal(false);
  };

  const openAddInd = (defaultLoId?: string) => {
    setEditingInd(null);
    setIndForm({
      learning_objective_id: defaultLoId || db.learning_objectives[0]?.id || '',
      code: '',
      description: '',
      domain: 'literasi_membaca',
      cognitive_process: 'Menemukan Informasi',
      mastery_threshold: 70,
    });
    setIndError(null);
    setIndModal(true);
  };

  const openEditInd = (ind: Indicator) => {
    setEditingInd(ind);
    setIndForm({
      learning_objective_id: ind.learning_objective_id,
      code: ind.code,
      description: ind.description,
      domain: ind.domain,
      cognitive_process: ind.cognitive_process,
      mastery_threshold: ind.mastery_threshold,
    });
    setIndError(null);
    setIndModal(true);
  };

  const submitInd = (e: FormEvent) => {
    e.preventDefault();
    if (
      !indForm.learning_objective_id ||
      !indForm.code.trim() ||
      !indForm.description.trim() ||
      !indForm.cognitive_process.trim()
    ) {
      setIndError('TP, kode indikator, deskripsi, dan proses kognitif wajib diisi.');
      return;
    }
    upsertIndicator({
      ...indForm,
      mastery_threshold: Math.max(10, Math.min(100, Number(indForm.mastery_threshold) || 70)),
      id: editingInd?.id,
    });
    setIndModal(false);
  };


  const cpSummary = db.learning_objectives[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          {db.learning_objectives.length} Tujuan Pembelajaran · {db.indicators.length} Indikator aktif
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openAddTp}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah TP</span>
          </button>
          <button
            type="button"
            onClick={() => openAddInd()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Indikator</span>
          </button>
        </div>
      </div>

      {/* CP Context */}
      {cpSummary && (
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">
            Elemen · {cpSummary.element}
          </p>
          <p className="text-sm text-slate-800 leading-relaxed mt-1.5">{cpSummary.cp_description}</p>
        </div>
      )}

      {/* Domain filter */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(['all', 'literasi_membaca', 'numerasi'] as const).map((dom) => (
          <button
            key={dom}
            type="button"
            onClick={() => setDomainFilter(dom)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              domainFilter === dom
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {dom === 'all' ? 'Semua Domain' : getDomainLabel(dom)}
          </button>
        ))}
      </div>

      {/* TP Groups */}
      <div className="space-y-5">
        {db.learning_objectives.map((lo) => {
          const inds = db.indicators.filter(
            (i) =>
              i.learning_objective_id === lo.id &&
              (domainFilter === 'all' ? true : i.domain === domainFilter)
          );
          if (domainFilter !== 'all' && inds.length === 0) return null;

          return (
            <section
              key={lo.id}
              className="rounded-xl bg-white border border-slate-200 overflow-hidden"
            >
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">{lo.tp_code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{inds.length} indikator ditampilkan</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mt-1 leading-snug">
                    {lo.tp_description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openAddInd(lo.id)}
                    className="px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap"
                  >
                    + Indikator
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditTp(lo)}
                    aria-label={`Ubah ${lo.tp_code}`}
                    className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-200/70"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmDelete('tp', lo.id, lo.tp_code)}
                    aria-label={`Hapus ${lo.tp_code}`}
                    className="p-1.5 text-slate-500 hover:text-red-700 rounded-md hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {inds.length === 0 ? (
                <div className="px-6 py-6 text-sm text-slate-500">
                  Belum ada indikator pada tujuan pembelajaran ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                        <th className="px-6 py-2.5 w-28">Kode</th>
                        <th className="px-6 py-2.5">Deskripsi Indikator</th>
                        <th className="px-6 py-2.5 whitespace-nowrap">Domain & Proses</th>
                        <th className="px-6 py-2.5 text-right whitespace-nowrap">KKM</th>
                        <th className="px-6 py-2.5 text-right w-24">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {inds.map((ind) => (
                        <tr key={ind.id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                            {ind.code}
                          </td>
                          <td className="px-6 py-3 text-slate-700 leading-relaxed min-w-[260px]">
                            {ind.description}
                          </td>
                          <td className="px-6 py-3 whitespace-nowrap">
                            <span
                              className={`text-xs font-semibold ${
                                ind.domain === 'literasi_membaca'
                                  ? 'text-blue-800'
                                  : 'text-teal-800'
                              }`}
                            >
                              {getDomainLabel(ind.domain)}
                            </span>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {ind.cognitive_process}
                            </p>
                          </td>
                          <td className="px-6 py-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {ind.mastery_threshold}
                          </td>
                          <td className="px-6 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditInd(ind)}
                                aria-label={`Ubah ${ind.code}`}
                                className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete('ind', ind.id, ind.code)}
                                aria-label={`Hapus ${ind.code}`}
                                className="p-1.5 text-slate-500 hover:text-red-700 rounded hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Modal TP */}
      {tpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingTp ? 'Ubah Tujuan Pembelajaran' : 'Tambah Tujuan Pembelajaran'}
              </h3>
              <button type="button" onClick={() => setTpModal(false)} className="p-1 text-slate-400 hover:text-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitTp} className="p-6 space-y-4">
              {tpError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900">
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                  <span>{tpError}</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode TP *</label>
                  <input
                    type="text"
                    value={tpForm.tp_code}
                    onChange={(e) => setTpForm({ ...tpForm, tp_code: e.target.value })}
                    placeholder="TP 8.1"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Elemen *</label>
                  <input
                    type="text"
                    value={tpForm.element}
                    onChange={(e) => setTpForm({ ...tpForm, element: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Capaian Pembelajaran (CP) *</label>
                <textarea
                  rows={3}
                  value={tpForm.cp_description}
                  onChange={(e) => setTpForm({ ...tpForm, cp_description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi TP *</label>
                <textarea
                  rows={3}
                  value={tpForm.tp_description}
                  onChange={(e) => setTpForm({ ...tpForm, tp_description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setTpModal(false)} className="px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded-lg">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
                  Simpan TP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Indikator */}
      {indModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingInd ? 'Ubah Indikator' : 'Tambah Indikator'}
              </h3>
              <button type="button" onClick={() => setIndModal(false)} className="p-1 text-slate-400 hover:text-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitInd} className="p-6 space-y-4">
              {indError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900">
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                  <span>{indError}</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tujuan Pembelajaran *</label>
                  <select
                    value={indForm.learning_objective_id}
                    onChange={(e) => setIndForm({ ...indForm, learning_objective_id: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    {db.learning_objectives.map((lo) => (
                      <option key={lo.id} value={lo.id}>
                        {lo.tp_code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Indikator *</label>
                  <input
                    type="text"
                    value={indForm.code}
                    onChange={(e) => setIndForm({ ...indForm, code: e.target.value })}
                    placeholder="IND-8.1"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Indikator *</label>
                <textarea
                  rows={2}
                  value={indForm.description}
                  onChange={(e) => setIndForm({ ...indForm, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Domain AKM *</label>
                  <select
                    value={indForm.domain}
                    onChange={(e) =>
                      setIndForm({
                        ...indForm,
                        domain: e.target.value as DomainType,
                        cognitive_process:
                          e.target.value === 'literasi_membaca' ? 'Menemukan Informasi' : 'Knowing',
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    <option value="literasi_membaca">Literasi Membaca</option>
                    <option value="numerasi">Numerasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Proses Kognitif *</label>
                  <select
                    value={indForm.cognitive_process}
                    onChange={(e) => setIndForm({ ...indForm, cognitive_process: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    {indForm.domain === 'literasi_membaca' ? (
                      <>
                        <option value="Menemukan Informasi">Menemukan Informasi</option>
                        <option value="Menginterpretasi & Mengintegrasikan">Menginterpretasi & Mengintegrasikan</option>
                        <option value="Mengevaluasi & Merefleksi">Mengevaluasi & Merefleksi</option>
                      </>
                    ) : (
                      <>
                        <option value="Knowing">Knowing</option>
                        <option value="Applying">Applying</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Batas Tuntas (KKM)</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={indForm.mastery_threshold}
                    onChange={(e) =>
                      setIndForm({ ...indForm, mastery_threshold: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setIndModal(false)} className="px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded-lg">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
                  Simpan Indikator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
