import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  RotateCcw,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GuruRoute, SiswaRoute } from '../types';
import { isSafeImageSrc } from '../utils/security';
import { swalConfirm } from '../utils/swal';

interface NavItem<T extends string> {
  key: T;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const GURU_NAV: Array<NavItem<GuruRoute>> = [
  { key: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { key: 'siswa', label: 'Siswa', icon: Users },
  { key: 'kurikulum', label: 'CP, TP & Indikator', icon: BookOpen },
  { key: 'bank_soal', label: 'Bank Soal', icon: FileText },
  { key: 'asesmen', label: 'Paket Asesmen', icon: ClipboardCheck },
  { key: 'posttest', label: 'Kelola Posttest', icon: Award },
  { key: 'misi', label: 'Misi Adaptif', icon: Compass },
  { key: 'laporan', label: 'Laporan Kelas', icon: BarChart3 },
  { key: 'profil', label: 'Edit Profil', icon: UserCog },
];

const SISWA_NAV: Array<NavItem<SiswaRoute>> = [
  { key: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { key: 'hasil', label: 'Hasil & Peta Indikator', icon: BarChart3 },
  { key: 'misi_list', label: 'Misi Latihan', icon: Compass },
  { key: 'posttest', label: 'Posttest', icon: Award },
  { key: 'progres', label: 'Progres Belajar', icon: GraduationCap },
];

const GURU_TITLES: Record<GuruRoute, string> = {
  dashboard: 'Ringkasan Guru',
  siswa: 'Manajemen Siswa',
  kurikulum: 'CP, TP & Indikator',
  bank_soal: 'Bank Soal & Umpan Balik',
  asesmen: 'Paket Asesmen Diagnostik',
  posttest: 'Pengelolaan & Analisis Posttest',
  misi: 'Manajemen Misi Adaptif',
  laporan: 'Laporan Hasil & Ringkasan Kelas',
  profil: 'Profil & Keamanan Guru',
};

const SISWA_TITLES: Record<SiswaRoute, string> = {
  dashboard: 'Beranda Siswa',
  asesmen_runner: 'Pengerjaan Asesmen',
  posttest: 'Halaman Posttest',
  hasil: 'Hasil Asesmen & Peta Indikator',
  misi_list: 'Misi Latihan Adaptif',
  misi_runner: 'Pengerjaan Misi Latihan',
  progres: 'Progres Belajar',
};

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    guruRoute,
    siswaRoute,
    navigateGuru,
    navigateSiswa,
    logout,
    resetDemoDatabase,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) return null;

  const isGuru = currentUser.role === 'guru';
  const pageTitle = isGuru ? GURU_TITLES[guruRoute] : SISWA_TITLES[siswaRoute];
  const hideChromeForRunner =
    !isGuru && (siswaRoute === 'asesmen_runner' || siswaRoute === 'misi_runner');

  const handleLogoutClick = async () => {
    const ok = await swalConfirm({
      title: 'Keluar dari akun?',
      text: 'Sesi Anda akan diakhiri dengan aman. Jawaban sementara yang sudah dipilih tetap tersimpan.',
      confirmText: 'Ya, Keluar',
      cancelText: 'Tetap di Sini',
      tone: 'danger',
      icon: 'question',
    });
    if (ok) logout();
  };

  const handleResetClick = async () => {
    const ok = await swalConfirm({
      title: 'Pulihkan data awal?',
      text: 'Seluruh perubahan siswa, bank soal, asesmen, posttest, dan riwayat pengerjaan akan dikembalikan ke data awal penelitian.',
      confirmText: 'Ya, Pulihkan',
      cancelText: 'Batal',
      tone: 'warning',
      icon: 'warning',
    });
    if (ok) resetDemoDatabase();
  };

  const initials = currentUser.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (hideChromeForRunner) {
    return (
      <div className="min-h-screen bg-[#F3F6FB] flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shrink-0">
              <Network className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-base font-bold text-slate-900 whitespace-nowrap shrink-0">
              Routing Diag
            </span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-medium text-slate-600 truncate hidden sm:inline">
              {pageTitle}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-600 hidden md:inline whitespace-nowrap">
              {currentUser.name}
            </span>
            <button
              type="button"
              onClick={() =>
                navigateSiswa(siswaRoute === 'misi_runner' ? 'misi_list' : 'dashboard')
              }
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kembali
            </button>
          </div>
        </header>
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6">{children}</main>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-600/20 shrink-0">
            <Network className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-slate-900 tracking-tight whitespace-nowrap">
            Routing Diag
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu navigasi"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {isGuru ? (
        <button
          type="button"
          onClick={() => {
            navigateGuru('profil');
            setMobileOpen(false);
          }}
          title="Buka Edit Profil Guru"
          className="w-full px-4 py-4 border-b border-slate-100 flex items-center gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer group"
        >
          {isSafeImageSrc(currentUser.avatar_url) ? (
            <img
              src={currentUser.avatar_url!}
              alt={`Foto profil ${currentUser.name}`}
              className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-bold text-white shrink-0 bg-gradient-to-br from-indigo-600 to-blue-700">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
              {currentUser.name}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {currentUser.subject || 'Guru Pengampu XI TKJ'}
            </p>
          </div>
          <UserCog className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 transition-colors" />
        </button>
      ) : (
        <div className="px-4 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-bold text-white shrink-0 bg-gradient-to-br from-teal-500 to-blue-600">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {`${currentUser.class_name || 'XI TKJ'} · ${currentUser.nis_nisn || '-'}`}
            </p>
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Menu utama">
        {isGuru
          ? GURU_NAV.map((item) => {
              const Icon = item.icon;
              const active = guruRoute === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    navigateGuru(item.key);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })
          : SISWA_NAV.map((item) => {
              const Icon = item.icon;
              const active = siswaRoute === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    navigateSiswa(item.key);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-1">
        {isGuru && (
          <button
            type="button"
            onClick={handleResetClick}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-amber-50 hover:text-amber-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Pulihkan Data Awal</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0 text-sm">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                {isGuru ? 'Panel Guru' : 'Portal Siswa'}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-bold text-slate-900 text-base sm:text-xl tracking-tight truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-500 hidden md:inline whitespace-nowrap">
              {currentUser.school_name || 'SMKN 1 Pogalan'}
            </span>
            <button
              type="button"
              onClick={handleLogoutClick}
              className="lg:hidden px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl whitespace-nowrap shrink-0"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
