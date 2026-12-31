import {
  AppDatabase,
  Assessment,
  AssessmentAnswer,
  AssessmentAttempt,
  AssessmentQuestion,
  IndicatorResult,
  Mission,
  MissionAnswer,
  MissionAttempt,
  MissionQuestion,
  OptionKey,
  User,
} from '../types';
import { calculateAssessmentScoring } from '../utils/scoring';
import { hashPassword } from '../utils/security';
import { SEED_INDICATORS, SEED_LEARNING_OBJECTIVES } from './curriculum';
import { POSTTEST_QUESTIONS } from './questionsPosttest';
import { PRACTICE_QUESTIONS } from './questionsPractice';
import { PRETEST_QUESTIONS } from './questionsPretest';

export const SEED_USERS: User[] = [
  {
    id: 'u_guru_1',
    name: 'Himmati Muyassaroh, S.Pd.',
    username: 'guru',
    nis_nisn: null,
    class_name: null,
    password_hash: hashPassword('guru123'),
    role: 'guru',
    is_active: true,
    created_at: '2026-10-01T07:00:00.000Z',
  },
  {
    id: 'u_siswa_1',
    name: 'Ahmad Fauzi Pratama',
    username: 'siswa01',
    nis_nisn: '23050974001',
    class_name: 'XI TKJ 1',
    password_hash: hashPassword('siswa123'),
    role: 'siswa',
    is_active: true,
    created_at: '2026-10-05T08:00:00.000Z',
  },
  {
    id: 'u_siswa_2',
    name: 'Siti Nurhaliza',
    username: 'siswa02',
    nis_nisn: '23050974002',
    class_name: 'XI TKJ 1',
    password_hash: hashPassword('siswa123'),
    role: 'siswa',
    is_active: true,
    created_at: '2026-10-05T08:05:00.000Z',
  },
  {
    id: 'u_siswa_3',
    name: 'Dimas Saputra',
    username: 'siswa03',
    nis_nisn: '23050974003',
    class_name: 'XI TKJ 2',
    password_hash: hashPassword('siswa123'),
    role: 'siswa',
    is_active: true,
    created_at: '2026-10-05T08:10:00.000Z',
  },
  {
    id: 'u_siswa_4',
    name: 'Nabila Azzahra',
    username: 'siswa04',
    nis_nisn: '23050974004',
    class_name: 'XI TKJ 2',
    password_hash: hashPassword('siswa123'),
    role: 'siswa',
    is_active: true,
    created_at: '2026-10-05T08:15:00.000Z',
  },
  {
    id: 'u_siswa_5',
    name: 'Rizky Ramadhan',
    username: 'siswa05',
    nis_nisn: '23050974005',
    class_name: 'XI TKJ 1',
    password_hash: hashPassword('siswa123'),
    role: 'siswa',
    is_active: true,
    created_at: '2026-10-05T08:20:00.000Z',
  },
  {
    id: 'u_siswa_6',
    name: 'Putri Maharani',
    username: 'siswa06',
    nis_nisn: '23050974006',
    class_name: 'XI TKJ 2',
    password_hash: hashPassword('siswa123'),
    role: 'siswa',
    is_active: false, // Akun nonaktif untuk uji coba TC06
    created_at: '2026-10-05T08:25:00.000Z',
  },
];

export const SEED_ASSESSMENTS: Assessment[] = [
  {
    id: 'as_pretest',
    title: 'Asesmen Diagnostik Awal (Pretest) — Materi Routing',
    type: 'diagnostik',
    instructions:
      'Bacalah setiap stimulus teks, tabel routing, dan diagram topologi dengan cermat. Pilih satu jawaban yang paling tepat. Jawaban benar bernilai 1 dan jawaban salah atau kosong bernilai 0. Setelah dikirim, Anda akan memperoleh peta penguasaan indikator serta rekomendasi misi latihan adaptif.',
    start_at: '2026-01-01T00:00:00.000Z',
    end_at: '2028-12-31T23:59:59.000Z',
    status: 'published',
    duration_minutes: 45,
  },
  {
    id: 'as_posttest',
    title: 'Asesmen Akhir (Posttest) — Materi Routing',
    type: 'posttest',
    instructions:
      'Kerjakan 20 soal paralel untuk mengukur peningkatan kompetensi literasi membaca dan numerasi materi routing setelah menyelesaikan misi latihan adaptif. Pastikan seluruh jawaban telah diperiksa sebelum dikirim.',
    start_at: '2026-01-01T00:00:00.000Z',
    end_at: '2028-12-31T23:59:59.000Z',
    status: 'draft', // Draft agar guru dapat mempublikasikan (TC10 & TC11)
    duration_minutes: 40,
  },
];

// 5 soal pendalaman diagnosis (non-paired N-Gain)
const DEEPENING_PRETEST_IDS = new Set([
  'q_pre_03',
  'q_pre_07',
  'q_pre_17',
  'q_pre_21',
  'q_pre_24',
]);

export const SEED_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  ...PRETEST_QUESTIONS.map((q, idx) => ({
    id: `aq_pre_${idx + 1}`,
    assessment_id: 'as_pretest',
    question_id: q.id,
    order_number: idx + 1,
    is_paired_ngain: !DEEPENING_PRETEST_IDS.has(q.id),
  })),
  ...POSTTEST_QUESTIONS.map((q, idx) => ({
    id: `aq_post_${idx + 1}`,
    assessment_id: 'as_posttest',
    question_id: q.id,
    order_number: idx + 1,
    is_paired_ngain: true,
  })),
];

export const SEED_MISSIONS: Mission[] = [
  {
    id: 'm_1',
    indicator_id: 'ind_1_2',
    title: 'Misi 1 · Pemetaan Network ID & Broadcast',
    description: 'Melatih ketelitian membaca subnet mask /26–/27 untuk menemukan Network ID, host pertama, dan alamat Broadcast.',
    scenario:
      'Anda ditugaskan memeriksa daftar alamat IP di ruang koperasi dan perpustakaan SMKN 1 Pogalan. Beberapa perangkat tidak bisa terhubung karena kesalahan pembacaan batas blok subnet.',
    cognitive_level: 'bertahap',
    level_order: 1,
    status: 'published',
    points_reward: 60,
  },
  {
    id: 'm_2',
    indicator_id: 'ind_1_3',
    title: 'Misi 2 · Validasi Pintu Keluar (Default Gateway)',
    description: 'Memastikan host dan Default Gateway berada pada satu blok subnet yang sama.',
    scenario:
      'Seorang teknisi baru mengeluhkan laptop siswa tidak bisa mengakses internet walaupun kabel LAN menyala hijau. Verifikasi kesesuaian IP dan gateway yang dikonfigurasi.',
    cognitive_level: 'bertahap',
    level_order: 2,
    status: 'published',
    points_reward: 50,
  },
  {
    id: 'm_3',
    indicator_id: 'ind_2_2',
    title: 'Misi 3 · Kalkulasi Kapasitas Host Subnetting',
    description: 'Menghitung jumlah host usable dan memilih prefix CIDR efisien sesuai kebutuhan ruangan.',
    scenario:
      'Panitia lomba TKJ dan kepala ruang guru meminta alokasi subnet baru yang hemat IP tanpa mengorbankan ruang cadangan perangkat.',
    cognitive_level: 'bertahap',
    level_order: 3,
    status: 'published',
    points_reward: 60,
  },
  {
    id: 'm_4',
    indicator_id: 'ind_3_2',
    title: 'Misi 4 · Navigasi Tabel Routing & Next-Hop',
    description: 'Membaca kode rute, mencocokkan subnet tujuan, dan memilih alamat next-hop yang akurat.',
    scenario:
      'Sebagai operator jaringan sekolah, Anda perlu menelusuri aliran paket antar subnet pada Router-SMK dan memastikan setiap paket melewati antarmuka yang benar.',
    cognitive_level: 'bertahap',
    level_order: 4,
    status: 'published',
    points_reward: 70,
  },
  {
    id: 'm_5',
    indicator_id: 'ind_4_3',
    title: 'Misi 5 · Membangun Rute Statis Dua Arah',
    description: 'Menentukan parameter rute pergi dan rute balik (return route) pada topologi multi-router.',
    scenario:
      'Koneksi dari LAN A ke Server di LAN B terhenti sepihak tanpa balasan. Lengkapi konfigurasi routing statis agar komunikasi dua arah kembali normal.',
    cognitive_level: 'bertahap',
    level_order: 5,
    status: 'published',
    points_reward: 70,
  },
  {
    id: 'm_6',
    indicator_id: 'ind_5_2',
    title: 'Misi 6 · Aturan Longest Prefix Match & Default Route',
    description: 'Memilih rute paling spesifik ketika beberapa entri tabel routing sama-sama cocok.',
    scenario:
      'Router distribusi menerima paket dengan banyak kandidat entri rute mulai dari /0 hingga /25. Tentukan jalur paling spesifik sebelum paket keluar ke ISP.',
    cognitive_level: 'bertahap',
    level_order: 6,
    status: 'published',
    points_reward: 65,
  },
  {
    id: 'm_7',
    indicator_id: 'ind_6_3',
    title: 'Misi 7 · Optimasi Cost OSPF & Hop Count',
    description: 'Menghitung akumulasi metrik dinamis untuk menentukan jalur terbaik dan jalur cadangan.',
    scenario:
      'Tiga gedung sekolah terhubung membentuk segitiga redundan. Bandingkan nilai hop count dan total cost OSPF agar trafik selalu melalui jalur paling optimal.',
    cognitive_level: 'bertahap',
    level_order: 7,
    status: 'published',
    points_reward: 65,
  },
  {
    id: 'm_8',
    indicator_id: 'ind_7_2',
    title: 'Misi 8 · Audit Konfigurasi & Troubleshooting Routing',
    description: 'Mengidentifikasi kesalahan Network ID, Broadcast, dan ketidaksesuaian subnet gateway.',
    scenario:
      'Tim piket lab menerima beberapa laporan gagal ping antar subnet. Lakukan audit IP dan tentukan perbaikan konfigurasi tercepat.',
    cognitive_level: 'bertahap',
    level_order: 8,
    status: 'published',
    points_reward: 75,
  },
];

export const SEED_MISSION_QUESTIONS: MissionQuestion[] = [
  // Misi 1 (IND-1.2) — knowing -> applying
  { id: 'mq_1_1', mission_id: 'm_1', question_id: 'q_lat_01', order_number: 1, step_level: 'knowing' },
  { id: 'mq_1_2', mission_id: 'm_1', question_id: 'q_lat_04', order_number: 2, step_level: 'knowing' },
  { id: 'mq_1_3', mission_id: 'm_1', question_id: 'q_lat_02', order_number: 3, step_level: 'applying' },

  // Misi 2 (IND-1.3)
  { id: 'mq_2_1', mission_id: 'm_2', question_id: 'q_lat_01', order_number: 1, step_level: 'knowing' },
  { id: 'mq_2_2', mission_id: 'm_2', question_id: 'q_lat_03', order_number: 2, step_level: 'applying' },
  { id: 'mq_2_3', mission_id: 'm_2', question_id: 'q_lat_24', order_number: 3, step_level: 'applying' },

  // Misi 3 (IND-2.2)
  { id: 'mq_3_1', mission_id: 'm_3', question_id: 'q_lat_05', order_number: 1, step_level: 'knowing' },
  { id: 'mq_3_2', mission_id: 'm_3', question_id: 'q_lat_06', order_number: 2, step_level: 'knowing' },
  { id: 'mq_3_3', mission_id: 'm_3', question_id: 'q_lat_07', order_number: 3, step_level: 'applying' },
  { id: 'mq_3_4', mission_id: 'm_3', question_id: 'q_lat_08', order_number: 4, step_level: 'applying' },

  // Misi 4 (IND-3.2)
  { id: 'mq_4_1', mission_id: 'm_4', question_id: 'q_lat_09', order_number: 1, step_level: 'knowing' },
  { id: 'mq_4_2', mission_id: 'm_4', question_id: 'q_lat_11', order_number: 2, step_level: 'knowing' },
  { id: 'mq_4_3', mission_id: 'm_4', question_id: 'q_lat_12', order_number: 3, step_level: 'applying' },
  { id: 'mq_4_4', mission_id: 'm_4', question_id: 'q_lat_10', order_number: 4, step_level: 'applying' },

  // Misi 5 (IND-4.3)
  { id: 'mq_5_1', mission_id: 'm_5', question_id: 'q_lat_13', order_number: 1, step_level: 'knowing' },
  { id: 'mq_5_2', mission_id: 'm_5', question_id: 'q_lat_14', order_number: 2, step_level: 'applying' },
  { id: 'mq_5_3', mission_id: 'm_5', question_id: 'q_lat_15', order_number: 3, step_level: 'applying' },

  // Misi 6 (IND-5.2)
  { id: 'mq_6_1', mission_id: 'm_6', question_id: 'q_lat_16', order_number: 1, step_level: 'knowing' },
  { id: 'mq_6_2', mission_id: 'm_6', question_id: 'q_lat_18', order_number: 2, step_level: 'knowing' },
  { id: 'mq_6_3', mission_id: 'm_6', question_id: 'q_lat_17', order_number: 3, step_level: 'applying' },

  // Misi 7 (IND-6.3)
  { id: 'mq_7_1', mission_id: 'm_7', question_id: 'q_lat_19', order_number: 1, step_level: 'knowing' },
  { id: 'mq_7_2', mission_id: 'm_7', question_id: 'q_lat_20', order_number: 2, step_level: 'knowing' },
  { id: 'mq_7_3', mission_id: 'm_7', question_id: 'q_lat_21', order_number: 3, step_level: 'applying' },

  // Misi 8 (IND-7.2)
  { id: 'mq_8_1', mission_id: 'm_8', question_id: 'q_lat_22', order_number: 1, step_level: 'knowing' },
  { id: 'mq_8_2', mission_id: 'm_8', question_id: 'q_lat_23', order_number: 2, step_level: 'applying' },
  { id: 'mq_8_3', mission_id: 'm_8', question_id: 'q_lat_25', order_number: 3, step_level: 'applying' },
];

const ALL_QUESTIONS = [...PRETEST_QUESTIONS, ...PRACTICE_QUESTIONS, ...POSTTEST_QUESTIONS];

function buildSeededPretestAttempt(
  attemptId: string,
  userId: string,
  wrongQuestionIds: string[],
  startedAt: string,
  submittedAt: string
) {
  const wrongSet = new Set(wrongQuestionIds);
  const draft: Record<string, OptionKey> = {};
  for (const q of PRETEST_QUESTIONS) {
    if (wrongSet.has(q.id)) {
      const wrongOpt = (['A', 'B', 'C', 'D'] as OptionKey[]).find((k) => k !== q.correct_option) || 'A';
      draft[q.id] = wrongOpt;
    } else {
      draft[q.id] = q.correct_option;
    }
  }
  const bundle = calculateAssessmentScoring(
    SEED_ASSESSMENTS[0],
    SEED_ASSESSMENT_QUESTIONS,
    ALL_QUESTIONS,
    SEED_INDICATORS,
    userId,
    startedAt,
    draft,
    attemptId
  );
  bundle.attempt.submitted_at = submittedAt;
  return bundle;
}

export function createInitialDatabase(): AppDatabase {
  const attempts: AssessmentAttempt[] = [];
  const answers: AssessmentAnswer[] = [];
  const indicatorResults: IndicatorResult[] = [];

  // Seed realistic diagnostic results for 4 students (siswa02 intentionally left empty for fresh test!)
  const b1 = buildSeededPretestAttempt(
    'att_seed_1',
    'u_siswa_1', // Ahmad Fauzi Pratama - XI TKJ 1
    ['q_pre_02', 'q_pre_03', 'q_pre_06', 'q_pre_10', 'q_pre_14', 'q_pre_16', 'q_pre_20', 'q_pre_23', 'q_pre_24'],
    '2026-11-10T01:00:00.000Z',
    '2026-11-10T01:36:00.000Z'
  );
  const b3 = buildSeededPretestAttempt(
    'att_seed_3',
    'u_siswa_3', // Dimas Saputra - XI TKJ 2
    ['q_pre_04', 'q_pre_06', 'q_pre_07', 'q_pre_10', 'q_pre_14', 'q_pre_16', 'q_pre_20', 'q_pre_21', 'q_pre_23', 'q_pre_24', 'q_pre_08'],
    '2026-11-10T02:00:00.000Z',
    '2026-11-10T02:40:00.000Z'
  );
  const b4 = buildSeededPretestAttempt(
    'att_seed_4',
    'u_siswa_4', // Nabila Azzahra - XI TKJ 2
    ['q_pre_02', 'q_pre_14', 'q_pre_16', 'q_pre_20'],
    '2026-11-11T01:15:00.000Z',
    '2026-11-11T01:48:00.000Z'
  );
  const b5 = buildSeededPretestAttempt(
    'att_seed_5',
    'u_siswa_5', // Rizky Ramadhan - XI TKJ 1
    ['q_pre_02', 'q_pre_03', 'q_pre_04', 'q_pre_06', 'q_pre_08', 'q_pre_10', 'q_pre_13', 'q_pre_14', 'q_pre_16', 'q_pre_19', 'q_pre_20', 'q_pre_23', 'q_pre_24'],
    '2026-11-11T03:00:00.000Z',
    '2026-11-11T03:42:00.000Z'
  );

  for (const b of [b1, b3, b4, b5]) {
    attempts.push(b.attempt);
    answers.push(...b.answers);
    indicatorResults.push(...b.indicatorResults);
  }

  // Seed one completed mission attempt for Dimas (u_siswa_3) so Teacher Report shows mission progress immediately
  const seedMissionAttempts: MissionAttempt[] = [
    {
      id: 'ma_seed_1',
      mission_id: 'm_1',
      user_id: 'u_siswa_3',
      score: 100,
      points_earned: 60,
      status: 'completed',
      started_at: '2026-11-12T04:00:00.000Z',
      completed_at: '2026-11-12T04:12:00.000Z',
    },
    {
      id: 'ma_seed_2',
      mission_id: 'm_3',
      user_id: 'u_siswa_1',
      score: 75,
      points_earned: 45,
      status: 'completed',
      started_at: '2026-11-12T05:00:00.000Z',
      completed_at: '2026-11-12T05:15:00.000Z',
    },
  ];

  const seedMissionAnswers: MissionAnswer[] = [
    { id: 'mans_1', mission_attempt_id: 'ma_seed_1', question_id: 'q_lat_01', selected_option: 'B', is_correct: true, answered_at: '2026-11-12T04:03:00.000Z' },
    { id: 'mans_2', mission_attempt_id: 'ma_seed_1', question_id: 'q_lat_04', selected_option: 'C', is_correct: true, answered_at: '2026-11-12T04:07:00.000Z' },
    { id: 'mans_3', mission_attempt_id: 'ma_seed_1', question_id: 'q_lat_02', selected_option: 'B', is_correct: true, answered_at: '2026-11-12T04:11:00.000Z' },
  ];

  return {
    version: 1,
    users: SEED_USERS,
    learning_objectives: SEED_LEARNING_OBJECTIVES,
    indicators: SEED_INDICATORS,
    questions: ALL_QUESTIONS,
    assessments: SEED_ASSESSMENTS,
    assessment_questions: SEED_ASSESSMENT_QUESTIONS,
    assessment_attempts: attempts,
    assessment_answers: answers,
    indicator_results: indicatorResults,
    missions: SEED_MISSIONS,
    mission_questions: SEED_MISSION_QUESTIONS,
    mission_attempts: seedMissionAttempts,
    mission_answers: seedMissionAnswers,
  };
}
