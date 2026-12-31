import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BloomLevel,
  DiagramPreset,
  DifficultyLevel,
  OptionKey,
  Question,
  QuestionPool,
} from '../../types';
import { getBloomLabel, getDifficultyLabel, getDomainLabel } from '../../utils/scoring';
import { swalConfirm } from '../../utils/swal';
import { StimulusBlock } from '../StimulusBlock';

const OPTION_KEYS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

export function BankSoalManager() {
  const { db, upsertQuestion, toggleArchiveQuestion, deleteQuestion } = useApp();
  const [poolFilter, setPoolFilter] = useState<'all' | QuestionPool>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState('');

  const [previewQ, setPreviewQ] = useState<Question | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [indicatorId, setIndicatorId] = useState(db.indicators[0]?.id || '');
  const [pool, setPool] = useState<QuestionPool>('asesmen');
  const [bloom, setBloom] = useState<BloomLevel>('C2');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('sedang');
  const [stimulusText, setStimulusText] = useState('');
  const [stimulusDiagram, setStimulusDiagram] = useState<DiagramPreset>('none');
  const [stimulusImage, setStimulusImage] = useState<string | null>(null);
  const [tableTitle, setTableTitle] = useState('');
  const [tableRaw, setTableRaw] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<Record<'A' | 'B' | 'C' | 'D', string>>({
    A: '',
    B: '',
    C: '',
    D: '',
  });
  const [correctOption, setCorrectOption] = useState<OptionKey | ''>('A');
  const [explanation, setExplanation] = useState('');

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);

  const filtered = useMemo(() => {
    return db.questions
      .filter((q) => (showArchived ? q.is_archived : !q.is_archived))
      .filter((q) => (poolFilter === 'all' ? true : q.pool === poolFilter))
      .filter((q) => {
        if (!search.trim()) return true;
        const s = search.toLowerCase();
        const ind = indMap.get(q.indicator_id);
        return (
          q.question_text.toLowerCase().includes(s) ||
          q.stimulus_text.toLowerCase().includes(s) ||
          (ind?.code.toLowerCase().includes(s) ?? false)
        );
      });
  }, [db.questions, poolFilter, showArchived, search, indMap]);

  const openAdd = () => {
    setEditing(null);
    setIndicatorId(db.indicators[0]?.id || '');
    setPool('asesmen');
    setBloom('C2');
    setDifficulty('sedang');
    setStimulusText('');
    setStimulusDiagram('none');
    setStimulusImage(null);
    setTableTitle('');
    setTableRaw('');
    setQuestionText('');
    setOptions({ A: '', B: '', C: '', D: '' });
    setCorrectOption('A');
    setExplanation('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditing(q);
    setIndicatorId(q.indicator_id);
    setPool(q.pool);
    setBloom(q.bloom_level);
    setDifficulty(q.difficulty);
    setStimulusText(q.stimulus_text);
    setStimulusDiagram(q.stimulus_diagram || 'none');
    setStimulusImage(q.stimulus_image || null);
    setTableTitle(q.stimulus_table?.title || '');
    if (q.stimulus_table) {
      const lines = [
        q.stimulus_table.headers.join(' | '),
        ...q.stimulus_table.rows.map((r) => r.join(' | ')),
      ];
      setTableRaw(lines.join('\n'));
    } else {
      setTableRaw('');
    }
    setQuestionText(q.question_text);
    setOptions({
      A: q.options.A || '',
      B: q.options.B || '',
      C: q.options.C || '',
      D: q.options.D || '',
    });
    setCorrectOption(q.correct_option);
    setExplanation(q.explanation);
    setFormError(null);
    setModalOpen(true);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFormError('Format gambar harus PNG, JPEG, atau WebP.');
      return;
    }
    if (file.size > 400 * 1024) {
      setFormError('Ukuran gambar maksimal 400 KB agar penyimpanan peramban tetap ringan.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStimulusImage(reader.result);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!questionText.trim()) {
      setFormError('Teks pertanyaan wajib diisi.');
      return;
    }
    const missingOpt = OPTION_KEYS.some((k) => !options[k].trim());
    if (missingOpt) {
      setFormError('Seluruh opsi jawaban (A, B, C, dan D) wajib diisi.');
      return;
    }
    if (!correctOption) {
      setFormError('Pilih tepat satu kunci jawaban benar.');
      return;
    }
    if (!indicatorId) {
      setFormError('Pilih indikator kompetensi sasaran.');
      return;
    }

    let parsedTable: Question['stimulus_table'] = undefined;
    if (tableRaw.trim()) {
      const lines = tableRaw
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length >= 2) {
        parsedTable = {
          title: tableTitle.trim() || undefined,
          headers: lines[0].split('|').map((c) => c.trim()),
          rows: lines.slice(1).map((r) => r.split('|').map((c) => c.trim())),
        };
      }
    }

    upsertQuestion({
      id: editing?.id,
      indicator_id: indicatorId,
      pool,
      bloom_level: bloom,
      difficulty,
      stimulus_text: stimulusText.trim(),
      stimulus_diagram: stimulusDiagram,
      stimulus_image: stimulusImage,
      stimulus_table: parsedTable,
      question_text: questionText.trim(),
      options: {
        A: options.A.trim(),
        B: options.B.trim(),
        C: options.C.trim(),
        D: options.D.trim(),
      },
      correct_option: correctOption,
      explanation: explanation.trim(),
      is_archived: editing?.is_archived ?? false,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          {db.questions.filter((q) => !q.is_archived).length} soal aktif ·{' '}
          {db.questions.filter((q) => q.pool === 'asesmen' && !q.is_archived).length} Pretest ·{' '}
          {db.questions.filter((q) => q.pool === 'latihan' && !q.is_archived).length} Latihan Adaptif ·{' '}
          {db.questions.filter((q) => q.pool === 'posttest' && !q.is_archived).length} Posttest
        </p>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Soal</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['all', 'Semua Bank'],
                ['asesmen', 'Pretest'],
                ['latihan', 'Latihan Adaptif'],
                ['posttest', 'Posttest'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPoolFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  poolFilter === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowArchived((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              showArchived
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {showArchived ? 'Menampilkan Arsip' : 'Lihat Arsip'}
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pertanyaan atau kode indikator..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Question Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3 w-28">Indikator</th>
                <th className="px-5 py-3">Pertanyaan</th>
                <th className="px-5 py-3 whitespace-nowrap">Bank & Level</th>
                <th className="px-5 py-3 text-center whitespace-nowrap">Kunci</th>
                <th className="px-5 py-3 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    Tidak ada butir soal pada filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((q) => {
                  const ind = indMap.get(q.indicator_id);
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 align-top whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {ind?.code || '-'}
                        </p>
                        <p
                          className={`text-[11px] font-medium mt-0.5 ${
                            ind?.domain === 'literasi_membaca' ? 'text-blue-700' : 'text-teal-700'
                          }`}
                        >
                          {ind ? getDomainLabel(ind.domain) : '-'}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 align-top max-w-md">
                        <p className="text-slate-900 line-clamp-2 leading-snug">{q.question_text}</p>
                        {q.stimulus_table && (
                          <span className="text-[11px] text-slate-500 mt-1 inline-block mr-2">
                            · Tabel routing
                          </span>
                        )}
                        {q.stimulus_diagram && q.stimulus_diagram !== 'none' && (
                          <span className="text-[11px] text-slate-500 mt-1 inline-block">
                            · Topologi jaringan
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 align-top whitespace-nowrap text-xs text-slate-600">
                        <p className="font-medium text-slate-800">
                          {q.pool === 'asesmen'
                            ? 'Pretest'
                            : q.pool === 'latihan'
                            ? 'Latihan Adaptif'
                            : 'Posttest'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {q.bloom_level} · {getDifficultyLabel(q.difficulty)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 align-top text-center font-mono font-bold text-emerald-800">
                        {q.correct_option}
                      </td>
                      <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPreviewQ(q)}
                            aria-label="Pratinjau soal"
                            className="p-1.5 text-slate-500 hover:text-blue-700 rounded hover:bg-blue-50"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(q)}
                            aria-label="Ubah soal"
                            className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleArchiveQuestion(q.id)}
                            aria-label={q.is_archived ? 'Pulihkan soal' : 'Arsipkan soal'}
                            className="p-1.5 text-slate-500 hover:text-amber-700 rounded hover:bg-amber-50"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await swalConfirm({
                                title: 'Hapus butir soal ini?',
                                text: 'Soal akan dihapus dari Bank Soal dan dilepaskan dari paket asesmen maupun misi yang memakainya.',
                                confirmText: 'Ya, Hapus',
                                tone: 'danger',
                                icon: 'warning',
                              });
                              if (ok) deleteQuestion(q.id);
                            }}
                            aria-label="Hapus soal"
                            className="p-1.5 text-slate-500 hover:text-red-700 rounded hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900 mr-2">
                  {indMap.get(previewQ.indicator_id)?.code}
                </span>
                <span>{getBloomLabel(previewQ.bloom_level)}</span>
                <span className="mx-1.5">·</span>
                <span>{getDifficultyLabel(previewQ.difficulty)}</span>
              </div>
              <button type="button" onClick={() => setPreviewQ(null)} className="p-1 text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <StimulusBlock question={previewQ} />
              <p className="text-base font-semibold text-slate-900 leading-relaxed">
                {previewQ.question_text}
              </p>
              <div className="space-y-2">
                {OPTION_KEYS.map((k) => {
                  const isKey = previewQ.correct_option === k;
                  return (
                    <div
                      key={k}
                      className={`flex items-start gap-3 rounded-lg border px-4 py-2.5 text-sm ${
                        isKey
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="font-mono font-bold shrink-0">{k}.</span>
                      <span className="flex-1">{previewQ.options[k]}</span>
                      {isKey && <span className="text-xs font-semibold text-emerald-800">Kunci</span>}
                    </div>
                  );
                })}
              </div>
              <div className="rounded-lg bg-blue-50/70 border border-blue-200 px-4 py-3 text-sm text-slate-800">
                <p className="text-xs font-semibold text-blue-900 mb-1">Penjelasan Konsep (Umpan Balik)</p>
                <p className="leading-relaxed">{previewQ.explanation || 'Belum ada penjelasan.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editing ? 'Ubah Butir Soal' : 'Tambah Butir Soal Baru'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
              {formError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900">
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Indikator Sasaran *</label>
                  <select
                    value={indicatorId}
                    onChange={(e) => setIndicatorId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    {db.indicators.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.code} · {getDomainLabel(ind.domain)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Soal *</label>
                  <select
                    value={pool}
                    onChange={(e) => setPool(e.target.value as QuestionPool)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    <option value="asesmen">Asesmen Diagnostik / Pretest</option>
                    <option value="latihan">Latihan Adaptif (Misi)</option>
                    <option value="posttest">Posttest</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Level Bloom</label>
                  <select
                    value={bloom}
                    onChange={(e) => setBloom(e.target.value as BloomLevel)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    <option value="C1">C1 · Mengingat</option>
                    <option value="C2">C2 · Memahami</option>
                    <option value="C3">C3 · Menerapkan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kesulitan</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    <option value="mudah">Mudah</option>
                    <option value="sedang">Sedang</option>
                    <option value="sulit">Sulit</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Diagram Topologi</label>
                  <select
                    value={stimulusDiagram}
                    onChange={(e) => setStimulusDiagram(e.target.value as DiagramPreset)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-700 focus:outline-none"
                  >
                    <option value="none">Tanpa diagram</option>
                    <option value="subnet_gateway">Default Gateway</option>
                    <option value="dual_lan">Dua LAN (R1–R2)</option>
                    <option value="triangle_static">Segitiga Statis</option>
                    <option value="dynamic_ospf">Cost OSPF (R1–R4)</option>
                    <option value="dual_subnet_photo">Ilustrasi Dua Subnet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Stimulus Teks (Konteks / Kasus Jaringan)
                </label>
                <textarea
                  rows={2}
                  value={stimulusText}
                  onChange={(e) => setStimulusText(e.target.value)}
                  placeholder="Tuliskan bacaan teknis atau kasus alamat IP..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-700">Tabel Stimulus Opsional</p>
                  <span className="text-[11px] text-slate-500">Pisahkan kolom dengan tanda |</span>
                </div>
                <input
                  type="text"
                  value={tableTitle}
                  onChange={(e) => setTableTitle(e.target.value)}
                  placeholder="Judul tabel (misal: Tabel Routing R1)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-blue-700 focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={tableRaw}
                  onChange={(e) => setTableRaw(e.target.value)}
                  placeholder={'Kode | Network | Next-Hop\nS | 192.168.20.0/24 | 10.0.0.2'}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unggah Gambar Topologi (Opsional, PNG/JPG/WebP maks. 400 KB)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih Berkas</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {stimulusImage && (
                    <button
                      type="button"
                      onClick={() => setStimulusImage(null)}
                      className="text-xs font-medium text-red-700 hover:underline"
                    >
                      Hapus gambar
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pertanyaan <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Tuliskan inti pertanyaan pilihan ganda..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Opsi Jawaban & Kunci Benar <span className="text-red-600">*</span>
                </p>
                {OPTION_KEYS.map((k) => (
                  <div key={k} className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 w-14 shrink-0 cursor-pointer text-xs font-semibold text-slate-700">
                      <input
                        type="radio"
                        name="correct-option"
                        checked={correctOption === k}
                        onChange={() => setCorrectOption(k)}
                        className="accent-emerald-700"
                      />
                      <span className="font-mono">{k}</span>
                    </label>
                    <input
                      type="text"
                      value={options[k]}
                      onChange={(e) => setOptions({ ...options, [k]: e.target.value })}
                      placeholder={`Isi opsi jawaban ${k}`}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Penjelasan Konsep (Umpan Balik Otomatis)
                </label>
                <textarea
                  rows={2}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Jelaskan mengapa kunci jawaban tersebut benar..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded-lg">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
                  Simpan Soal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
