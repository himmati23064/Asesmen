import { FormEvent, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileEdit,
  Globe,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OptionKey, Question } from '../../types';
import { calculateNGain, getDomainLabel } from '../../utils/scoring';
import { formatIndonesianDate, safeCsvCell } from '../../utils/security';
import { swalConfirm, swalError, swalSuccess } from '../../utils/swal';
import { StimulusBlock } from '../StimulusBlock';

const OPTION_KEYS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

export function PosttestManager() {
  const { db, upsertAssessment, setAssessmentStatus, pushToast } = useApp();
  const [tab, setTab] = useState<'analisis' | 'soal'>('analisis');
  const [classFilter, setClassFilter] = useState<'all' | 'XI TKJ 1' | 'XI TKJ 2'>('all');
  const [previewQ, setPreviewQ] = useState<Question | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [addQuestionOpen, setAddQuestionOpen] = useState(false);

  const posttest = useMemo(
    () => db.assessments.find((a) => a.type === 'posttest') || null,
    [db.assessments]
  );

  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [startAt, setStartAt] = useState('2026-01-01');
  const [endAt, setEndAt] = useState('2028-12-31');
  const [durationMinutes, setDurationMinutes] = useState(40);

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);
  const qMap = useMemo(() => new Map(db.questions.map((q) => [q.id, q])), [db.questions]);

  const orderedItems = useMemo(() => {
    if (!posttest) return [];
    return db.assessment_questions
      .filter((aq) => aq.assessment_id === posttest.id)
      .sort((a, b) => a.order_number - b.order_number);
  }, [db.assessment_questions, posttest]);

  const litCount = useMemo(
    () =>
      orderedItems.filter((it) => {
        const q = qMap.get(it.question_id);
        return q && indMap.get(q.indicator_id)?.domain === 'literasi_membaca';
      }).length,
    [orderedItems, qMap, indMap]
  );
  const numCount = orderedItems.length - litCount;

  const studentComparison = useMemo(() => {
    const preIds = new Set(db.assessments.filter((a) => a.type === 'diagnostik').map((a) => a.id));
    return db.users
      .filter((u) => u.role === 'siswa')
      .filter((u) => (classFilter === 'all' ? true : u.class_name === classFilter))
      .map((student) => {
        const submitted = db.assessment_attempts
          .filter((a) => a.user_id === student.id && a.status === 'submitted')
          .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));
        const pre = submitted.find((a) => preIds.has(a.assessment_id)) || null;
        const post = posttest
          ? submitted.find((a) => a.assessment_id === posttest.id) || null
          : null;
        const ngain = calculateNGain(pre?.total_score ?? null, post?.total_score ?? null);
        return { student, pre, post, ngain };
      })
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [db, posttest, classFilter]);

  const summary = useMemo(() => {
    const withPost = studentComparison.filter((r) => r.post !== null);
    const withBoth = studentComparison.filter((r) => r.pre !== null && r.post !== null);
    const withPre = studentComparison.filter((r) => r.pre !== null);

    const avgPre =
      withPre.length > 0
        ? Math.round((withPre.reduce((s, r) => s + (r.pre?.total_score || 0), 0) / withPre.length) * 10) / 10
        : 0;
    const avgPost =
      withPost.length > 0
        ? Math.round((withPost.reduce((s, r) => s + (r.post?.total_score || 0), 0) / withPost.length) * 10) / 10
        : null;
    const avgNGain =
      withBoth.length > 0
        ? Math.round((withBoth.reduce((s, r) => s + (r.ngain.value ?? 0), 0) / withBoth.length) * 100) / 100
        : null;

    const chartData = studentComparison
      .filter((r) => r.pre !== null || r.post !== null)
      .map((r) => ({
        nama: r.student.name.split(' ')[0],
        Pretest: r.pre?.total_score ?? 0,
        Posttest: r.post?.total_score ?? 0,
      }));

    return {
      totalStudents: studentComparison.length,
      postCompleted: withPost.length,
      avgPre,
      avgPost,
      avgNGain,
      chartData,
    };
  }, [studentComparison]);

  const handleTogglePublish = async () => {
    if (!posttest) return;
    const nextStatus = posttest.status === 'published' ? 'draft' : 'published';
    const ok = await swalConfirm({
      title:
        nextStatus === 'published'
          ? 'Publikasikan Posttest Sekarang?'
          : 'Kembalikan Posttest ke Draft?',
      text:
        nextStatus === 'published'
          ? 'Siswa kelas XI TKJ 1 & XI TKJ 2 akan langsung melihat dan dapat mengerjakan Posttest sesuai periode aktif.'
          : 'Posttest akan disembunyikan sementara dari siswa sampai dipublikasikan kembali.',
      confirmText: nextStatus === 'published' ? 'Ya, Publikasikan' : 'Ya, Jadikan Draft',
      tone: nextStatus === 'published' ? 'success' : 'warning',
      icon: nextStatus === 'published' ? 'question' : 'warning',
    });
    if (ok) {
      setAssessmentStatus(posttest.id, nextStatus);
      swalSuccess(
        nextStatus === 'published' ? 'Posttest Dipublikasikan!' : 'Posttest Disimpan sebagai Draft',
        nextStatus === 'published'
          ? 'Sekarang siswa dapat membuka menu Posttest dan mengerjakannya.'
          : 'Siswa tidak dapat memulai Posttest hingga dibuka kembali.'
      );
    }
  };

  const openConfigModal = () => {
    if (!posttest) return;
    setTitle(posttest.title);
    setInstructions(posttest.instructions);
    setStartAt(posttest.start_at.slice(0, 10));
    setEndAt(posttest.end_at.slice(0, 10));
    setDurationMinutes(posttest.duration_minutes);
    setConfigOpen(true);
  };

  const saveConfig = (e: FormEvent) => {
    e.preventDefault();
    if (!posttest) return;
    if (!title.trim()) {
      swalError('Validasi Gagal', 'Judul paket posttest wajib diisi.');
      return;
    }
    if (new Date(endAt).getTime() < new Date(startAt).getTime()) {
      swalError('Validasi Gagal', 'Tanggal selesai tidak boleh mendahului tanggal mulai.');
      return;
    }
    upsertAssessment(
      {
        ...posttest,
        title: title.trim(),
        instructions: instructions.trim(),
        start_at: `${startAt}T00:00:00.000Z`,
        end_at: `${endAt}T23:59:59.000Z`,
        duration_minutes: Math.max(5, Number(durationMinutes) || 40),
      },
      orderedItems.map((it) => ({
        question_id: it.question_id,
        order_number: it.order_number,
        is_paired_ngain: it.is_paired_ngain,
      }))
    );
    setConfigOpen(false);
    swalSuccess('Pengaturan Tersimpan', 'Konfigurasi paket Posttest berhasil diperbarui.');
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    if (!posttest) return;
    const target = idx + dir;
    if (target < 0 || target >= orderedItems.length) return;
    const copy = [...orderedItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    upsertAssessment(
      posttest,
      copy.map((it, i) => ({
        question_id: it.question_id,
        order_number: i + 1,
        is_paired_ngain: it.is_paired_ngain,
      }))
    );
  };

  const togglePaired = (qId: string) => {
    if (!posttest) return;
    upsertAssessment(
      posttest,
      orderedItems.map((it, i) => ({
        question_id: it.question_id,
        order_number: i + 1,
        is_paired_ngain: it.question_id === qId ? !it.is_paired_ngain : it.is_paired_ngain,
      }))
    );
  };

  const removeQuestionFromPosttest = async (qId: string) => {
    if (!posttest) return;
    const ok = await swalConfirm({
      title: 'Keluarkan soal dari Posttest?',
      text: 'Soal tidak akan terhapus dari Bank Soal, hanya dilepas dari paket Posttest.',
      confirmText: 'Ya, Keluarkan',
      tone: 'danger',
      icon: 'warning',
    });
    if (!ok) return;
    const filtered = orderedItems.filter((it) => it.question_id !== qId);
    upsertAssessment(
      posttest,
      filtered.map((it, i) => ({
        question_id: it.question_id,
        order_number: i + 1,
        is_paired_ngain: it.is_paired_ngain,
      }))
    );
  };

  const addQuestionToPosttest = (qId: string) => {
    if (!posttest) return;
    if (orderedItems.some((it) => it.question_id === qId)) {
      pushToast('info', 'Soal sudah ada di dalam paket Posttest');
      return;
    }
    const next = [
      ...orderedItems.map((it, i) => ({
        question_id: it.question_id,
        order_number: i + 1,
        is_paired_ngain: it.is_paired_ngain,
      })),
      { question_id: qId, order_number: orderedItems.length + 1, is_paired_ngain: true },
    ];
    upsertAssessment(posttest, next);
    setAddQuestionOpen(false);
  };

  const handleExportNGainCsv = () => {
    const header = [
      'NIS/NISN',
      'Nama Siswa',
      'Kelas',
      'Pretest Total',
      'Pretest Literasi',
      'Pretest Numerasi',
      'Posttest Total',
      'Posttest Literasi',
      'Posttest Numerasi',
      'Selisih Skor',
      'N-Gain',
      'Kategori N-Gain',
    ];
    const body = studentComparison.map((r) => [
      r.student.nis_nisn || '',
      r.student.name,
      r.student.class_name || '',
      r.pre?.total_score ?? '',
      r.pre?.literacy_score ?? '',
      r.pre?.numeracy_score ?? '',
      r.post?.total_score ?? '',
      r.post?.literacy_score ?? '',
      r.post?.numeracy_score ?? '',
      r.pre && r.post ? Math.round((r.post.total_score - r.pre.total_score) * 10) / 10 : '',
      r.ngain.value ?? '',
      r.ngain.category,
    ]);
    const csv = [header, ...body].map((row) => row.map(safeCsvCell).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-posttest-ngain-${classFilter === 'all' ? 'semua' : classFilter.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    swalSuccess('Ekspor CSV Berhasil', 'Data perbandingan Pretest, Posttest, dan N-Gain siap diolah di Excel / SPSS.');
  };

  if (!posttest) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-600">
        Belum ada paket bertipe Posttest. Buat paket baru di menu Paket Asesmen.
      </div>
    );
  }

  const availableToAdd = db.questions.filter(
    (q) => !q.is_archived && !orderedItems.some((it) => it.question_id === q.id)
  );

  return (
    <div className="space-y-6">
      {/* Control Banner */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {posttest.status === 'published' ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Dipublikasikan untuk Siswa
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                <FileEdit className="w-3.5 h-3.5" />
                Draft (Belum Tampil di Siswa)
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {formatIndonesianDate(posttest.start_at)} – {formatIndonesianDate(posttest.end_at)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{posttest.duration_minutes} menit</span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">{posttest.title}</h2>
          <p className="text-xs font-mono tabular-nums text-slate-600">
            {orderedItems.length} butir soal · Literasi {litCount} · Numerasi {numCount} ·{' '}
            {orderedItems.filter((i) => i.is_paired_ngain).length} berpasangan N-Gain
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openConfigModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl whitespace-nowrap cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Atur Jadwal & Instruksi</span>
          </button>
          <button
            type="button"
            onClick={handleTogglePublish}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer ${
              posttest.status === 'published'
                ? 'text-amber-900 bg-amber-100 hover:bg-amber-200'
                : 'text-white bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{posttest.status === 'published' ? 'Jadikan Draft' : 'Publikasikan Posttest'}</span>
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setTab('analisis')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              tab === 'analisis' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hasil & Analisis N-Gain
          </button>
          <button
            type="button"
            onClick={() => setTab('soal')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              tab === 'soal' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Susunan Soal Posttest ({orderedItems.length})
          </button>
        </div>

        {tab === 'analisis' ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
              {(['all', 'XI TKJ 1', 'XI TKJ 2'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setClassFilter(cls)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                    classFilter === cls ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {cls === 'all' ? 'Semua' : cls}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExportNGainCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor N-Gain CSV</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddQuestionOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Soal ke Posttest</span>
          </button>
        )}
      </div>

      {tab === 'analisis' ? (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Siswa Selesai Posttest</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
                {summary.postCompleted} / {summary.totalStudents}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Rata-Rata Pretest</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-slate-700 mt-1">
                {summary.avgPre}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Rata-Rata Posttest</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-blue-700 mt-1">
                {summary.avgPost !== null ? summary.avgPost : '-'}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Rata-Rata N-Gain</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-emerald-700 mt-1">
                {summary.avgNGain !== null ? summary.avgNGain : '-'}
              </p>
            </div>
          </div>

          {/* Chart */}
          {summary.chartData.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <h3 className="font-display text-base font-bold text-slate-900 mb-1">
                Grafik Pretest vs Posttest per Siswa
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Data akan terisi otomatis saat siswa menyelesaikan Posttest
              </p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.chartData} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="nama" tick={{ fill: '#475569', fontSize: 12 }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#CBD5E1', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Pretest" fill="#94A3B8" radius={[6, 6, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="Posttest" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-5 py-3">Siswa</th>
                    <th className="px-4 py-3 text-right">Pretest</th>
                    <th className="px-4 py-3 text-right">Posttest</th>
                    <th className="px-4 py-3 text-right">Literasi (Post)</th>
                    <th className="px-4 py-3 text-right">Numerasi (Post)</th>
                    <th className="px-4 py-3 text-right">N-Gain</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentComparison.map((r) => (
                    <tr key={r.student.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{r.student.name}</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {r.student.class_name} · {r.student.nis_nisn}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">
                        {r.pre ? r.pre.total_score : '-'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-blue-700">
                        {r.post ? r.post.total_score : '-'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">
                        {r.post ? r.post.literacy_score : '-'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">
                        {r.post ? r.post.numeracy_score : '-'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-xs">
                        {r.ngain.value !== null ? (
                          <span className="font-bold text-emerald-700">
                            {r.ngain.value} ({r.ngain.category})
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs whitespace-nowrap">
                        {r.post ? (
                          <span className="font-semibold text-emerald-700">Selesai</span>
                        ) : (
                          <span className="text-slate-400">Belum Mengerjakan</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3 w-14">No</th>
                  <th className="px-4 py-3">Indikator</th>
                  <th className="px-4 py-3">Pertanyaan</th>
                  <th className="px-4 py-3 text-center whitespace-nowrap">Pasangan N-Gain</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Urutan & Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orderedItems.map((it, idx) => {
                  const q = qMap.get(it.question_id);
                  if (!q) return null;
                  const ind = indMap.get(q.indicator_id);
                  return (
                    <tr key={it.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900">{ind?.code}</p>
                        <p className={`text-[11px] font-medium ${ind?.domain === 'literasi_membaca' ? 'text-blue-700' : 'text-teal-700'}`}>
                          {ind ? getDomainLabel(ind.domain) : '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 max-w-md">
                        <p className="text-slate-800 line-clamp-2">{q.question_text}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => togglePaired(it.question_id)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                            it.is_paired_ngain
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {it.is_paired_ngain ? 'Berpasangan' : 'Mandiri'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => setPreviewQ(q)} className="p-1.5 text-slate-500 hover:text-blue-700 rounded-lg hover:bg-blue-50">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button type="button" disabled={idx === 0} onClick={() => moveItem(idx, -1)} className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30">
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button type="button" disabled={idx === orderedItems.length - 1} onClick={() => moveItem(idx, 1)} className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30">
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => removeQuestionFromPosttest(it.question_id)} className="p-1.5 text-slate-500 hover:text-red-700 rounded-lg hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Config Modal */}
      {configOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">Atur Paket Posttest</h3>
              <button type="button" onClick={() => setConfigOpen(false)} className="p-1 text-slate-400 hover:text-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveConfig} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Posttest</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mulai</label>
                  <input type="date" value={startAt} onChange={(e) => setStartAt(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Selesai</label>
                  <input type="date" value={endAt} onChange={(e) => setEndAt(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Durasi (mnt)</label>
                  <input type="number" min={5} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Instruksi Siswa</label>
                <textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setConfigOpen(false)} className="px-4 py-2 text-sm font-semibold bg-slate-100 rounded-xl">Batal</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Simpan Pengaturan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Question Picker Modal */}
      {addQuestionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">Tambah Soal dari Bank Soal</h3>
              <button type="button" onClick={() => setAddQuestionOpen(false)} className="p-1 text-slate-400 hover:text-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {availableToAdd.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Seluruh soal aktif sudah masuk ke dalam paket Posttest.
                </div>
              ) : (
                availableToAdd.map((q) => {
                  const ind = indMap.get(q.indicator_id);
                  return (
                    <div key={q.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50">
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-semibold text-slate-900">
                          {ind?.code} · {q.pool} · {ind ? getDomainLabel(ind.domain) : ''}
                        </p>
                        <p className="text-sm text-slate-700 line-clamp-1 mt-0.5">{q.question_text}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addQuestionToPosttest(q.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shrink-0 cursor-pointer"
                      >
                        Tambahkan
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-slate-900">
                {indMap.get(previewQ.indicator_id)?.code} · Pratinjau Soal Posttest
              </span>
              <button type="button" onClick={() => setPreviewQ(null)} className="p-1 text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <StimulusBlock question={previewQ} />
              <p className="text-base font-semibold text-slate-900">{previewQ.question_text}</p>
              <div className="space-y-2">
                {OPTION_KEYS.map((k: OptionKey) => (
                  <div
                    key={k}
                    className={`rounded-xl border px-4 py-2.5 text-sm flex gap-3 ${
                      previewQ.correct_option === k
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="font-mono font-bold">{k}.</span>
                    <span>{previewQ.options[k]}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-blue-50/70 border border-blue-200 px-4 py-3 text-sm text-slate-800">
                <p className="text-xs font-bold text-blue-900 mb-1">Penjelasan Konsep</p>
                <p>{previewQ.explanation}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
