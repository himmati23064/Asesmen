import { FormEvent, useState } from 'react';
import { ArrowRight, BookOpenCheck, Eye, EyeOff, Network, Rocket, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { swalError } from '../utils/swal';

const HERO_IMG = '/src/assets/images/login_hero_network_lab_1798687507254.jpg';

export function LoginView() {
  const { login } = useApp();
  const [usernameOrNis, setUsernameOrNis] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = login(usernameOrNis, password);
    if (!res.ok) {
      swalError('Gagal Masuk', res.error || 'Username atau kata sandi tidak sesuai.', 'Coba Lagi');
    }
  };

  const quickFill = (u: string, p: string) => {
    setUsernameOrNis(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex flex-col lg:flex-row">
      {/* Left Visual Hero */}
      <div className="relative lg:w-[53%] min-h-[280px] lg:min-h-screen overflow-hidden bg-indigo-950 flex flex-col justify-between">
        {!imgFailed ? (
          <img
            src={HERO_IMG}
            alt="Laboratorium jaringan komputer dan rak server SMKN 1 Pogalan"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover scale-[1.01]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-blue-900 to-teal-900 flex items-center justify-center">
            <Network className="w-28 h-28 text-blue-200/20" />
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-tr from-slate-950/92 via-indigo-950/65 to-blue-900/35"
          aria-hidden="true"
        />

        {/* Brand mark */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center gap-3 text-white">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-indigo-900/40 flex items-center justify-center shrink-0">
            <Network className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            Routing Diag
          </span>
        </div>

        {/* Bottom hero message */}
        <div className="relative z-10 p-6 sm:p-10 max-w-xl">
          <p className="text-xs font-semibold text-sky-300 tracking-wide mb-3">
            SMKN 1 Pogalan · Kelas XI TKJ · Fase F
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.14] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Uji & Kuasai Routing Lewat Misi Interaktif
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-200 mt-4 leading-relaxed max-w-lg">
            Pahami pengalamatan IPv4, subnetting, tabel routing, hingga routing statis & dinamis
            melalui asesmen diagnostik, umpan balik instan, misi adaptif, dan posttest.
          </p>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-8 pt-6 border-t border-white/15">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-sky-300">
                <Target className="w-4 h-4 shrink-0" />
                <span className="font-mono tabular-nums text-base sm:text-lg font-bold text-white">
                  21
                </span>
              </div>
              <p className="text-xs text-slate-300">Indikator Terpetakan</p>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-emerald-300">
                <Rocket className="w-4 h-4 shrink-0" />
                <span className="font-mono tabular-nums text-base sm:text-lg font-bold text-white">
                  8 Misi
                </span>
              </div>
              <p className="text-xs text-slate-300">Latihan Adaptif</p>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-amber-300">
                <BookOpenCheck className="w-4 h-4 shrink-0" />
                <span className="font-mono tabular-nums text-base sm:text-lg font-bold text-white">
                  25 · 20
                </span>
              </div>
              <p className="text-xs text-slate-300">Pretest & Posttest</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-sm p-7 sm:p-9">
          <div className="mb-7">
            <h2 className="font-display text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight">
              Selamat Datang!
            </h2>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              Masuk dengan username atau NIS/NISN kelas XI TKJ untuk mulai belajar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-username"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Username atau NIS/NISN
              </label>
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                value={usernameOrNis}
                onChange={(e) => setUsernameOrNis(e.target.value)}
                placeholder="Contoh: guru atau 23050974001"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15 transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-4 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-800 rounded-lg transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm px-4 py-3 shadow-sm shadow-blue-600/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
            >
              <span>Masuk Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick fill demo accounts */}
          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-600 mb-3">
              Akun demo cepat (klik untuk mengisi)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickFill('guru', 'guru123')}
                className="text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/60 px-3 py-2.5 transition-all cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-900">Guru Pengampu</p>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">guru / guru123</p>
              </button>
              <button
                type="button"
                onClick={() => quickFill('siswa01', 'siswa123')}
                className="text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/60 px-3 py-2.5 transition-all cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-900">Siswa · Sudah Tes</p>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">siswa01 / siswa123</p>
              </button>
              <button
                type="button"
                onClick={() => quickFill('siswa02', 'siswa123')}
                className="text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:border-teal-400 hover:bg-teal-50/60 px-3 py-2.5 transition-all cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-900">Siswa · Baru</p>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">siswa02 / siswa123</p>
              </button>
              <button
                type="button"
                onClick={() => quickFill('siswa06', 'siswa123')}
                className="text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:border-amber-400 hover:bg-amber-50/60 px-3 py-2.5 transition-all cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-900">Siswa · Nonaktif</p>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">siswa06 / siswa123</p>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-6 leading-relaxed text-center">
            Oleh Himmati Muyassaroh · S1 PTI Universitas Negeri Surabaya
          </p>
        </div>
      </div>
    </div>
  );
}
