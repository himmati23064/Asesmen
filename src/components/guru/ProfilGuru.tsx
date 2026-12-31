import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Eye,
  EyeOff,
  FileText,
  IdCard,
  KeyRound,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatIndonesianDate, isSafeImageSrc } from '../../utils/security';
import { swalConfirm, swalError, swalSuccess } from '../../utils/swal';

const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024; // 1.5 MB
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

type ProfileTab = 'biodata' | 'keamanan';

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: '', score: 0, color: 'bg-slate-200' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: 'Lemah', score: 1, color: 'bg-red-500' };
  if (score === 2) return { label: 'Cukup', score: 2, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Baik', score: 3, color: 'bg-blue-500' };
  return { label: 'Kuat', score: 4, color: 'bg-emerald-500' };
}

export function ProfilGuru() {
  const { db, currentUser, updateGuruProfile, changeOwnPassword } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<ProfileTab>('biodata');

  const [form, setForm] = useState({
    name: '',
    username: '',
    nip: '',
    email: '',
    phone: '',
    school_name: 'SMKN 1 Pogalan',
    subject: 'Konfigurasi Perangkat Jaringan · XI TKJ',
    bio: '',
    avatar_url: null as string | null,
  });
  const [profileError, setProfileError] = useState<string | null>(null);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setForm({
      name: currentUser.name || '',
      username: currentUser.username || '',
      nip: currentUser.nip || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      school_name: currentUser.school_name || 'SMKN 1 Pogalan',
      subject: currentUser.subject || 'Konfigurasi Perangkat Jaringan · XI TKJ',
      bio: currentUser.bio || '',
      avatar_url: isSafeImageSrc(currentUser.avatar_url) ? currentUser.avatar_url! : null,
    });
  }, [currentUser]);

  const stats = useMemo(() => {
    const activeStudents = db.users.filter((u) => u.role === 'siswa' && u.is_active).length;
    const activeQuestions = db.questions.filter((q) => !q.is_archived).length;
    const totalAssessments = db.assessments.length;
    const publishedMissions = db.missions.filter((m) => m.status === 'published').length;
    return { activeStudents, activeQuestions, totalAssessments, publishedMissions };
  }, [db.users, db.questions, db.assessments, db.missions]);

  if (!currentUser || currentUser.role !== 'guru') return null;

  const isDirty =
    form.name !== (currentUser.name || '') ||
    form.username !== (currentUser.username || '') ||
    form.nip !== (currentUser.nip || '') ||
    form.email !== (currentUser.email || '') ||
    form.phone !== (currentUser.phone || '') ||
    form.school_name !== (currentUser.school_name || 'SMKN 1 Pogalan') ||
    form.subject !== (currentUser.subject || 'Konfigurasi Perangkat Jaringan · XI TKJ') ||
    form.bio !== (currentUser.bio || '') ||
    form.avatar_url !== (isSafeImageSrc(currentUser.avatar_url) ? currentUser.avatar_url! : null);

  const initials = (form.name || currentUser.name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const handleResetForm = () => {
    setForm({
      name: currentUser.name || '',
      username: currentUser.username || '',
      nip: currentUser.nip || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      school_name: currentUser.school_name || 'SMKN 1 Pogalan',
      subject: currentUser.subject || 'Konfigurasi Perangkat Jaringan · XI TKJ',
      bio: currentUser.bio || '',
      avatar_url: isSafeImageSrc(currentUser.avatar_url) ? currentUser.avatar_url! : null,
    });
    setProfileError(null);
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      swalError(
        'Format Tidak Didukung',
        'Pilih gambar berformat PNG, JPG, atau WebP untuk foto profil.'
      );
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      swalError(
        'Ukuran Terlalu Besar',
        'Ukuran foto profil maksimal 1,5 MB agar aplikasi tetap ringan.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result && isSafeImageSrc(result)) {
        setForm((prev) => ({ ...prev, avatar_url: result }));
        setProfileError(null);
      } else {
        swalError('Gagal Memuat Foto', 'File gambar tidak dapat dibaca. Silakan coba gambar lain.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = async () => {
    if (!form.avatar_url) return;
    const ok = await swalConfirm({
      title: 'Hapus foto profil?',
      text: 'Avatar akan kembali menampilkan inisial nama Anda setelah perubahan disimpan.',
      confirmText: 'Ya, Hapus',
      tone: 'warning',
      icon: 'question',
    });
    if (ok) {
      setForm((prev) => ({ ...prev, avatar_url: null }));
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const res = updateGuruProfile({
      name: form.name,
      username: form.username,
      nip: form.nip,
      email: form.email,
      phone: form.phone,
      school_name: form.school_name,
      subject: form.subject,
      bio: form.bio,
      avatar_url: form.avatar_url,
    });
    if (!res.ok) {
      setProfileError(res.error || 'Gagal menyimpan profil.');
      return;
    }
    await swalSuccess(
      'Profil Tersimpan!',
      `Data profil ${form.name.trim()} sudah diperbarui di sistem.`
    );
  };

  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);

    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
      setPwError('Seluruh kolom kata sandi wajib diisi.');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    const ok = await swalConfirm({
      title: 'Perbarui kata sandi?',
      text: 'Pastikan Anda mengingat kata sandi baru untuk masuk ke akun guru pada sesi berikutnya.',
      confirmText: 'Ya, Perbarui',
      tone: 'primary',
      icon: 'question',
    });
    if (!ok) return;

    const res = changeOwnPassword(pwForm);
    if (!res.ok) {
      setPwError(res.error || 'Gagal memperbarui kata sandi.');
      return;
    }

    setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    await swalSuccess(
      'Kata Sandi Diperbarui!',
      'Keamanan akun Anda telah diperbarui. Gunakan kata sandi baru saat login berikutnya.'
    );
  };

  const strength = getPasswordStrength(pwForm.newPassword);

  return (
    <div className="space-y-6">
      {/* Hero Profile Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 sm:p-8 text-white shadow-lg shadow-indigo-600/15">
        <div
          className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 w-72 h-72 rounded-full bg-sky-300/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
          {/* Avatar + Upload */}
          <div className="relative shrink-0 w-fit">
            {form.avatar_url ? (
              <img
                src={form.avatar_url}
                alt={`Foto profil ${form.name || currentUser.name}`}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white/40 shadow-md bg-white/10"
              />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center font-display text-3xl sm:text-4xl font-extrabold text-white shadow-md">
                {initials || 'GR'}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Ubah foto profil"
              aria-label="Ubah foto profil"
              className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-white text-indigo-700 shadow-md hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
              Profil Guru Pengampu
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 truncate">
              {form.name || currentUser.name}
            </h2>
            <p className="text-sm text-blue-100 mt-1">
              {form.subject || 'Konfigurasi Perangkat Jaringan · XI TKJ'}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-blue-100/95">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {form.school_name || 'SMKN 1 Pogalan'}
              </span>
              {form.nip && (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <IdCard className="w-3.5 h-3.5" />
                  NIP {form.nip}
                </span>
              )}
              {form.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {form.email}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                Bergabung {formatIndonesianDate(currentUser.created_at)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white border border-white/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              Ganti Foto
            </button>
            {form.avatar_url && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-xs font-semibold text-white border border-red-200/30 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Foto
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Quick Teaching Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-bold text-slate-900">
              {stats.activeStudents}
            </p>
            <p className="text-xs text-slate-500">Siswa Aktif</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-bold text-slate-900">
              {stats.activeQuestions}
            </p>
            <p className="text-xs text-slate-500">Bank Soal Aktif</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-bold text-slate-900">
              {stats.totalAssessments}
            </p>
            <p className="text-xs text-slate-500">Paket Asesmen</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-bold text-slate-900">
              {stats.publishedMissions}
            </p>
            <p className="text-xs text-slate-500">Misi Terpublikasi</p>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('biodata')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'biodata'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Informasi Profil</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('keamanan')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'keamanan'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Kata Sandi & Keamanan</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'biodata' ? (
        <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ubah Informasi Profil
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbarui identitas guru yang tampil di panel samping, header, dan administrasi aplikasi.
              </p>
            </div>
            {isDirty && (
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg w-fit">
                Ada perubahan belum disimpan
              </span>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 space-y-5">
            {profileError && (
              <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
                <AlertCircle className="w-4.5 h-4.5 text-red-600 shrink-0 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="guru-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nama Lengkap & Gelar *
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="guru-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Contoh: Himmati Muyassaroh, S.Pd."
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="guru-username"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Username Login *
                </label>
                <div className="relative">
                  <span className="text-slate-400 font-mono text-sm absolute left-3.5 top-1/2 -translate-y-1/2">
                    @
                  </span>
                  <input
                    id="guru-username"
                    type="text"
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value.toLowerCase().replace(/\s+/g, '') })
                    }
                    placeholder="guru"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  3–32 karakter: huruf kecil, angka, titik, garis bawah, atau strip.
                </p>
              </div>

              <div>
                <label
                  htmlFor="guru-nip"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  NIP / NUPTK
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="guru-nip"
                    type="text"
                    value={form.nip}
                    onChange={(e) => setForm({ ...form, nip: e.target.value })}
                    placeholder="Opsional, mis. 19980412 202401 2 001"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="guru-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="guru-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="nama@sekolah.sch.id"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="guru-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  No. Telepon / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="guru-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="guru-school"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Asal Sekolah / Instansi
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="guru-school"
                    type="text"
                    value={form.school_name}
                    onChange={(e) => setForm({ ...form, school_name: e.target.value })}
                    placeholder="SMKN 1 Pogalan"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="guru-subject"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Mata Pelajaran / Jabatan Pengampu
              </label>
              <div className="relative">
                <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="guru-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Konfigurasi Perangkat Jaringan · XI TKJ"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="guru-bio"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Bio / Catatan Singkat
              </label>
              <textarea
                id="guru-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tuliskan catatan singkat mengenai pembelajaran routing kelas XI TKJ..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleResetForm}
                disabled={!isDirty}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Perubahan
              </button>
              <button
                type="submit"
                disabled={!isDirty}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Profil
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden max-w-2xl">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ubah Kata Sandi Akun
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Kata sandi disimpan dalam bentuk hash terenkripsi di penyimpanan lokal peramban.
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePassword} className="p-6 space-y-5">
            {pwError && (
              <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
                <AlertCircle className="w-4.5 h-4.5 text-red-600 shrink-0 mt-0.5" />
                <span>{pwError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="pw-current"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kata Sandi Saat Ini *
              </label>
              <div className="relative">
                <input
                  id="pw-current"
                  type={showCurrent ? 'text' : 'password'}
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi lama"
                  className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((s) => !s)}
                  aria-label={showCurrent ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="pw-new"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kata Sandi Baru *
              </label>
              <div className="relative">
                <input
                  id="pw-new"
                  type={showNew ? 'text' : 'password'}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((s) => !s)}
                  aria-label={showNew ? 'Sembunyikan kata sandi baru' : 'Lihat kata sandi baru'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {pwForm.newPassword && (
                <div className="mt-2">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1.5 rounded-full transition-colors ${
                          lvl <= strength.score ? strength.color : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Kekuatan kata sandi:{' '}
                    <span className="font-semibold text-slate-700">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="pw-confirm"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Konfirmasi Kata Sandi Baru *
              </label>
              <div className="relative">
                <input
                  id="pw-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  autoComplete="new-password"
                  placeholder="Ulangi kata sandi baru"
                  className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  aria-label={showConfirm ? 'Sembunyikan konfirmasi' : 'Lihat konfirmasi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
                <p className="text-[11px] text-red-600 mt-1">Konfirmasi belum cocok.</p>
              )}
            </div>

            <div className="rounded-xl bg-blue-50/80 border border-blue-200/70 px-4 py-3 text-xs text-blue-900 leading-relaxed">
              Tips keamanan: gunakan kombinasi huruf besar, huruf kecil, dan angka agar akun guru
              pengelola bank soal serta nilai siswa tetap aman.
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                Perbarui Kata Sandi
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
