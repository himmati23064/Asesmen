import { Question } from '../types';

/**
 * 20 Butir Posttest Paralel:
 * - 10 Literasi Membaca
 * - 10 Numerasi
 * Berpasangan dengan 20 butir pretest untuk perhitungan N-Gain.
 */
export const POSTTEST_QUESTIONS: Question[] = [
  // 1. IND-1.1 (Literasi)
  {
    id: 'q_post_01',
    indicator_id: 'ind_1_1',
    stimulus_text:
      'Seluruh laptop guru di Gedung B terhubung ke access point lokal untuk mencetak dokumen ke printer ruang guru. Ketika guru membuka aplikasi e-rapor yang disimpan di server Gedung A, paket data terlebih dahulu dikirim menuju alamat IP antarmuka router Gedung B.',
    stimulus_diagram: 'subnet_gateway',
    question_text: 'Peran alamat IP antarmuka router Gedung B pada skenario tersebut adalah sebagai...',
    options: {
      A: 'Network ID lokal',
      B: 'Default Gateway',
      C: 'Alamat Broadcast subnet',
      D: 'Alamat Host printer',
    },
    correct_option: 'B',
    explanation:
      'Antarmuka router di jaringan lokal berfungsi sebagai Default Gateway yang menerima paket menuju jaringan berbeda.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 2. IND-1.2 (Numerasi)
  {
    id: 'q_post_02',
    indicator_id: 'ind_1_2',
    stimulus_text: 'Sebuah server absensi menggunakan alamat IP 192.168.15.140 dengan subnet mask 255.255.255.192 (/26).',
    question_text: 'Berapakah Network ID dari subnet tempat server tersebut berada?',
    options: {
      A: '192.168.15.64',
      B: '192.168.15.128',
      C: '192.168.15.140',
      D: '192.168.15.192',
    },
    correct_option: 'B',
    explanation:
      'Prefix /26 memiliki ukuran blok 64 (0, 64, 128, 192). Karena 140 berada di antara 128 dan 191, Network ID-nya adalah 192.168.15.128.',
    bloom_level: 'C2',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 3. IND-1.3 (Numerasi)
  {
    id: 'q_post_03',
    indicator_id: 'ind_1_3',
    stimulus_text: 'Komputer Lab-12 memiliki konfigurasi IP 192.168.22.35/27.',
    question_text: 'Pilihan Default Gateway manakah yang berada satu subnet dengan komputer tersebut?',
    options: {
      A: '192.168.22.1',
      B: '192.168.22.33',
      C: '192.168.22.63',
      D: '192.168.22.65',
    },
    correct_option: 'B',
    explanation:
      'Subnet /27 (blok 32) untuk .35 adalah 192.168.22.32–.63 (usable .33–.62). Hanya 192.168.22.33 yang berada di subnet host yang sama.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 4. IND-2.1 (Numerasi)
  {
    id: 'q_post_04',
    indicator_id: 'ind_2_1',
    stimulus_text: 'Blok jaringan ruang server dicatat menggunakan notasi CIDR 10.50.10.0/27.',
    question_text: 'Bentuk subnet mask desimal bertitik untuk prefix /27 adalah...',
    options: {
      A: '255.255.255.192',
      B: '255.255.255.224',
      C: '255.255.255.240',
      D: '255.255.255.248',
    },
    correct_option: 'B',
    explanation:
      'Prefix /27 berarti 3 bit bernilai 1 di oktet keempat (11100000₂ = 128 + 64 + 32 = 224), sehingga mask adalah 255.255.255.224.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 5. IND-2.2 (Numerasi)
  {
    id: 'q_post_05',
    indicator_id: 'ind_2_2',
    stimulus_text: 'Sebuah subnet 172.16.20.0/26 mengalokasikan 1 alamat IP pertama untuk gateway router dan 1 alamat untuk server DNS lokal.',
    question_text: 'Berapa sisa alamat IP host usable yang dapat digunakan oleh komputer klien?',
    options: {
      A: '60 alamat IP',
      B: '62 alamat IP',
      C: '64 alamat IP',
      D: '30 alamat IP',
    },
    correct_option: 'A',
    explanation:
      'Prefix /26 menyediakan 2⁶ − 2 = 62 host usable. Dikurangi 2 perangkat (gateway & DNS), tersisa 62 − 2 = 60 alamat IP.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 6. IND-2.3 (Literasi)
  {
    id: 'q_post_06',
    indicator_id: 'ind_2_3',
    stimulus_text:
      'Laboratorium Bahasa baru akan diisi 26 komputer siswa, 1 komputer instruktur, 1 printer jaringan, dan 1 antarmuka router sebagai gateway. Sekolah ingin menggunakan subnet paling efisien tanpa kekurangan alamat.',
    question_text: 'Notasi prefix CIDR manakah yang paling sesuai berdasarkan kebutuhan di atas?',
    options: {
      A: '/28 (14 host usable)',
      B: '/27 (30 host usable)',
      C: '/26 (62 host usable)',
      D: '/25 (126 host usable)',
    },
    correct_option: 'B',
    explanation:
      'Total perangkat = 26 + 1 + 1 + 1 = 29 host. Prefix /27 (30 host usable) mencukupi kebutuhan dan merupakan pilihan paling hemat.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 7. IND-3.1 (Literasi)
  {
    id: 'q_post_07',
    indicator_id: 'ind_3_1',
    stimulus_text: 'Amati cuplikan tabel routing pada Router-Utama berikut.',
    stimulus_table: {
      title: 'Tabel Routing Router-Utama',
      headers: ['Kode', 'Destination Network', 'Next-Hop', 'Exit Interface'],
      rows: [
        ['C', '192.168.5.0/24', 'directly connected', 'Gig0/0'],
        ['C', '10.20.1.0/30', 'directly connected', 'Se0/1'],
        ['S', '192.168.35.0/24', '10.20.1.2', 'Se0/1'],
      ],
    },
    question_text: 'Melalui interface manakah paket menuju 192.168.35.12 akan dikeluarkan?',
    options: {
      A: 'Gig0/0',
      B: 'Se0/1',
      C: 'Lo0',
      D: 'Dibuang router',
    },
    correct_option: 'B',
    explanation:
      'Tujuan 192.168.35.12 cocok dengan baris S 192.168.35.0/24 yang memiliki exit interface Se0/1.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 8. IND-3.2 (Numerasi)
  {
    id: 'q_post_08',
    indicator_id: 'ind_3_2',
    stimulus_text: 'Perhatikan entri rute statis pada Router-Distribusi berikut.',
    stimulus_table: {
      title: 'Tabel Routing Router-Distribusi',
      headers: ['Kode', 'Destination Network', 'Next-Hop', 'Interface'],
      rows: [
        ['S', '192.168.40.0/26', '10.5.1.2', 'Se0/0'],
        ['S', '192.168.40.64/26', '10.5.2.2', 'Se0/1'],
        ['S', '192.168.40.128/26', '10.5.3.2', 'Se0/2'],
      ],
    },
    question_text: 'Paket dengan IP tujuan 192.168.40.88 akan diteruskan ke next-hop mana?',
    options: {
      A: '10.5.1.2',
      B: '10.5.2.2',
      C: '10.5.3.2',
      D: '192.168.40.65',
    },
    correct_option: 'B',
    explanation:
      'Alamat .88 berada di rentang 192.168.40.64/26 (.64–.127), sehingga diteruskan ke next-hop 10.5.2.2.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 9. IND-3.3 (Literasi)
  {
    id: 'q_post_09',
    indicator_id: 'ind_3_3',
    stimulus_text: 'Perhatikan diagram topologi dua jaringan lokal (Subnet A dan Subnet B) yang dihubungkan Router R1 dan R2.',
    stimulus_diagram: 'dual_lan',
    question_text:
      'Saat PC-3 di Subnet B membalas data menuju PC-1 di Subnet A, urutan lintasan yang benar adalah...',
    options: {
      A: 'PC-3 → Switch B → R2 → R1 → Switch A → PC-1',
      B: 'PC-3 → R1 → R2 → Switch A → PC-1',
      C: 'PC-3 → Switch B → Switch A → PC-1',
      D: 'PC-3 → R2 → Switch B → R1 → PC-1',
    },
    correct_option: 'A',
    explanation:
      'Paket keluar melalui Switch B ke gateway R2, menyeberangi link WAN menuju R1, lalu masuk ke Switch A dan tiba di PC-1.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 10. IND-4.1 (Literasi)
  {
    id: 'q_post_10',
    indicator_id: 'ind_4_1',
    stimulus_text:
      'Seorang administrator mengelola dua router yang terhubung tetap dan jarang berubah topologi. Ia menuliskan jalur tujuan secara manual pada masing-masing router agar tidak ada trafik tambahan pertukaran tabel routing.',
    question_text: 'Mengapa pendekatan tersebut sesuai dengan karakteristik routing statis?',
    options: {
      A: 'Routing statis tidak membebani bandwidth untuk pembaruan rute berkala dan cocok bagi jaringan kecil yang stabil',
      B: 'Routing statis otomatis berpindah jalur ketika kabel putus',
      C: 'Routing statis memerlukan minimal 20 router agar aktif',
      D: 'Routing statis menggantikan fungsi DNS server',
    },
    correct_option: 'A',
    explanation:
      'Pada jaringan kecil dengan topologi stabil, routing statis sangat efisien karena minim overhead dan mudah dikontrol.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 11. IND-4.2 (Numerasi)
  {
    id: 'q_post_11',
    indicator_id: 'ind_4_2',
    stimulus_text:
      'R1 dan R2 terhubung melalui tautan 172.16.10.0/30 (IP R1 = 172.16.10.1, IP R2 = 172.16.10.2). Di belakang R2 terdapat LAN Bengkel Otomotif 192.168.70.0/25.',
    stimulus_diagram: 'dual_lan',
    question_text: 'Entri rute statis yang tepat di R1 agar mencapai LAN Bengkel Otomotif adalah...',
    options: {
      A: 'Tujuan 192.168.70.0/25 → Next-Hop 172.16.10.2',
      B: 'Tujuan 192.168.70.0/25 → Next-Hop 172.16.10.1',
      C: 'Tujuan 172.16.10.0/30 → Next-Hop 192.168.70.1',
      D: 'Tujuan 192.168.70.1/32 → Next-Hop 172.16.10.1',
    },
    correct_option: 'A',
    explanation:
      'Parameter next-hop di R1 harus menunjuk ke alamat antarmuka router tetangga (R2 = 172.16.10.2) untuk subnet tujuan 192.168.70.0/25.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 12. IND-4.3 (Numerasi)
  {
    id: 'q_post_12',
    indicator_id: 'ind_4_3',
    stimulus_text:
      'Pada topologi segitiga, R1 sudah memiliki rute statis menuju LAN B (192.168.20.0/24) lewat R2 (10.10.10.2). Namun uji ping dari LAN A (192.168.10.0/24) ke LAN B gagal karena balasan tidak kembali.',
    stimulus_diagram: 'triangle_static',
    question_text: 'Entri rute balik manakah yang harus ditambahkan pada tabel routing R2?',
    options: {
      A: 'Tujuan 192.168.10.0/24 → Next-Hop 10.10.10.1',
      B: 'Tujuan 192.168.20.0/24 → Next-Hop 10.10.10.2',
      C: 'Tujuan 10.10.10.0/30 → Next-Hop 192.168.20.1',
      D: 'Tujuan 192.168.10.0/24 → Next-Hop 192.168.20.2',
    },
    correct_option: 'A',
    explanation:
      'Agar balasan ICMP kembali ke LAN A, R2 membutuhkan entri rute balik menuju 192.168.10.0/24 melalui IP antarmuka R1 (10.10.10.1).',
    bloom_level: 'C3',
    difficulty: 'sulit',
    pool: 'posttest',
    is_archived: false,
  },
  // 13. IND-5.1 (Literasi)
  {
    id: 'q_post_13',
    indicator_id: 'ind_5_1',
    stimulus_text:
      'Router gateway sekolah menambahkan satu baris default route 0.0.0.0/0 ke modem ISP agar siswa dapat mengakses situs pembelajaran di seluruh dunia.',
    question_text: 'Manakah pernyataan yang paling tepat menjelaskan fungsi baris 0.0.0.0/0 tersebut?',
    options: {
      A: 'Menangkap seluruh tujuan yang tidak tercantum di rute spesifik dan meneruskannya ke ISP',
      B: 'Menggantikan fungsi semua alamat lokal di dalam LAN',
      C: 'Menghalangi seluruh koneksi internet yang masuk',
      D: 'Mengurangi ukuran subnet mask lokal menjadi /32',
    },
    correct_option: 'A',
    explanation:
      'Default route menjadi pilihan terakhir bagi semua trafik ke jaringan luar yang belum memiliki entri rute spesifik di tabel routing.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 14. IND-5.2 (Numerasi)
  {
    id: 'q_post_14',
    indicator_id: 'ind_5_2',
    stimulus_text: 'Router memiliki empat rute kandidat untuk sebuah paket dengan IP tujuan 192.168.8.135.',
    stimulus_table: {
      title: 'Kandidat Prefix Tabel Routing',
      headers: ['No', 'Destination Prefix', 'Next-Hop'],
      rows: [
        ['1', '0.0.0.0/0', '202.10.1.1'],
        ['2', '192.168.0.0/16', '10.0.1.2'],
        ['3', '192.168.8.0/24', '10.0.2.2'],
        ['4', '192.168.8.128/25', '10.0.3.2'],
      ],
    },
    question_text: 'Berdasarkan longest prefix match, next-hop manakah yang terpilih?',
    options: {
      A: '202.10.1.1',
      B: '10.0.1.2',
      C: '10.0.2.2',
      D: '10.0.3.2',
    },
    correct_option: 'D',
    explanation:
      'Alamat 192.168.8.135 cocok dengan keempat baris. Prefix terpanjang adalah /25 (mencakup .128–.255), sehingga next-hop yang dipilih adalah 10.0.3.2.',
    bloom_level: 'C3',
    difficulty: 'sulit',
    pool: 'posttest',
    is_archived: false,
  },
  // 15. IND-6.1 (Literasi)
  {
    id: 'q_post_15',
    indicator_id: 'ind_6_1',
    stimulus_text:
      'Sebuah perusahaan ekspedisi memiliki 15 kantor cabang yang saling terhubung melalui banyak jalur fiber. Tim IT ingin memastikan perubahan rute berjalan otomatis saat ada pemeliharaan jalur tanpa mengetik ulang rute di setiap router.',
    question_text: 'Metode routing apakah yang paling tepat diterapkan oleh tim IT tersebut?',
    options: {
      A: 'Routing dinamis (misalnya OSPF)',
      B: 'Routing statis tanpa jalur cadangan',
      C: 'Penghapusan tabel routing secara berkala',
      D: 'Penggunaan hub pasif di antar cabang',
    },
    correct_option: 'A',
    explanation:
      'Routing dinamis tepat untuk skala jaringan banyak router yang menuntut konvergensi otomatis ketika terjadi perubahan jalur.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 16. IND-5.3 (Literasi)
  {
    id: 'q_post_16',
    indicator_id: 'ind_5_3',
    stimulus_text:
      'Sebuah tabel routing cabang hanya memuat dua rute lokal (192.168.10.0/24 dan 192.168.20.0/24) serta satu rute default 0.0.0.0/0 ke ISP melalui 203.0.113.1. Datang permintaan koneksi menuju 198.51.100.42.',
    question_text: 'Keputusan apa yang diambil oleh router berdasarkan isi tabel routing tersebut?',
    options: {
      A: 'Meneruskan paket ke 203.0.113.1 karena tidak cocok dengan rute lokal',
      B: 'Menolak paket karena 198.51.100.42 bukan alamat privat',
      C: 'Mengirim paket secara acak ke 192.168.10.0/24',
      D: 'Menunggu administrator memasukkan rute /32',
    },
    correct_option: 'A',
    explanation:
      'Karena 198.51.100.42 tidak cocok dengan kedua rute spesifik lokal, router mengarahkan paket melalui default route 0.0.0.0/0 ke 203.0.113.1.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 17. IND-6.3 (Numerasi)
  {
    id: 'q_post_17',
    indicator_id: 'ind_6_3',
    stimulus_text: 'Amati perbandingan akumulasi cost OSPF dari R1 menuju R4 berikut.',
    stimulus_diagram: 'dynamic_ospf',
    stimulus_table: {
      title: 'Nilai Cost Tautan OSPF',
      headers: ['Jalur', 'Rute', 'Cost Tiap Segmen'],
      rows: [
        ['Jalur A', 'R1 → R2 → R4', '20 + 20'],
        ['Jalur B', 'R1 → R3 → R4', '50 + 5'],
        ['Jalur C', 'R1 → R2 → R3 → R4', '20 + 5 + 5'],
      ],
    },
    question_text: 'Jalur manakah yang dipilih OSPF?',
    options: {
      A: 'Jalur A (cost 40)',
      B: 'Jalur B (cost 55)',
      C: 'Jalur C (cost 30)',
      D: 'Jalur A dan B bergantian',
    },
    correct_option: 'C',
    explanation:
      'Akumulasi cost Jalur C adalah 20 + 5 + 5 = 30, lebih rendah daripada Jalur A (40) dan Jalur B (55).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 18. IND-7.1 (Literasi)
  {
    id: 'q_post_18',
    indicator_id: 'ind_7_1',
    stimulus_text:
      'Catatan teknisi: "Komputer di Ruang Animasi bisa mengakses printer lokal di ruang yang sama, tetapi seluruh komputer tidak dapat membuka portal LMS sekolah di subnet yang berbeda. Setelah dicek, kolom Default Gateway pada semua komputer kosong."',
    question_text: 'Berdasarkan catatan tersebut, apa penyebab utama gangguan?',
    options: {
      A: 'Perangkat tidak memiliki alamat router tujuan untuk meneruskan paket lintas subnet',
      B: 'Printer lokal menghambat sinyal kabel menuju router',
      C: 'Portal LMS tidak menerima alamat IP lokal',
      D: 'Resolusi layar komputer terlalu tinggi',
    },
    correct_option: 'A',
    explanation:
      'Tanpa konfigurasi Default Gateway, host hanya mampu berkomunikasi dalam subnet lokalnya sendiri dan tidak bisa mengirim paket ke subnet lain.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'posttest',
    is_archived: false,
  },
  // 19. IND-7.2 (Numerasi)
  {
    id: 'q_post_19',
    indicator_id: 'ind_7_2',
    stimulus_text: 'Audit konfigurasi IP ruang multimedia pada jaringan 192.168.14.64/26 (Gateway = 192.168.14.65).',
    stimulus_table: {
      title: 'Audit IP Ruang Multimedia',
      headers: ['Host', 'IP Address', 'Subnet Mask', 'Gateway'],
      rows: [
        ['PC-1', '192.168.14.70', '255.255.255.192', '192.168.14.65'],
        ['PC-2', '192.168.14.99', '255.255.255.192', '192.168.14.65'],
        ['PC-3', '192.168.14.127', '255.255.255.192', '192.168.14.65'],
        ['PC-4', '192.168.14.110', '255.255.255.192', '192.168.14.65'],
      ],
    },
    question_text: 'Perangkat manakah yang tidak valid karena memakai alamat Broadcast?',
    options: {
      A: 'PC-1',
      B: 'PC-2',
      C: 'PC-3',
      D: 'PC-4',
    },
    correct_option: 'C',
    explanation:
      'Subnet 192.168.14.64/26 memiliki host usable .65–.126 dan alamat Broadcast 192.168.14.127, sehingga konfigurasi PC-3 tidak valid.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
  // 20. IND-7.3 (Literasi)
  {
    id: 'q_post_20',
    indicator_id: 'ind_7_3',
    stimulus_text:
      'Rumah sakit daerah memiliki jalur koneksi utama fiber 100 Mbps menuju pusat data dan jalur cadangan seluler 15 Mbps. Kepala TI meminta jalur utama dipakai penuh setiap hari, sementara jalur cadangan mengambil alih otomatis saat fiber terganggu.',
    question_text: 'Kebijakan routing manakah yang paling tepat untuk memenuhi standar keandalan tersebut?',
    options: {
      A: 'Mengatur rute utama prioritas tinggi pada fiber dan floating backup route pada jalur seluler',
      B: 'Menghapus rute fiber saat jalur seluler siap dipakai',
      C: 'Menghubungkan seluruh trafik hanya ke jalur seluler',
      D: 'Menonaktifkan default route pada router cabang',
    },
    correct_option: 'A',
    explanation:
      'Floating static route / backup metric memastikan trafik selalu memakai jalur utama berkecepatan tinggi dan beralih otomatis ke cadangan ketika gangguan terjadi.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'posttest',
    is_archived: false,
  },
];
