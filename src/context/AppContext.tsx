import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createInitialDatabase } from '../data/seed';
import {
  AppDatabase,
  Assessment,
  AssessmentAttempt,
  AssessmentQuestion,
  GuruRoute,
  Indicator,
  LearningObjective,
  Mission,
  MissionAnswer,
  MissionAttempt,
  MissionQuestion,
  OptionKey,
  Question,
  SiswaRoute,
  ToastMessage,
  ToastType,
  User,
} from '../types';
import { calculateAssessmentScoring, roundScore } from '../utils/scoring';
import { generateId, hashPassword, isSafeImageSrc, verifyPassword } from '../utils/security';
import { swalToast } from '../utils/swal';

const DB_STORAGE_KEY = 'routing_diag_db_v1';
const SESSION_STORAGE_KEY = 'routing_diag_session_uid_v1';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  db: AppDatabase;
  currentUser: User | null;
  guruRoute: GuruRoute;
  siswaRoute: SiswaRoute;
  activeAssessmentId: string | null;
  activeAttemptId: string | null;
  activeMissionId: string | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (type: ToastType, title: string, message?: string) => void;
  login: (usernameOrNis: string, password: string) => AuthResult;
  logout: () => void;
  navigateGuru: (route: GuruRoute) => void;
  navigateSiswa: (
    route: SiswaRoute,
    opts?: { assessmentId?: string; attemptId?: string; missionId?: string }
  ) => void;
  // Guru CRUD: Siswa
  addStudent: (payload: {
    name: string;
    username: string;
    nis_nisn: string;
    class_name: string;
    password: string;
  }) => { ok: boolean; error?: string };
  updateStudent: (
    id: string,
    payload: {
      name: string;
      username: string;
      nis_nisn: string;
      class_name: string;
      password?: string;
    }
  ) => { ok: boolean; error?: string };
  toggleStudentActive: (id: string) => void;
  // Guru: Profil & Kata Sandi Sendiri
  updateGuruProfile: (payload: {
    name: string;
    username: string;
    nip?: string;
    email?: string;
    phone?: string;
    school_name?: string;
    subject?: string;
    bio?: string;
    avatar_url?: string | null;
  }) => { ok: boolean; error?: string };
  changeOwnPassword: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => { ok: boolean; error?: string };
  // Guru CRUD: CP/TP & Indikator
  upsertLearningObjective: (payload: Omit<LearningObjective, 'id'> & { id?: string }) => void;
  deleteLearningObjective: (id: string) => { ok: boolean; error?: string };
  upsertIndicator: (payload: Omit<Indicator, 'id'> & { id?: string }) => void;
  deleteIndicator: (id: string) => { ok: boolean; error?: string };
  // Guru CRUD: Bank Soal
  upsertQuestion: (payload: Omit<Question, 'id'> & { id?: string }) => void;
  toggleArchiveQuestion: (id: string) => void;
  deleteQuestion: (id: string) => void;
  // Guru CRUD: Paket Asesmen
  upsertAssessment: (
    payload: Omit<Assessment, 'id'> & { id?: string },
    items: Array<{ question_id: string; order_number: number; is_paired_ngain: boolean }>
  ) => void;
  setAssessmentStatus: (id: string, status: 'draft' | 'published') => void;
  // Guru CRUD: Misi Adaptif
  upsertMission: (
    payload: Omit<Mission, 'id'> & { id?: string },
    items: Array<{ question_id: string; order_number: number; step_level: 'knowing' | 'applying' }>
  ) => void;
  setMissionStatus: (id: string, status: 'draft' | 'published') => void;
  // Siswa: Asesmen Runner
  startOrResumeAssessment: (assessmentId: string) => AssessmentAttempt;
  saveDraftAnswer: (attemptId: string, questionId: string, option: OptionKey) => void;
  submitAssessment: (attemptId: string) => AssessmentAttempt | null;
  // Siswa: Misi Runner
  startMissionAttempt: (missionId: string) => MissionAttempt;
  recordMissionAnswer: (
    missionAttemptId: string,
    questionId: string,
    selectedOption: OptionKey
  ) => { isCorrect: boolean; correctOption: OptionKey; explanation: string };
  completeMissionAttempt: (missionAttemptId: string, totalQuestions: number) => MissionAttempt | null;
  // Reset demo data
  resetDemoDatabase: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialDb(): AppDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDatabase;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  const seeded = createInitialDatabase();
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore quota error
  }
  return seeded;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<AppDatabase>(() => loadInitialDb());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [guruRoute, setGuruRoute] = useState<GuruRoute>('dashboard');
  const [siswaRoute, setSiswaRoute] = useState<SiswaRoute>('dashboard');
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const currentUser = db.users.find((u) => u.id === currentUserId) || null;

  useEffect(() => {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((type: ToastType, title: string, message?: string) => {
    swalToast(type, title, message);
  }, []);

  // FR-01: Login with username or NIS/NISN & active account check (TC01, TC02, TC06)
  const login = useCallback(
    (usernameOrNis: string, password: string): AuthResult => {
      const cleaned = usernameOrNis.trim().toLowerCase();
      if (!cleaned || !password) {
        return { ok: false, error: 'Username/NIS dan kata sandi wajib diisi.' };
      }

      const matched = db.users.find(
        (u) =>
          u.username.toLowerCase() === cleaned ||
          (u.nis_nisn !== null && u.nis_nisn.toLowerCase() === cleaned)
      );

      if (!matched || !verifyPassword(password, matched.password_hash)) {
        return {
          ok: false,
          error: 'Username/NIS atau kata sandi tidak sesuai. Silakan periksa kembali.',
        };
      }

      if (!matched.is_active) {
        return {
          ok: false,
          error: 'Akun Anda sedang dinonaktifkan oleh guru. Hubungi guru pengampu XI TKJ.',
        };
      }

      setCurrentUserId(matched.id);
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, matched.id);
      } catch {
        // Ignore
      }
      if (matched.role === 'guru') {
        setGuruRoute('dashboard');
      } else {
        setSiswaRoute('dashboard');
      }
      pushToast('success', `Selamat datang, ${matched.name}`);
      return { ok: true };
    },
    [db.users, pushToast]
  );

  // FR-02: Logout
  const logout = useCallback(() => {
    setCurrentUserId(null);
    setActiveAssessmentId(null);
    setActiveAttemptId(null);
    setActiveMissionId(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    pushToast('info', 'Sesi telah diakhiri dengan aman.');
  }, [pushToast]);

  // Strict RBAC middleware navigation guard (TC03)
  const navigateGuru = useCallback(
    (route: GuruRoute) => {
      if (!currentUser || currentUser.role !== 'guru') {
        pushToast(
          'error',
          'Akses ditolak',
          'Halaman ini khusus untuk Guru Pengampu. Anda dikembalikan ke halaman siswa.'
        );
        setSiswaRoute('dashboard');
        return;
      }
      setGuruRoute(route);
    },
    [currentUser, pushToast]
  );

  const navigateSiswa = useCallback(
    (
      route: SiswaRoute,
      opts?: { assessmentId?: string; attemptId?: string; missionId?: string }
    ) => {
      if (!currentUser || currentUser.role !== 'siswa') {
        pushToast('info', 'Dialihkan ke dashboard guru.');
        setGuruRoute('dashboard');
        return;
      }
      if (opts?.assessmentId !== undefined) setActiveAssessmentId(opts.assessmentId);
      if (opts?.attemptId !== undefined) setActiveAttemptId(opts.attemptId);
      if (opts?.missionId !== undefined) setActiveMissionId(opts.missionId);
      setSiswaRoute(route);
    },
    [currentUser, pushToast]
  );

  // FR-04: CRUD Siswa
  const addStudent = useCallback(
    (payload: {
      name: string;
      username: string;
      nis_nisn: string;
      class_name: string;
      password: string;
    }) => {
      const name = payload.name.trim();
      const username = payload.username.trim().toLowerCase();
      const nis = payload.nis_nisn.trim();
      const cls = payload.class_name.trim();
      const pass = payload.password;

      if (!name || !username || !nis || !cls || !pass) {
        return { ok: false, error: 'Seluruh kolom wajib diisi tanpa terkecuali.' };
      }
      if (pass.length < 6) {
        return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
      }
      const duplicateUsername = db.users.some((u) => u.username.toLowerCase() === username);
      if (duplicateUsername) {
        return { ok: false, error: `Username "${username}" sudah terdaftar.` };
      }
      const duplicateNis = db.users.some((u) => u.nis_nisn && u.nis_nisn === nis);
      if (duplicateNis) {
        return { ok: false, error: `NIS/NISN "${nis}" sudah terdaftar.` };
      }

      const newUser: User = {
        id: generateId('u_siswa'),
        name,
        username,
        nis_nisn: nis,
        class_name: cls,
        password_hash: hashPassword(pass),
        role: 'siswa',
        is_active: true,
        created_at: new Date().toISOString(),
      };
      setDb((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      pushToast('success', 'Akun siswa ditambahkan', `${name} (${cls})`);
      return { ok: true };
    },
    [db.users, pushToast]
  );

  const updateStudent = useCallback(
    (
      id: string,
      payload: {
        name: string;
        username: string;
        nis_nisn: string;
        class_name: string;
        password?: string;
      }
    ) => {
      const name = payload.name.trim();
      const username = payload.username.trim().toLowerCase();
      const nis = payload.nis_nisn.trim();
      const cls = payload.class_name.trim();
      if (!name || !username || !nis || !cls) {
        return { ok: false, error: 'Nama, username, NIS/NISN, dan kelas wajib diisi.' };
      }
      if (payload.password && payload.password.length < 6) {
        return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
      }
      const dupUser = db.users.some((u) => u.id !== id && u.username.toLowerCase() === username);
      if (dupUser) {
        return { ok: false, error: `Username "${username}" sudah digunakan akun lain.` };
      }
      const dupNis = db.users.some((u) => u.id !== id && u.nis_nisn === nis);
      if (dupNis) {
        return { ok: false, error: `NIS/NISN "${nis}" sudah digunakan akun lain.` };
      }

      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === id
            ? {
                ...u,
                name,
                username,
                nis_nisn: nis,
                class_name: cls,
                password_hash: payload.password ? hashPassword(payload.password) : u.password_hash,
              }
            : u
        ),
      }));
      pushToast('success', 'Data siswa diperbarui', name);
      return { ok: true };
    },
    [db.users, pushToast]
  );

  const toggleStudentActive = useCallback(
    (id: string) => {
      const target = db.users.find((u) => u.id === id);
      if (!target || target.role !== 'siswa') return;
      const next = !target.is_active;
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, is_active: next } : u)),
      }));
      pushToast(
        next ? 'success' : 'warning',
        next ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
        `${target.name} ${next ? 'dapat login kembali.' : 'tidak dapat login.'}`
      );
    },
    [db.users, pushToast]
  );

  // Profil Guru & Ganti Kata Sandi
  const updateGuruProfile = useCallback(
    (payload: {
      name: string;
      username: string;
      nip?: string;
      email?: string;
      phone?: string;
      school_name?: string;
      subject?: string;
      bio?: string;
      avatar_url?: string | null;
    }) => {
      if (!currentUser || currentUser.role !== 'guru') {
        return { ok: false, error: 'Aksi ini hanya tersedia untuk akun Guru Pengampu.' };
      }
      const name = payload.name.trim();
      const username = payload.username.trim().toLowerCase();
      const email = (payload.email || '').trim();
      const nip = (payload.nip || '').trim();
      const phone = (payload.phone || '').trim();
      const school_name = (payload.school_name || '').trim();
      const subject = (payload.subject || '').trim();
      const bio = (payload.bio || '').trim();
      const avatar_url = payload.avatar_url ?? null;

      if (!name || name.length < 3) {
        return { ok: false, error: 'Nama lengkap minimal 3 karakter.' };
      }
      if (!username || !/^[a-z0-9._-]{3,32}$/.test(username)) {
        return {
          ok: false,
          error: 'Username terdiri dari 3–32 karakter (huruf kecil, angka, titik, garis bawah, atau strip).',
        };
      }
      const dupUsername = db.users.some(
        (u) => u.id !== currentUser.id && u.username.toLowerCase() === username
      );
      if (dupUsername) {
        return { ok: false, error: `Username "${username}" sudah digunakan akun lain.` };
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Format alamat email tidak valid.' };
      }
      if (phone && !/^[0-9+\-\s()]{8,20}$/.test(phone)) {
        return { ok: false, error: 'Format nomor telepon/WhatsApp tidak valid.' };
      }
      if (avatar_url && !isSafeImageSrc(avatar_url)) {
        return { ok: false, error: 'Format foto profil tidak didukung. Gunakan PNG, JPG, atau WebP.' };
      }

      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name,
                username,
                nip: nip || null,
                email: email || null,
                phone: phone || null,
                school_name: school_name || null,
                subject: subject || null,
                bio: bio || null,
                avatar_url,
              }
            : u
        ),
      }));
      pushToast('success', 'Profil diperbarui', `Perubahan profil ${name} berhasil disimpan.`);
      return { ok: true };
    },
    [currentUser, db.users, pushToast]
  );

  const changeOwnPassword = useCallback(
    (payload: {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    }) => {
      if (!currentUser) {
        return { ok: false, error: 'Sesi login tidak ditemukan. Silakan masuk kembali.' };
      }
      const { currentPassword, newPassword, confirmPassword } = payload;
      if (!currentPassword || !newPassword || !confirmPassword) {
        return { ok: false, error: 'Seluruh kolom kata sandi wajib diisi.' };
      }
      if (!verifyPassword(currentPassword, currentUser.password_hash)) {
        return { ok: false, error: 'Kata sandi saat ini tidak sesuai.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
      }
      if (newPassword !== confirmPassword) {
        return { ok: false, error: 'Konfirmasi kata sandi baru tidak cocok.' };
      }
      if (newPassword === currentPassword) {
        return { ok: false, error: 'Kata sandi baru harus berbeda dari kata sandi saat ini.' };
      }

      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, password_hash: hashPassword(newPassword) } : u
        ),
      }));
      pushToast('success', 'Kata sandi diperbarui', 'Gunakan kata sandi baru saat masuk berikutnya.');
      return { ok: true };
    },
    [currentUser, pushToast]
  );

  // FR-05: CP/TP & Indikator
  const upsertLearningObjective = useCallback(
    (payload: Omit<LearningObjective, 'id'> & { id?: string }) => {
      if (payload.id) {
        setDb((prev) => ({
          ...prev,
          learning_objectives: prev.learning_objectives.map((lo) =>
            lo.id === payload.id ? { ...payload, id: payload.id! } : lo
          ),
        }));
        pushToast('success', 'Tujuan Pembelajaran diperbarui', payload.tp_code);
      } else {
        const created: LearningObjective = { ...payload, id: generateId('lo') };
        setDb((prev) => ({
          ...prev,
          learning_objectives: [...prev.learning_objectives, created],
        }));
        pushToast('success', 'Tujuan Pembelajaran ditambahkan', payload.tp_code);
      }
    },
    [pushToast]
  );

  const deleteLearningObjective = useCallback(
    (id: string) => {
      const hasIndicators = db.indicators.some((i) => i.learning_objective_id === id);
      if (hasIndicators) {
        return {
          ok: false,
          error: 'TP ini masih memiliki indikator tertaut. Hapus indikatornya terlebih dahulu.',
        };
      }
      setDb((prev) => ({
        ...prev,
        learning_objectives: prev.learning_objectives.filter((lo) => lo.id !== id),
      }));
      pushToast('info', 'Tujuan Pembelajaran dihapus');
      return { ok: true };
    },
    [db.indicators, pushToast]
  );

  const upsertIndicator = useCallback(
    (payload: Omit<Indicator, 'id'> & { id?: string }) => {
      if (payload.id) {
        setDb((prev) => {
          const updatedIndicators = prev.indicators.map((i) =>
            i.id === payload.id ? { ...payload, id: payload.id! } : i
          );
          // Recalculate mastery status dynamically if threshold changed
          const updatedResults = prev.indicator_results.map((r) =>
            r.indicator_id === payload.id
              ? { ...r, is_mastered: r.score >= payload.mastery_threshold }
              : r
          );
          return { ...prev, indicators: updatedIndicators, indicator_results: updatedResults };
        });
        pushToast('success', 'Indikator diperbarui', payload.code);
      } else {
        const created: Indicator = { ...payload, id: generateId('ind') };
        setDb((prev) => ({ ...prev, indicators: [...prev.indicators, created] }));
        pushToast('success', 'Indikator ditambahkan', payload.code);
      }
    },
    [pushToast]
  );

  const deleteIndicator = useCallback(
    (id: string) => {
      const usedInQ = db.questions.some((q) => q.indicator_id === id);
      if (usedInQ) {
        return {
          ok: false,
          error: 'Indikator masih digunakan oleh butir soal di Bank Soal.',
        };
      }
      setDb((prev) => ({
        ...prev,
        indicators: prev.indicators.filter((i) => i.id !== id),
      }));
      pushToast('info', 'Indikator dihapus');
      return { ok: true };
    },
    [db.questions, pushToast]
  );

  // FR-06: Bank Soal
  const upsertQuestion = useCallback(
    (payload: Omit<Question, 'id'> & { id?: string }) => {
      if (payload.id) {
        setDb((prev) => ({
          ...prev,
          questions: prev.questions.map((q) =>
            q.id === payload.id ? { ...payload, id: payload.id! } : q
          ),
        }));
        pushToast('success', 'Butir soal diperbarui');
      } else {
        const created: Question = { ...payload, id: generateId('q') };
        setDb((prev) => ({ ...prev, questions: [created, ...prev.questions] }));
        pushToast('success', 'Butir soal baru tersimpan ke Bank Soal');
      }
    },
    [pushToast]
  );

  const toggleArchiveQuestion = useCallback(
    (id: string) => {
      const q = db.questions.find((item) => item.id === id);
      if (!q) return;
      setDb((prev) => ({
        ...prev,
        questions: prev.questions.map((item) =>
          item.id === id ? { ...item, is_archived: !item.is_archived } : item
        ),
      }));
      pushToast('info', q.is_archived ? 'Soal dipulihkan dari arsip' : 'Soal diarsipkan');
    },
    [db.questions, pushToast]
  );

  const deleteQuestion = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        questions: prev.questions.filter((q) => q.id !== id),
        assessment_questions: prev.assessment_questions.filter((aq) => aq.question_id !== id),
        mission_questions: prev.mission_questions.filter((mq) => mq.question_id !== id),
      }));
      pushToast('info', 'Soal dihapus dari Bank Soal');
    },
    [pushToast]
  );

  // FR-07: Paket Asesmen
  const upsertAssessment = useCallback(
    (
      payload: Omit<Assessment, 'id'> & { id?: string },
      items: Array<{ question_id: string; order_number: number; is_paired_ngain: boolean }>
    ) => {
      const id = payload.id || generateId('as');
      const nextAssessment: Assessment = { ...payload, id };
      const nextItems: AssessmentQuestion[] = items.map((item, idx) => ({
        id: generateId('aq'),
        assessment_id: id,
        question_id: item.question_id,
        order_number: idx + 1,
        is_paired_ngain: item.is_paired_ngain,
      }));
      setDb((prev) => ({
        ...prev,
        assessments: payload.id
          ? prev.assessments.map((a) => (a.id === id ? nextAssessment : a))
          : [...prev.assessments, nextAssessment],
        assessment_questions: [
          ...prev.assessment_questions.filter((aq) => aq.assessment_id !== id),
          ...nextItems,
        ],
      }));
      pushToast(
        'success',
        payload.id ? 'Paket asesmen diperbarui' : 'Paket asesmen dibuat',
        `${payload.title} (${payload.status === 'draft' ? 'Draft' : 'Dipublikasikan'})`
      );
    },
    [pushToast]
  );

  const setAssessmentStatus = useCallback(
    (id: string, status: 'draft' | 'published') => {
      const target = db.assessments.find((a) => a.id === id);
      if (!target) return;
      setDb((prev) => ({
        ...prev,
        assessments: prev.assessments.map((a) => (a.id === id ? { ...a, status } : a)),
      }));
      pushToast(
        'success',
        status === 'published' ? 'Paket asesmen dipublikasikan' : 'Paket dikembalikan ke Draft',
        status === 'published'
          ? 'Siswa dapat mengerjakan asesmen sesuai periode aktif.'
          : 'Paket tidak lagi tampil pada dashboard siswa.'
      );
    },
    [db.assessments, pushToast]
  );

  // FR-08: Misi Adaptif
  const upsertMission = useCallback(
    (
      payload: Omit<Mission, 'id'> & { id?: string },
      items: Array<{ question_id: string; order_number: number; step_level: 'knowing' | 'applying' }>
    ) => {
      const id = payload.id || generateId('m');
      const nextMission: Mission = { ...payload, id };
      const nextItems: MissionQuestion[] = items.map((item, idx) => ({
        id: generateId('mq'),
        mission_id: id,
        question_id: item.question_id,
        order_number: idx + 1,
        step_level: item.step_level,
      }));
      setDb((prev) => ({
        ...prev,
        missions: payload.id
          ? prev.missions.map((m) => (m.id === id ? nextMission : m))
          : [...prev.missions, nextMission],
        mission_questions: [
          ...prev.mission_questions.filter((mq) => mq.mission_id !== id),
          ...nextItems,
        ],
      }));
      pushToast(
        'success',
        payload.id ? 'Misi latihan diperbarui' : 'Misi latihan baru dibuat',
        payload.title
      );
    },
    [pushToast]
  );

  const setMissionStatus = useCallback(
    (id: string, status: 'draft' | 'published') => {
      setDb((prev) => ({
        ...prev,
        missions: prev.missions.map((m) => (m.id === id ? { ...m, status } : m)),
      }));
      pushToast(
        'success',
        status === 'published' ? 'Misi dipublikasikan' : 'Misi diubah menjadi Draft'
      );
    },
    [pushToast]
  );

  // FR-11: Start / Resume Assessment
  const startOrResumeAssessment = useCallback(
    (assessmentId: string): AssessmentAttempt => {
      const existing = db.assessment_attempts.find(
        (a) =>
          a.assessment_id === assessmentId &&
          a.user_id === currentUserId &&
          a.status === 'in_progress'
      );
      if (existing) return existing;

      const created: AssessmentAttempt = {
        id: generateId('att'),
        assessment_id: assessmentId,
        user_id: currentUserId!,
        started_at: new Date().toISOString(),
        submitted_at: null,
        total_score: 0,
        literacy_score: 0,
        numeracy_score: 0,
        status: 'in_progress',
        draft_answers: {},
      };
      setDb((prev) => ({
        ...prev,
        assessment_attempts: [...prev.assessment_attempts, created],
      }));
      return created;
    },
    [db.assessment_attempts, currentUserId]
  );

  const saveDraftAnswer = useCallback(
    (attemptId: string, questionId: string, option: OptionKey) => {
      setDb((prev) => ({
        ...prev,
        assessment_attempts: prev.assessment_attempts.map((a) =>
          a.id === attemptId
            ? {
                ...a,
                draft_answers: { ...(a.draft_answers || {}), [questionId]: option },
              }
            : a
        ),
      }));
    },
    []
  );

  const submitAssessment = useCallback(
    (attemptId: string): AssessmentAttempt | null => {
      const attempt = db.assessment_attempts.find((a) => a.id === attemptId);
      if (!attempt) return null;
      const assessment = db.assessments.find((a) => a.id === attempt.assessment_id);
      if (!assessment) return null;

      const bundle = calculateAssessmentScoring(
        assessment,
        db.assessment_questions,
        db.questions,
        db.indicators,
        attempt.user_id,
        attempt.started_at,
        attempt.draft_answers || {},
        attempt.id
      );

      setDb((prev) => ({
        ...prev,
        assessment_attempts: prev.assessment_attempts.map((a) =>
          a.id === attempt.id ? bundle.attempt : a
        ),
        assessment_answers: [
          ...prev.assessment_answers.filter((ans) => ans.attempt_id !== attempt.id),
          ...bundle.answers,
        ],
        indicator_results: [
          ...prev.indicator_results.filter((ir) => ir.attempt_id !== attempt.id),
          ...bundle.indicatorResults,
        ],
      }));

      pushToast(
        'success',
        'Asesmen berhasil dikirim',
        `Skor total Anda: ${bundle.attempt.total_score}`
      );
      return bundle.attempt;
    },
    [db.assessment_attempts, db.assessments, db.assessment_questions, db.questions, db.indicators, pushToast]
  );

  // FR-13: Mission runner
  const startMissionAttempt = useCallback(
    (missionId: string): MissionAttempt => {
      const existing = db.mission_attempts.find(
        (ma) =>
          ma.mission_id === missionId &&
          ma.user_id === currentUserId &&
          ma.status === 'in_progress'
      );
      if (existing) return existing;

      const created: MissionAttempt = {
        id: generateId('ma'),
        mission_id: missionId,
        user_id: currentUserId!,
        score: 0,
        points_earned: 0,
        status: 'in_progress',
        started_at: new Date().toISOString(),
        completed_at: null,
      };
      setDb((prev) => ({
        ...prev,
        mission_attempts: [...prev.mission_attempts, created],
      }));
      return created;
    },
    [db.mission_attempts, currentUserId]
  );

  const recordMissionAnswer = useCallback(
    (missionAttemptId: string, questionId: string, selectedOption: OptionKey) => {
      const question = db.questions.find((q) => q.id === questionId);
      const correctOption = question?.correct_option || 'A';
      const isCorrect = selectedOption === correctOption;
      const answer: MissionAnswer = {
        id: generateId('mans'),
        mission_attempt_id: missionAttemptId,
        question_id: questionId,
        selected_option: selectedOption,
        is_correct: isCorrect,
        answered_at: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        mission_answers: [
          ...prev.mission_answers.filter(
            (ma) => !(ma.mission_attempt_id === missionAttemptId && ma.question_id === questionId)
          ),
          answer,
        ],
      }));
      return {
        isCorrect,
        correctOption,
        explanation: question?.explanation || '',
      };
    },
    [db.questions]
  );

  const completeMissionAttempt = useCallback(
    (missionAttemptId: string, totalQuestions: number): MissionAttempt | null => {
      const ma = db.mission_attempts.find((item) => item.id === missionAttemptId);
      if (!ma) return null;
      const mission = db.missions.find((m) => m.id === ma.mission_id);
      const ansList = db.mission_answers.filter((a) => a.mission_attempt_id === missionAttemptId);
      const correctCount = ansList.filter((a) => a.is_correct).length;
      const score = totalQuestions > 0 ? roundScore((correctCount / totalQuestions) * 100) : 0;
      const pointsReward = mission?.points_reward ?? 60;
      const pointsEarned = Math.max(15, Math.round((score / 100) * pointsReward));

      const updated: MissionAttempt = {
        ...ma,
        score,
        points_earned: pointsEarned,
        status: 'completed',
        completed_at: new Date().toISOString(),
      };

      setDb((prev) => ({
        ...prev,
        mission_attempts: prev.mission_attempts.map((item) =>
          item.id === missionAttemptId ? updated : item
        ),
      }));

      pushToast(
        'success',
        'Misi latihan selesai',
        `Skor ${score} · +${pointsEarned} poin progres`
      );
      return updated;
    },
    [db.mission_attempts, db.mission_answers, db.missions, pushToast]
  );

  const resetDemoDatabase = useCallback(() => {
    const fresh = createInitialDatabase();
    setDb(fresh);
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    pushToast('info', 'Data awal dipulihkan', 'Seluruh data kembali ke kondisi awal penelitian.');
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        guruRoute,
        siswaRoute,
        activeAssessmentId,
        activeAttemptId,
        activeMissionId,
        toasts,
        dismissToast,
        pushToast,
        login,
        logout,
        navigateGuru,
        navigateSiswa,
        addStudent,
        updateStudent,
        toggleStudentActive,
        updateGuruProfile,
        changeOwnPassword,
        upsertLearningObjective,
        deleteLearningObjective,
        upsertIndicator,
        deleteIndicator,
        upsertQuestion,
        toggleArchiveQuestion,
        deleteQuestion,
        upsertAssessment,
        setAssessmentStatus,
        upsertMission,
        setMissionStatus,
        startOrResumeAssessment,
        saveDraftAnswer,
        submitAssessment,
        startMissionAttempt,
        recordMissionAnswer,
        completeMissionAttempt,
        resetDemoDatabase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
