import { Indicator, LearningObjective } from '../types';

const ELEMENT = 'Konfigurasi Perangkat Jaringan';
const CP_DESC =
  'Pada akhir fase F, peserta didik mampu mengonfigurasi perangkat jaringan termasuk pengalamatan IPv4, subnetting, pembacaan tabel routing, serta penerapan routing statis dan dinamis untuk memenuhi kebutuhan konektivitas antar jaringan.';

export const SEED_LEARNING_OBJECTIVES: LearningObjective[] = [
  {
    id: 'lo_1',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 1.1',
    tp_description:
      'Memahami konsep dasar pengalamatan IPv4, pembagian Network ID, Host ID, serta peran Default Gateway dalam komunikasi antar jaringan.',
  },
  {
    id: 'lo_2',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 2.1',
    tp_description:
      'Menganalisis subnet mask dan notasi prefix (CIDR) untuk menentukan jangkauan alamat IP, alamat broadcast, dan jumlah host usable.',
  },
  {
    id: 'lo_3',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 3.1',
    tp_description:
      'Membaca dan menafsirkan tabel routing pada router untuk menentukan next-hop, exit interface, dan jalur pengiriman paket.',
  },
  {
    id: 'lo_4',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 4.1',
    tp_description:
      'Memahami konsep, fungsi, serta penerapan routing statis antar jaringan lokal maupun cabang melalui topologi router.',
  },
  {
    id: 'lo_5',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 5.1',
    tp_description:
      'Menerapkan prinsip default route (0.0.0.0/0) dan aturan longest prefix match dalam pemilihan jalur paket.',
  },
  {
    id: 'lo_6',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 6.1',
    tp_description:
      'Membandingkan konsep kerja routing statis dan dinamis serta menghitung metrik dasar (hop count dan cost) pemilihan rute.',
  },
  {
    id: 'lo_7',
    element: ELEMENT,
    cp_description: CP_DESC,
    tp_code: 'TP 7.4',
    tp_description:
      'Mengevaluasi permasalahan konektivitas dan efisiensi desain pengalamatan serta jalur routing berdasarkan skenario teknis jaringan.',
  },
];

export const SEED_INDICATORS: Indicator[] = [
  // TP 1.1 (3 indikator)
  {
    id: 'ind_1_1',
    learning_objective_id: 'lo_1',
    code: 'IND-1.1',
    description: 'Mengidentifikasi peran dan fungsi Default Gateway dari teks skenario jaringan lokal.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menemukan Informasi',
    mastery_threshold: 70,
  },
  {
    id: 'ind_1_2',
    learning_objective_id: 'lo_1',
    code: 'IND-1.2',
    description: 'Menentukan Network ID dan alamat Broadcast berdasarkan pasangan IPv4 dan subnet mask.',
    domain: 'numerasi',
    cognitive_process: 'Knowing',
    mastery_threshold: 70,
  },
  {
    id: 'ind_1_3',
    learning_objective_id: 'lo_1',
    code: 'IND-1.3',
    description: 'Memeriksa kesesuaian Network ID antara host dan Default Gateway agar paket dapat keluar jaringan.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },

  // TP 2.1 (3 indikator)
  {
    id: 'ind_2_1',
    learning_objective_id: 'lo_2',
    code: 'IND-2.1',
    description: 'Menafsirkan notasi prefix CIDR menjadi bentuk subnet mask desimal bertitik.',
    domain: 'numerasi',
    cognitive_process: 'Knowing',
    mastery_threshold: 70,
  },
  {
    id: 'ind_2_2',
    learning_objective_id: 'lo_2',
    code: 'IND-2.2',
    description: 'Menghitung jumlah alamat host usable yang tersedia pada suatu subnet IPv4.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },
  {
    id: 'ind_2_3',
    learning_objective_id: 'lo_2',
    code: 'IND-2.3',
    description: 'Memilih prefix subnet yang tepat berdasarkan uraian kebutuhan jumlah perangkat ruangan.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menginterpretasi & Mengintegrasikan',
    mastery_threshold: 70,
  },

  // TP 3.1 (3 indikator)
  {
    id: 'ind_3_1',
    learning_objective_id: 'lo_3',
    code: 'IND-3.1',
    description: 'Menemukan informasi tujuan jaringan, kode rute, dan exit interface dari tabel routing.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menemukan Informasi',
    mastery_threshold: 70,
  },
  {
    id: 'ind_3_2',
    learning_objective_id: 'lo_3',
    code: 'IND-3.2',
    description: 'Menentukan alamat IP next-hop untuk meneruskan paket menuju subnet tujuan tertentu.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },
  {
    id: 'ind_3_3',
    learning_objective_id: 'lo_3',
    code: 'IND-3.3',
    description: 'Mengintegrasikan informasi topologi dan tabel routing untuk memprediksi jalur paket antar host.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menginterpretasi & Mengintegrasikan',
    mastery_threshold: 70,
  },

  // TP 4.1 (3 indikator)
  {
    id: 'ind_4_1',
    learning_objective_id: 'lo_4',
    code: 'IND-4.1',
    description: 'Memahami tujuan penerapan dan karakteristik utama routing statis dari bacaan teknis.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menemukan Informasi',
    mastery_threshold: 70,
  },
  {
    id: 'ind_4_2',
    learning_objective_id: 'lo_4',
    code: 'IND-4.2',
    description: 'Menentukan pasangan parameter tujuan jaringan dan next-hop pada entri rute statis.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },
  {
    id: 'ind_4_3',
    learning_objective_id: 'lo_4',
    code: 'IND-4.3',
    description: 'Menganalisis kebutuhan rute balik (return route) agar komunikasi dua arah berjalan berhasil.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },

  // TP 5.1 (3 indikator)
  {
    id: 'ind_5_1',
    learning_objective_id: 'lo_5',
    code: 'IND-5.1',
    description: 'Menjelaskan fungsi default route (0.0.0.0/0) dalam mengarahkan trafik ke luar jaringan lokal.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menginterpretasi & Mengintegrasikan',
    mastery_threshold: 70,
  },
  {
    id: 'ind_5_2',
    learning_objective_id: 'lo_5',
    code: 'IND-5.2',
    description: 'Membandingkan panjang prefix rute yang cocok untuk menerapkan aturan longest prefix match.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },
  {
    id: 'ind_5_3',
    learning_objective_id: 'lo_5',
    code: 'IND-5.3',
    description: 'Menafsirkan perilaku router saat alamat tujuan tidak cocok dengan entri jaringan spesifik.',
    domain: 'literasi_membaca',
    cognitive_process: 'Menginterpretasi & Mengintegrasikan',
    mastery_threshold: 70,
  },

  // TP 6.1 (3 indikator)
  {
    id: 'ind_6_1',
    learning_objective_id: 'lo_6',
    code: 'IND-6.1',
    description: 'Membandingkan keunggulan dan keterbatasan routing statis serta dinamis sesuai kondisi jaringan.',
    domain: 'literasi_membaca',
    cognitive_process: 'Mengevaluasi & Merefleksi',
    mastery_threshold: 70,
  },
  {
    id: 'ind_6_2',
    learning_objective_id: 'lo_6',
    code: 'IND-6.2',
    description: 'Menghitung total hop count pada beberapa jalur alternatif protokol distance-vector.',
    domain: 'numerasi',
    cognitive_process: 'Knowing',
    mastery_threshold: 70,
  },
  {
    id: 'ind_6_3',
    learning_objective_id: 'lo_6',
    code: 'IND-6.3',
    description: 'Menghitung akumulasi nilai cost OSPF untuk memilih jalur terbaik antar router.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },

  // TP 7.4 (3 indikator)
  {
    id: 'ind_7_1',
    learning_objective_id: 'lo_7',
    code: 'IND-7.1',
    description: 'Mengevaluasi penyebab kegagalan komunikasi lintas subnet berdasarkan laporan gangguan teknis.',
    domain: 'literasi_membaca',
    cognitive_process: 'Mengevaluasi & Merefleksi',
    mastery_threshold: 70,
  },
  {
    id: 'ind_7_2',
    learning_objective_id: 'lo_7',
    code: 'IND-7.2',
    description: 'Menilai kesesuaian alamat IP, subnet mask, dan gateway untuk mengidentifikasi kesalahan konfigurasi.',
    domain: 'numerasi',
    cognitive_process: 'Applying',
    mastery_threshold: 70,
  },
  {
    id: 'ind_7_3',
    learning_objective_id: 'lo_7',
    code: 'IND-7.3',
    description: 'Merefleksikan efisiensi kebijakan routing dan pemilihan jalur cadangan untuk jaringan sekolah.',
    domain: 'literasi_membaca',
    cognitive_process: 'Mengevaluasi & Merefleksi',
    mastery_threshold: 70,
  },
];
