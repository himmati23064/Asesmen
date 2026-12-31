import { Question } from '../types';

/**
 * 25 Butir Bank Latihan Adaptif (TERPISAH 100% dari soal Pretest dan Posttest).
 * Digunakan pada Misi Latihan Adaptif dengan urutan level kognitif seragam: knowing -> applying.
 */
export const PRACTICE_QUESTIONS: Question[] = [
  // Misi 1: Gateway & IPv4 Dasar (IND-1.1, IND-1.2, IND-1.3)
  {
    id: 'q_lat_01',
    indicator_id: 'ind_1_1',
    stimulus_text:
      'Paket IPv4 memiliki alamat sumber dan alamat tujuan. Saat host mendeteksi bahwa IP tujuan berada di luar jaringan lokalnya, host perlu mengirimkan frame ke perangkat perantara di jaringan yang sama.',
    question_text: 'Perangkat manakah yang menerima frame tersebut sebelum diteruskan lintas jaringan?',
    options: {
      A: 'Switch akses',
      B: 'Router (Default Gateway)',
      C: 'Access point bridge',
      D: 'Modem klien lain',
    },
    correct_option: 'B',
    explanation:
      'Router pada alamat Default Gateway adalah perangkat layer 3 yang bertugas menerima paket lintas subnet dan merutekannya ke jaringan tujuan.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_02',
    indicator_id: 'ind_1_2',
    stimulus_text:
      'Diberikan sebuah alamat IP 192.168.4.195 dengan subnet mask 255.255.255.192 (/26).',
    question_text: 'Berapakah Network ID dan Broadcast Address dari jaringan tersebut?',
    options: {
      A: 'Network 192.168.4.128 dan Broadcast 192.168.4.191',
      B: 'Network 192.168.4.192 dan Broadcast 192.168.4.255',
      C: 'Network 192.168.4.0 dan Broadcast 192.168.4.255',
      D: 'Network 192.168.4.192 dan Broadcast 192.168.4.223',
    },
    correct_option: 'B',
    explanation:
      'Blok /26 berukuran 64: 0, 64, 128, 192. Alamat .195 masuk ke blok terakhir (192–255), sehingga Network ID = 192.168.4.192 dan Broadcast = 192.168.4.255.',
    bloom_level: 'C2',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_03',
    indicator_id: 'ind_1_3',
    stimulus_text:
      'Seorang siswa mengonfigurasi laptop dengan IP 192.168.30.100/26, namun menuliskan Default Gateway 192.168.30.1.',
    question_text: 'Apakah laptop tersebut dapat mengirim paket ke internet melalui gateway itu?',
    options: {
      A: 'Ya, karena masih berada pada angka 192.168.30',
      B: 'Tidak, karena .100 berada di subnet .64/26 sedangkan .1 berada di subnet .0/26',
      C: 'Ya, selama menggunakan kabel LAN kategori 6',
      D: 'Tidak, karena alamat gateway wajib selalu berakhir .254',
    },
    correct_option: 'B',
    explanation:
      'Prefix /26 membagi jaringan menjadi blok kelipatan 64. Laptop (.100) berada di subnet 192.168.30.64/26 (.65–.126), sehingga gateway yang valid seharusnya di rentang tersebut (misalnya .65).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_04',
    indicator_id: 'ind_1_2',
    stimulus_text:
      'Jaringan ruang perpustakaan menggunakan alamat IP 10.10.5.33/27.',
    question_text: 'Alamat host usable PERTAMA pada subnet tersebut adalah...',
    options: {
      A: '10.10.5.1',
      B: '10.10.5.32',
      C: '10.10.5.33',
      D: '10.10.5.62',
    },
    correct_option: 'C',
    explanation:
      'Blok /27 berukuran 32: 0–31, 32–63. Network ID = 10.10.5.32, sehingga host usable pertama adalah 10.10.5.33.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },

  // Misi 2: Subnetting & CIDR (IND-2.1, IND-2.2, IND-2.3)
  {
    id: 'q_lat_05',
    indicator_id: 'ind_2_1',
    stimulus_text:
      'Daftar inventaris IP sekolah mencatat subnet server lokal menggunakan prefix /25.',
    question_text: 'Nilai subnet mask desimal bertitik dari prefix /25 adalah...',
    options: {
      A: '255.255.255.0',
      B: '255.255.255.128',
      C: '255.255.255.192',
      D: '255.255.255.224',
    },
    correct_option: 'B',
    explanation:
      'Prefix /25 memiliki 1 bit bernilai 1 pada oktet keempat (10000000₂ = 128), sehingga subnet mask-nya adalah 255.255.255.128.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_06',
    indicator_id: 'ind_2_2',
    stimulus_text:
      'Satu subnet memiliki subnet mask 255.255.255.240 (/28).',
    question_text: 'Berapa banyak alamat host usable yang dapat dipasang pada subnet ini?',
    options: {
      A: '6 host',
      B: '14 host',
      C: '16 host',
      D: '30 host',
    },
    correct_option: 'B',
    explanation:
      'Prefix /28 menyisakan 4 bit host. Jumlah host usable adalah 2⁴ − 2 = 16 − 2 = 14 host.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_07',
    indicator_id: 'ind_2_2',
    stimulus_text:
      'Jaringan ruang guru memiliki 12 komputer, 1 printer jaringan, dan 1 router gateway. Seluruh perangkat akan ditempatkan dalam satu subnet.',
    question_text: 'Apakah prefix /28 mencukupi untuk seluruh perangkat tersebut?',
    options: {
      A: 'Ya, tepat penuh 14 perangkat tanpa sisa host',
      B: 'Tidak, karena hanya tersedia 12 host',
      C: 'Ya, masih tersisa 4 alamat kosong',
      D: 'Tidak, karena /28 hanya untuk 2 router',
    },
    correct_option: 'A',
    explanation:
      'Total kebutuhan adalah 12 + 1 + 1 = 14 alamat host. Prefix /28 menyediakan tepat 14 host usable, sehingga cukup tepat penuh tanpa sisa.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_08',
    indicator_id: 'ind_2_3',
    stimulus_text:
      'Panitia lomba memerlukan subnet baru untuk menampung 18 laptop peserta, 1 komputer juri, dan 1 gateway router. Panitia juga berencana menambah 5 laptop cadangan dalam waktu dekat.',
    question_text: 'Prefix subnet manakah yang paling efisien agar seluruh perangkat (termasuk cadangan) dapat tertampung?',
    options: {
      A: '/28 (14 host usable)',
      B: '/27 (30 host usable)',
      C: '/26 (62 host usable)',
      D: '/29 (6 host usable)',
    },
    correct_option: 'B',
    explanation:
      'Kebutuhan total adalah 18 + 1 + 1 + 5 = 25 host. Prefix /27 menyediakan 30 host usable sehingga paling pas dan efisien.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },

  // Misi 3: Membaca Tabel Routing (IND-3.1, IND-3.2, IND-3.3)
  {
    id: 'q_lat_09',
    indicator_id: 'ind_3_1',
    stimulus_text:
      'Dalam tabel routing, setiap baris memiliki keterangan sumber informasi rute seperti Connected (C), Static (S), atau OSPF (O).',
    question_text: 'Apa arti entri dengan kode "C" (Connected) pada sebuah tabel routing?',
    options: {
      A: 'Jaringan dimasukkan secara manual oleh administrator',
      B: 'Jaringan terhubung langsung ke salah satu antarmuka aktif router tersebut',
      C: 'Jaringan sedang mengalami gangguan kabel',
      D: 'Jaringan hanya dapat diakses pada jam kerja',
    },
    correct_option: 'B',
    explanation:
      'Kode C (Connected) muncul otomatis ketika sebuah antarmuka router diberi alamat IP dan berada dalam status aktif (up/up).',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_10',
    indicator_id: 'ind_3_2',
    stimulus_text:
      'Perhatikan tabel routing pada Router-SMK berikut untuk menentukan penerusan paket.',
    stimulus_table: {
      title: 'Tabel Routing Router-SMK',
      headers: ['Kode', 'Network Tujuan', 'Next-Hop', 'Interface'],
      rows: [
        ['C', '10.1.1.0/30', 'directly connected', 'Se0/0'],
        ['C', '10.1.2.0/30', 'directly connected', 'Se0/1'],
        ['S', '172.16.10.0/25', '10.1.1.2', 'Se0/0'],
        ['S', '172.16.10.128/25', '10.1.2.2', 'Se0/1'],
      ],
    },
    question_text:
      'Jika ada paket dengan tujuan 172.16.10.90, ke next-hop dan interface mana paket dikirim?',
    options: {
      A: 'Next-hop 10.1.1.2 via Se0/0',
      B: 'Next-hop 10.1.2.2 via Se0/1',
      C: 'Directly connected via Se0/0',
      D: 'Tidak ditemukan rute',
    },
    correct_option: 'A',
    explanation:
      'Alamat 172.16.10.90 masuk dalam subnet 172.16.10.0/25 (rentang .0–.127), sehingga diteruskan ke 10.1.1.2 melalui interface Se0/0.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_11',
    indicator_id: 'ind_3_3',
    stimulus_text:
      'Amati topologi dua subnet yang memakai alamat 192.168.1.0/24 (Subnet A) dan 192.168.2.0/24 (Subnet B).',
    stimulus_diagram: 'dual_subnet_photo',
    question_text:
      'Bila PC1 (192.168.1.10) mengirim paket ke PC4 (192.168.2.11), perangkat mana yang bertugas memilih jalur melintasi tautan WAN 192.168.3.0/30?',
    options: {
      A: 'Switch A',
      B: 'Router R1',
      C: 'Switch B',
      D: 'PC2',
    },
    correct_option: 'B',
    explanation:
      'Router R1 bertindak sebagai gateway bagi Subnet A dan memiliki tabel routing untuk mengirim paket melintasi tautan WAN menuju R2.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_12',
    indicator_id: 'ind_3_2',
    stimulus_text:
      'Pada Router-X terdapat rute statis S 192.168.99.0/24 menuju next-hop 172.16.0.2.',
    question_text:
      'Apakah alamat tujuan 192.168.99.200 cocok dengan rute tersebut?',
    options: {
      A: 'Ya, diteruskan ke 172.16.0.2',
      B: 'Tidak, karena /24 hanya sampai .128',
      C: 'Tidak, karena berbeda kelas',
      D: 'Ya, tetapi dibuang di interface lokal',
    },
    correct_option: 'A',
    explanation:
      'Prefix /24 mencakup seluruh alamat 192.168.99.0 hingga 192.168.99.255, jadi .200 cocok dan diteruskan ke 172.16.0.2.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },

  // Misi 4: Routing Statis & Rute Balik (IND-4.1, IND-4.2, IND-4.3)
  {
    id: 'q_lat_13',
    indicator_id: 'ind_4_1',
    stimulus_text:
      'Routing statis sangat umum diterapkan pada jaringan cabang kecil yang hanya memiliki satu jalur keluar (stub network) menuju router pusat.',
    question_text: 'Keunggulan utama routing statis dibanding dinamis pada kondisi tersebut adalah...',
    options: {
      A: 'Penggunaan CPU dan bandwidth lebih ringan serta kontrol jalur sepenuhnya di tangan admin',
      B: 'Otomatis mendeteksi 100 jalur baru dari ISP tanpa konfigurasi',
      C: 'Tidak membutuhkan alamat IP pada antarmuka router',
      D: 'Mempercepat kecepatan kabel UTP melebihi batas fisiknya',
    },
    correct_option: 'A',
    explanation:
      'Routing statis tidak mengirimkan paket hello/update routing antar router sehingga hemat resource dan aman untuk jaringan sederhana.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_14',
    indicator_id: 'ind_4_2',
    stimulus_text:
      'Perhatikan topologi segitiga R1–R2–R3. Tautan R1–R2 menggunakan 10.10.10.0/30 (R1=.1, R2=.2). Di belakang R2 terdapat LAN B 192.168.20.0/24.',
    stimulus_diagram: 'triangle_static',
    question_text:
      'Untuk menambahkan rute statis di R1 agar menjangkau LAN B lewat R2, pasangan parameter yang benar adalah...',
    options: {
      A: 'Destination: 192.168.20.0/24 | Next-Hop: 10.10.10.2',
      B: 'Destination: 192.168.20.0/24 | Next-Hop: 10.10.10.1',
      C: 'Destination: 192.168.10.0/24 | Next-Hop: 10.10.10.2',
      D: 'Destination: 10.10.10.0/30 | Next-Hop: 192.168.20.1',
    },
    correct_option: 'A',
    explanation:
      'Router R1 perlu mengetahui Network tujuan (LAN B: 192.168.20.0/24) dan IP router tetangga yang terhubung langsung (R2: 10.10.10.2).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_15',
    indicator_id: 'ind_4_3',
    stimulus_text:
      'PC-1 (di LAN A, 192.168.10.0/24) berhasil mengirim paket request ke Server (di LAN B, 192.168.20.0/24), tetapi paket balasan dari Server tidak pernah sampai kembali ke PC-1.',
    question_text: 'Langkah perbaikan paling tepat pada router sisi LAN B (R2) adalah...',
    options: {
      A: 'Menambahkan rute balik ke 192.168.10.0/24 melalui next-hop R1',
      B: 'Mengubah subnet mask Server menjadi /32',
      C: 'Menghapus rute menuju LAN B pada R1',
      D: 'Mematikan antarmuka LAN B pada R2',
    },
    correct_option: 'A',
    explanation:
      'Konektivitas dua arah membutuhkan rute pergi di R1 dan rute balik (return route) di R2 menuju jaringan asal 192.168.10.0/24.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },

  // Misi 5: Default Route & Longest Prefix Match (IND-5.1, IND-5.2, IND-5.3)
  {
    id: 'q_lat_16',
    indicator_id: 'ind_5_1',
    stimulus_text:
      'Sebuah router cabang hanya terhubung ke satu router pusat untuk mengakses seluruh jaringan lain dan internet.',
    question_text: 'Notasi jaringan dan prefix untuk menulis default route IPv4 adalah...',
    options: {
      A: '255.255.255.255/32',
      B: '0.0.0.0/0',
      C: '127.0.0.1/8',
      D: '192.168.0.0/16',
    },
    correct_option: 'B',
    explanation:
      'Default route IPv4 selalu direpresentasikan dengan 0.0.0.0/0 (mask 0.0.0.0) karena cocok dengan seluruh kemungkinan alamat IP tujuan.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_17',
    indicator_id: 'ind_5_2',
    stimulus_text:
      'Router memiliki entri: 10.20.0.0/16 (via R2), 10.20.4.0/24 (via R3), dan 10.20.4.128/25 (via R4).',
    question_text:
      'Jika ada paket dengan tujuan 10.20.4.200, router akan memilih jalur melalui router mana?',
    options: {
      A: 'R2 (/16)',
      B: 'R3 (/24)',
      C: 'R4 (/25)',
      D: 'Paket dikirim ke ketiga router sekaligus',
    },
    correct_option: 'C',
    explanation:
      'Ketiga entri cocok dengan 10.20.4.200. Berdasarkan longest prefix match, prefix paling panjang yaitu /25 menang sehingga paket dikirim via R4.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_18',
    indicator_id: 'ind_5_3',
    stimulus_text:
      'Router kantor hanya memiliki dua rute connected (192.168.1.0/24 dan 192.168.2.0/24) dan BELUM memiliki default route 0.0.0.0/0.',
    question_text: 'Apa yang terjadi saat pengguna mencoba mengakses alamat 104.26.10.228?',
    options: {
      A: 'Paket otomatis dikirim keluar melalui antarmuka pertama',
      B: 'Paket dibuang (dropped) oleh router',
      C: 'Router membuat default route sendiri tanpa izin',
      D: 'Paket dikirim ke 192.168.2.255',
    },
    correct_option: 'B',
    explanation:
      'Jika tidak ada rute spesifik yang cocok dan tidak ada default route (0.0.0.0/0), router tidak tahu ke mana meneruskan paket sehingga paket dibuang.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },

  // Misi 6: Routing Dinamis & Metrik (IND-6.1, IND-6.2, IND-6.3)
  {
    id: 'q_lat_19',
    indicator_id: 'ind_6_1',
    stimulus_text:
      'Di sebuah kawasan industri terdapat 24 router antar gedung. Jaringan harus tetap stabil ketika salah satu kabel antar gedung terputus.',
    question_text: 'Karakteristik routing dinamis yang paling membantu pada kondisi tersebut adalah...',
    options: {
      A: 'Menghitung ulang dan memperbarui jalur alternatif secara otomatis',
      B: 'Mengharuskan teknisi datang ke tiap router untuk mengetik rute ulang',
      C: 'Membatasi jumlah maksimum router menjadi 2 buah',
      D: 'Menyimpan konfigurasi hanya pada komputer klien',
    },
    correct_option: 'A',
    explanation:
      'Protokol routing dinamis saling bertukar informasi topologi dan melakukan re-konvergensi otomatis saat terjadi putusnya tautan.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_20',
    indicator_id: 'ind_6_2',
    stimulus_text:
      'Pada protokol distance-vector, Jalur A melewati 4 router perantara (bandwidth 1 Gbps), sedangkan Jalur B melewati 2 router perantara (bandwidth 10 Mbps).',
    question_text: 'Berdasarkan metrik hop count murni, jalur mana yang dipilih RIP?',
    options: {
      A: 'Jalur A karena bandwidth lebih tinggi',
      B: 'Jalur B karena jumlah hop lebih sedikit',
      C: 'Kedua jalur selalu ditolak',
      D: 'RIP memilih jalur dengan IP terkecil',
    },
    correct_option: 'B',
    explanation:
      'RIP hanya mempertimbangkan jumlah hop (lompatan router) dan mengabaikan perbedaan bandwidth, sehingga Jalur B tetap dipilih.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_21',
    indicator_id: 'ind_6_3',
    stimulus_text:
      'Dua jalur OSPF dari R-Pusat menuju R-Gudang:\n• Jalur 1: segmen cost 5 + 15 + 10\n• Jalur 2: segmen cost 25 + 10',
    stimulus_diagram: 'dynamic_ospf',
    question_text: 'Berapakah total cost masing-masing dan jalur manakah yang dipilih OSPF?',
    options: {
      A: 'Jalur 1 (cost 30) dipilih karena lebih kecil dari Jalur 2 (cost 35)',
      B: 'Jalur 2 (cost 35) dipilih karena segmen lebih sedikit',
      C: 'Jalur 1 (cost 30) dan Jalur 2 (cost 35) ditolak',
      D: 'Keduanya sama-sama bernilai cost 30',
    },
    correct_option: 'A',
    explanation:
      'Total cost Jalur 1 = 5 + 15 + 10 = 30. Total cost Jalur 2 = 25 + 10 = 35. OSPF memilih akumulasi cost terkecil yaitu Jalur 1 (30).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },

  // Misi 7: Troubleshooting & Efisiensi Routing (IND-7.1, IND-7.2, IND-7.3)
  {
    id: 'q_lat_22',
    indicator_id: 'ind_7_1',
    stimulus_text:
      'Siswa melaporkan bisa melakukan ping ke alamat gateway lokal 192.168.5.1, tetapi gagal ping ke server web sekolah di jaringan lain 192.168.50.10.',
    question_text: 'Bagian konfigurasi mana yang paling perlu diperiksa terlebih dahulu oleh teknisi?',
    options: {
      A: 'Monitor dan keyboard PC siswa',
      B: 'Tabel routing pada router untuk memastikan rute ke 192.168.50.0/24 dan rute balik tersedia',
      C: 'Kabel listrik yang terhubung ke switch lokal',
      D: 'Kecerahan layar laptop siswa',
    },
    correct_option: 'B',
    explanation:
      'Ping ke gateway lokal berhasil membuktikan koneksi LAN dan IP host sudah benar. Kegagalan ke subnet lain menunjukkan masalah di tabel routing (rute pergi atau rute balik).',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_23',
    indicator_id: 'ind_7_2',
    stimulus_text:
      'Dalam subnet 192.168.25.128/25, router dikonfigurasi sebagai 192.168.25.129. Seorang siswa memberi PC-A alamat IP 192.168.25.128.',
    question_text: 'Kesalahan apa yang terjadi pada konfigurasi PC-A?',
    options: {
      A: 'Alamat tersebut merupakan Network ID, bukan alamat host usable',
      B: 'Alamat tersebut berada di luar kelas C',
      C: 'Alamat tersebut adalah default route',
      D: 'Tidak ada kesalahan sama sekali',
    },
    correct_option: 'A',
    explanation:
      'Alamat 192.168.25.128 adalah Network ID pada subnet /25 (host usable dimulai dari .129 sampai .254), sehingga tidak dapat dipakai oleh PC.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_24',
    indicator_id: 'ind_7_2',
    stimulus_text:
      'PC-1 memiliki IP 192.168.10.20/24 dan gateway 192.168.10.1. Sementara router lokal justru diberi IP 192.168.11.1/24.',
    question_text: 'Apa dampak dari ketidaksesuaian tersebut?',
    options: {
      A: 'PC-1 tidak dapat menjangkau gateway karena berbeda subnet',
      B: 'Kecepatan akses internet bertambah dua kali lipat',
      C: 'Router otomatis mengganti IP-nya menjadi 192.168.10.1',
      D: 'PC-1 tetap bisa mengakses seluruh jaringan remote',
    },
    correct_option: 'A',
    explanation:
      'Default Gateway wajib berada satu subnet dengan IP perangkat host. Karena 192.168.10.x/24 dan 192.168.11.x/24 berbeda jaringan, PC-1 gagal keluar LAN.',
    bloom_level: 'C3',
    difficulty: 'mudah',
    pool: 'latihan',
    is_archived: false,
  },
  {
    id: 'q_lat_25',
    indicator_id: 'ind_7_3',
    stimulus_text:
      'Jaringan sekolah menghubungkan tiga gedung (Utama, Timur, Barat) dalam bentuk segitiga. Admin ingin memastikan saat jalur Utama–Timur putus, trafik otomatis memutar lewat Gedung Barat.',
    stimulus_diagram: 'triangle_static',
    question_text: 'Evaluasi strategi terbaik agar pemulihan jalur berjalan paling andal adalah...',
    options: {
      A: 'Mengaktifkan routing dinamis (mis. OSPF) atau menambahkan floating static route sebagai jalur cadangan',
      B: 'Hanya menggunakan satu rute statis tanpa jalur cadangan',
      C: 'Menonaktifkan port cadangan pada Gedung Barat selamanya',
      D: 'Menyamakan seluruh IP perangkat di ketiga gedung',
    },
    correct_option: 'A',
    explanation:
      'Memanfaatkan routing dinamis atau floating static route pada topologi segitiga memungkinkan trafik berpindah otomatis melewati jalur cadangan saat link utama putus.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'latihan',
    is_archived: false,
  },
];
