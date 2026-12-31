import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { LoginView } from './components/LoginView';
import { AsesmenManager } from './components/guru/AsesmenManager';
import { BankSoalManager } from './components/guru/BankSoalManager';
import { GuruDashboard } from './components/guru/GuruDashboard';
import { KurikulumManager } from './components/guru/KurikulumManager';
import { LaporanGuru } from './components/guru/LaporanGuru';
import { MisiManager } from './components/guru/MisiManager';
import { PosttestManager } from './components/guru/PosttestManager';
import { ProfilGuru } from './components/guru/ProfilGuru';
import { SiswaManager } from './components/guru/SiswaManager';
import { AsesmenRunner } from './components/siswa/AsesmenRunner';
import { HasilAsesmen } from './components/siswa/HasilAsesmen';
import { MisiList } from './components/siswa/MisiList';
import { MisiRunner } from './components/siswa/MisiRunner';
import { PosttestPage } from './components/siswa/PosttestPage';
import { ProgresSiswa } from './components/siswa/ProgresSiswa';
import { SiswaDashboard } from './components/siswa/SiswaDashboard';
import { AppProvider, useApp } from './context/AppContext';
import { swalError } from './utils/swal';

function RoutingDiagShell() {
  const { currentUser, guruRoute, siswaRoute, navigateGuru, navigateSiswa } = useApp();

  // Keep hash URL synced and enforce RBAC guard with SweetAlert2 popup when accessing unauthorized route (TC03)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (!hash || !currentUser) return;
      if (hash.startsWith('guru') && currentUser.role !== 'guru') {
        swalError(
          'Akses Ditolak',
          'Menu khusus guru tidak dapat diakses oleh akun siswa. Anda dikembalikan ke Beranda Siswa.',
          'Kembali ke Beranda'
        );
        window.location.hash = '#/siswa/dashboard';
        navigateSiswa('dashboard');
      } else if (hash.startsWith('siswa') && currentUser.role !== 'siswa') {
        window.location.hash = '#/guru/dashboard';
        navigateGuru('dashboard');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser, navigateGuru, navigateSiswa]);

  useEffect(() => {
    if (!currentUser) {
      if (window.location.hash !== '#/login') {
        window.history.replaceState(null, '', '#/login');
      }
      return;
    }
    const targetHash =
      currentUser.role === 'guru' ? `#/guru/${guruRoute}` : `#/siswa/${siswaRoute}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [currentUser, guruRoute, siswaRoute]);

  if (!currentUser) {
    return <LoginView />;
  }

  return (
    <Layout>
      {currentUser.role === 'guru' ? (
        <>
          {guruRoute === 'dashboard' && <GuruDashboard />}
          {guruRoute === 'siswa' && <SiswaManager />}
          {guruRoute === 'kurikulum' && <KurikulumManager />}
          {guruRoute === 'bank_soal' && <BankSoalManager />}
          {guruRoute === 'asesmen' && <AsesmenManager />}
          {guruRoute === 'posttest' && <PosttestManager />}
          {guruRoute === 'misi' && <MisiManager />}
          {guruRoute === 'laporan' && <LaporanGuru />}
          {guruRoute === 'profil' && <ProfilGuru />}
        </>
      ) : (
        <>
          {siswaRoute === 'dashboard' && <SiswaDashboard />}
          {siswaRoute === 'asesmen_runner' && <AsesmenRunner />}
          {siswaRoute === 'posttest' && <PosttestPage />}
          {siswaRoute === 'hasil' && <HasilAsesmen />}
          {siswaRoute === 'misi_list' && <MisiList />}
          {siswaRoute === 'misi_runner' && <MisiRunner />}
          {siswaRoute === 'progres' && <ProgresSiswa />}
        </>
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RoutingDiagShell />
    </AppProvider>
  );
}
