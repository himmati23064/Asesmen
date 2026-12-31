import { Question } from '../types';

/**
 * 25 Butir Asesmen Diagnostik / Pretest:
 * - 10 Literasi Membaca
 * - 15 Numerasi
 * - 20 butir berpasangan N-Gain (ditandai pada SEED_ASSESSMENT_QUESTIONS), 5 butir pendalaman diagnosis
 */
export const PRETEST_QUESTIONS: Question[] = [
  // 1. IND-1.1 (Literasi)
  {
    id: 'q_pre_01',
    indicator_id: 'ind_1_1',
    stimulus_text:
      'Di Laboratorium TKJ SMKN 1 Pogalan, setiap komputer siswa terhubung ke switch lokal untuk berbagi berkas praktikum dengan teman satu ruangan. Namun, ketika siswa hendak mengakses server nilai yang berada di jaringan ruang guru, komputer harus mengirimkan paket data terlebih dahulu ke sebuah antarmuka router yang bertindak sebagai pintu keluar jaringan lokal.',
    stimulus_diagram: 'subnet_gateway',
    question_text:
      'Berdasarkan teks tersebut, komponen apa yang harus dikonfigurasi pada komputer siswa agar dapat mengirim data menuju jaringan ruang guru?',
    options: {
      A: 'Alamat Broadcast lokal',
      B: 'Default Gateway',
      C: 'Alamat Loopback (127.0.0.1)',
      D: 'Host ID pada switch',
    },
    correct_option: 'B',
    explanation:
      'Default Gateway adalah alamat IP antarmuka router pada jaringan lokal yang berfungsi sebagai pintu keluar paket menuju jaringan lain (remote network).',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 2. IND-1.2 (Numerasi)
  {
    id: 'q_pre_02',
    indicator_id: 'ind_1_2',
    stimulus_text:
      'Sebuah komputer kasir koperasi sekolah menggunakan alamat IPv4 192.168.12.78 dengan subnet mask 255.255.255.192 (/26).',
    question_text: 'Berapakah Network ID dari alamat IP komputer tersebut?',
    options: {
      A: '192.168.12.0',
      B: '192.168.12.64',
      C: '192.168.12.72',
      D: '192.168.12.127',
    },
    correct_option: 'B',
    explanation:
      'Subnet mask /26 (255.255.255.192) memiliki ukuran blok 256 − 192 = 64 (0, 64, 128, 192). Karena oktet terakhir adalah 78 (di antara 64 dan 127), maka Network ID-nya adalah 192.168.12.64.',
    bloom_level: 'C2',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 3. IND-1.2 (Numerasi) - Pendalaman
  {
    id: 'q_pre_03',
    indicator_id: 'ind_1_2',
    stimulus_text:
      'Ruang Tata Usaha menggunakan blok jaringan 192.168.50.32/27 untuk seluruh komputer administrasi.',
    question_text: 'Alamat IP manakah yang merupakan alamat Broadcast pada subnet tersebut?',
    options: {
      A: '192.168.50.62',
      B: '192.168.50.63',
      C: '192.168.50.64',
      D: '192.168.50.95',
    },
    correct_option: 'B',
    explanation:
      'Prefix /27 memiliki ukuran blok 32. Subnet dimulai dari 32 dan subnet berikutnya dimulai pada 64, sehingga alamat Broadcast adalah 64 − 1 = 192.168.50.63.',
    bloom_level: 'C2',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 4. IND-1.3 (Numerasi)
  {
    id: 'q_pre_04',
    indicator_id: 'ind_1_3',
    stimulus_text:
      'PC-Lab05 dikonfigurasi dengan IP 192.168.10.130/25. Perhatikan tabel pilihan konfigurasi Default Gateway yang diajukan teknisi.',
    stimulus_table: {
      title: 'Kandidat Konfigurasi Default Gateway',
      headers: ['Opsi', 'Alamat Gateway', 'Prefix'],
      rows: [
        ['A', '192.168.10.1', '/25'],
        ['B', '192.168.10.126', '/25'],
        ['C', '192.168.10.129', '/25'],
        ['D', '192.168.10.255', '/25'],
      ],
    },
    question_text: 'Gateway manakah yang valid agar PC-Lab05 dapat berkomunikasi ke luar jaringan lokal?',
    options: {
      A: '192.168.10.1',
      B: '192.168.10.126',
      C: '192.168.10.129',
      D: '192.168.10.255',
    },
    correct_option: 'C',
    explanation:
      'Pada /25 (blok 128), PC-Lab05 (192.168.10.130) berada di subnet 192.168.10.128–192.168.10.255. Host valid berada di .129 sampai .254, sehingga Gateway yang satu subnet adalah 192.168.10.129 (.255 adalah broadcast).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 5. IND-2.1 (Numerasi)
  {
    id: 'q_pre_05',
    indicator_id: 'ind_2_1',
    stimulus_text:
      'Pada dokumentasi jaringan antar-gedung tertulis alokasi alamat 10.20.30.0/28 untuk koneksi perangkat manajemen.',
    question_text: 'Bentuk subnet mask desimal bertitik yang setara dengan notasi /28 adalah...',
    options: {
      A: '255.255.255.224',
      B: '255.255.255.240',
      C: '255.255.255.248',
      D: '255.255.255.252',
    },
    correct_option: 'B',
    explanation:
      'Prefix /28 berarti 28 bit bernilai 1 dan 4 bit bernilai 0 pada oktet keempat (11110000₂ = 128 + 64 + 32 + 16 = 240). Jadi subnet mask adalah 255.255.255.240.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 6. IND-2.2 (Numerasi)
  {
    id: 'q_pre_06',
    indicator_id: 'ind_2_2',
    stimulus_text:
      'Sebuah ruang praktikum mendapat alokasi jaringan 172.16.8.0/27 yang satu alamat host pertamanya sudah dipakai sebagai Default Gateway router.',
    question_text: 'Berapakah jumlah maksimum alamat IP host yang masih tersedia untuk komputer siswa?',
    options: {
      A: '29 alamat IP',
      B: '30 alamat IP',
      C: '31 alamat IP',
      D: '32 alamat IP',
    },
    correct_option: 'A',
    explanation:
      'Prefix /27 menyisakan 5 bit host: 2⁵ − 2 = 30 alamat host usable. Karena 1 alamat sudah digunakan oleh router (Gateway), tersisa 30 − 1 = 29 alamat IP untuk komputer siswa.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 7. IND-2.2 (Numerasi) - Pendalaman
  {
    id: 'q_pre_07',
    indicator_id: 'ind_2_2',
    stimulus_text:
      'Tautan point-to-point antar dua router (R1 dan R2) disarankan menggunakan prefix paling hemat yang hanya menyediakan 2 alamat host usable.',
    question_text: 'Notasi prefix CIDR dan total alamat dalam satu blok untuk kebutuhan tersebut adalah...',
    options: {
      A: '/29 dengan total 8 alamat',
      B: '/30 dengan total 4 alamat',
      C: '/31 dengan total 2 alamat usable tradisional',
      D: '/28 dengan total 16 alamat',
    },
    correct_option: 'B',
    explanation:
      'Prefix /30 memiliki 2 bit host sehingga menghasilkan 2² = 4 total alamat (1 Network ID, 2 host usable untuk masing-masing antarmuka router, 1 Broadcast).',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 8. IND-2.3 (Literasi)
  {
    id: 'q_pre_08',
    indicator_id: 'ind_2_3',
    stimulus_text:
      'Kepala bengkel meminta Anda menyiapkan satu subnet khusus untuk Laboratorium Multimedia yang berisi 48 unit PC, 2 printer jaringan, 1 server lokal, dan 1 port router sebagai gateway. Pihak sekolah ingin meminimalkan pemborosan alamat IP yang tidak terpakai.',
    question_text:
      'Berdasarkan kebutuhan pada bacaan tersebut, prefix CIDR manakah yang paling efisien dan mencukupi seluruh perangkat?',
    options: {
      A: '/27 (30 host usable)',
      B: '/26 (62 host usable)',
      C: '/25 (126 host usable)',
      D: '/24 (254 host usable)',
    },
    correct_option: 'B',
    explanation:
      'Total perangkat adalah 48 + 2 + 1 + 1 = 52 perangkat. Prefix /27 hanya muat 30 host (kurang), sedangkan /26 menyediakan 62 host usable (cukup dan paling hemat dibanding /25 atau /24).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 9. IND-3.1 (Literasi)
  {
    id: 'q_pre_09',
    indicator_id: 'ind_3_1',
    stimulus_text:
      'Perhatikan cuplikan tabel routing pada Router-A berikut. Kode "C" menandakan jaringan terhubung langsung (Connected), sedangkan kode "S" menandakan rute statis (Static).',
    stimulus_table: {
      title: 'Tabel Routing Router-A',
      headers: ['Kode', 'Destination Network', 'Next-Hop', 'Exit Interface'],
      rows: [
        ['C', '192.168.10.0/24', 'directly connected', 'Gig0/0'],
        ['C', '10.0.12.0/30', 'directly connected', 'Ser0/0/0'],
        ['S', '192.168.20.0/24', '10.0.12.2', 'Ser0/0/0'],
        ['S', '172.16.5.0/24', '10.0.12.2', 'Ser0/0/0'],
      ],
    },
    question_text:
      'Jika Router-A menerima paket dengan tujuan 192.168.20.15, melalui exit interface manakah paket tersebut dikirimkan?',
    options: {
      A: 'Gig0/0',
      B: 'Ser0/0/0',
      C: 'Loopback0',
      D: 'Paket dibuang (drop)',
    },
    correct_option: 'B',
    explanation:
      'Alamat 192.168.20.15 termasuk dalam jaringan 192.168.20.0/24 yang pada tabel routing memiliki kode S dengan exit interface Ser0/0/0.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 10. IND-3.2 (Numerasi)
  {
    id: 'q_pre_10',
    indicator_id: 'ind_3_2',
    stimulus_text:
      'Perhatikan tabel routing pada Router-Cabang yang mengelola lalu lintas ke tiga jaringan berbeda.',
    stimulus_table: {
      title: 'Tabel Routing Router-Cabang',
      headers: ['Kode', 'Destination Network', 'Next-Hop', 'Exit Interface'],
      rows: [
        ['C', '192.168.100.0/26', 'directly connected', 'Fa0/0'],
        ['S', '192.168.200.64/26', '10.10.10.2', 'Se0/0'],
        ['S', '192.168.200.128/26', '10.10.20.2', 'Se0/1'],
      ],
    },
    question_text:
      'Paket menuju alamat 192.168.200.145 akan diteruskan ke alamat next-hop mana?',
    options: {
      A: 'directly connected',
      B: '10.10.10.2',
      C: '10.10.20.2',
      D: '192.168.100.1',
    },
    correct_option: 'C',
    explanation:
      'Subnet 192.168.200.128/26 mencakup alamat .128 hingga .191. Karena .145 berada dalam rentang tersebut, Router-Cabang meneruskan paket ke next-hop 10.10.20.2.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 11. IND-3.3 (Literasi)
  {
    id: 'q_pre_11',
    indicator_id: 'ind_3_3',
    stimulus_text:
      'Amati topologi dua subnet yang dihubungkan oleh Router R1 dan Router R2 melalui tautan WAN 192.168.3.0/30.',
    stimulus_diagram: 'dual_lan',
    question_text:
      'Berdasarkan topologi tersebut, urutan perangkat yang dilalui paket saat PC-1 (192.168.1.10) mengirim data ke PC-3 (192.168.2.10) adalah...',
    options: {
      A: 'PC-1 → Switch A → Switch B → PC-3',
      B: 'PC-1 → Switch A → R1 → R2 → Switch B → PC-3',
      C: 'PC-1 → R2 → R1 → Switch A → PC-3',
      D: 'PC-1 → R1 → Switch A → R2 → PC-3',
    },
    correct_option: 'B',
    explanation:
      'Karena PC-1 dan PC-3 berada di subnet berbeda, paket keluar melalui Switch A menuju Default Gateway R1, menyeberangi tautan WAN ke R2, lalu diteruskan via Switch B ke PC-3.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 12. IND-4.1 (Literasi)
  {
    id: 'q_pre_12',
    indicator_id: 'ind_4_1',
    stimulus_text:
      'Routing statis mengharuskan administrator jaringan memasukkan setiap entri jaringan tujuan secara manual ke dalam tabel routing. Metode ini sering dipilih pada jaringan berskala kecil dengan topologi sederhana karena tidak membebani CPU maupun bandwidth untuk bertukar pembaruan rute antar router.',
    question_text: 'Apa konsekuensi utama dari penerapan routing statis menurut bacaan tersebut?',
    options: {
      A: 'Router otomatis memindahkan jalur saat kabel putus tanpa bantuan admin',
      B: 'Pemakaian bandwidth antar router sangat tinggi akibat paket pembaruan berkala',
      C: 'Setiap perubahan topologi mengharuskan administrator memperbarui tabel secara manual',
      D: 'Routing statis hanya dapat bekerja pada jaringan dengan lebih dari 50 router',
    },
    correct_option: 'C',
    explanation:
      'Kelebihan routing statis adalah ringan dan minim overhead bandwidth, namun kelemahannya adalah tidak adaptif: setiap perubahan jaringan memerlukan penyesuaian manual oleh administrator.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 13. IND-4.2 (Numerasi)
  {
    id: 'q_pre_13',
    indicator_id: 'ind_4_2',
    stimulus_text:
      'Router R1 dan R2 terhubung langsung pada jaringan 10.10.10.0/30 dengan IP R1 = 10.10.10.1 dan IP R2 = 10.10.10.2. Di belakang R2 terdapat LAN Bengkel dengan alamat 192.168.40.0/25.',
    stimulus_diagram: 'dual_lan',
    question_text:
      'Pasangan jaringan tujuan dan next-hop yang tepat untuk ditambahkan pada tabel routing statis R1 adalah...',
    options: {
      A: 'Tujuan 192.168.40.0/25 → Next-hop 10.10.10.1',
      B: 'Tujuan 192.168.40.0/25 → Next-hop 10.10.10.2',
      C: 'Tujuan 10.10.10.0/30 → Next-hop 192.168.40.1',
      D: 'Tujuan 192.168.40.1/32 → Next-hop 192.168.40.0',
    },
    correct_option: 'B',
    explanation:
      'Next-hop pada R1 harus berupa alamat IP antarmuka router tetangga (R2) yang berada pada jaringan transit yang sama, yaitu 10.10.10.2, untuk mencapai network tujuan 192.168.40.0/25.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 14. IND-4.3 (Numerasi)
  {
    id: 'q_pre_14',
    indicator_id: 'ind_4_3',
    stimulus_text:
      'Pada topologi segitiga tiga router (R1–R2–R3), admin telah menambahkan rute statis di R1 menuju LAN C (192.168.30.0/24) melalui R3 (10.10.30.2). Saat dilakukan uji ping dari PC-A (192.168.10.5) ke PC-C (192.168.30.5), hasil menunjukkan Request Timed Out.',
    stimulus_diagram: 'triangle_static',
    question_text:
      'Jika kabel dan alamat IP sudah benar, entri rute balik manakah yang kemungkinan belum ada di tabel routing R3?',
    options: {
      A: 'Tujuan 192.168.10.0/24 → Next-hop 10.10.30.1',
      B: 'Tujuan 192.168.30.0/24 → Next-hop 10.10.30.2',
      C: 'Tujuan 10.10.30.0/30 → Next-hop 192.168.10.1',
      D: 'Tujuan 192.168.10.0/24 → Next-hop 192.168.30.1',
    },
    correct_option: 'A',
    explanation:
      'Komunikasi ICMP (ping) memerlukan dua arah. R3 harus memiliki rute balik menuju jaringan asal 192.168.10.0/24 melalui antarmuka R1 pada tautan penghubung (10.10.30.1).',
    bloom_level: 'C3',
    difficulty: 'sulit',
    pool: 'asesmen',
    is_archived: false,
  },
  // 15. IND-5.1 (Literasi)
  {
    id: 'q_pre_15',
    indicator_id: 'ind_5_1',
    stimulus_text:
      'Router utama sekolah hanya mengetahui rute lokal ke beberapa ruang kelas. Untuk mengakses jutaan situs web di internet publik tanpa menuliskan jutaan baris rute satu per satu, teknisi menambahkan entri 0.0.0.0/0 yang mengarah ke router ISP.',
    question_text:
      'Mengapa entri 0.0.0.0/0 disebut sebagai "gateway of last resort" dalam dokumentasi jaringan?',
    options: {
      A: 'Karena rute tersebut selalu dipilih lebih dahulu mengalahkan seluruh rute lokal',
      B: 'Karena rute tersebut hanya digunakan apabila tidak ada entri spesifik lain yang cocok',
      C: 'Karena rute tersebut berfungsi memblokir seluruh trafik menuju jaringan luar',
      D: 'Karena rute tersebut menghapus tabel routing secara otomatis setiap hari',
    },
    correct_option: 'B',
    explanation:
      'Default route (0.0.0.0/0) memiliki panjang prefix terpendek (/0), sehingga baru dipakai sebagai pilihan terakhir ketika paket tujuan tidak cocok dengan rute spesifik di tabel routing.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 16. IND-5.2 (Numerasi)
  {
    id: 'q_pre_16',
    indicator_id: 'ind_5_2',
    stimulus_text:
      'Router Pusat memiliki empat entri rute berikut. Datang sebuah paket dengan alamat IP tujuan 192.168.5.70.',
    stimulus_table: {
      title: 'Kandidat Rute pada Router Pusat',
      headers: ['Rute', 'Destination Prefix', 'Next-Hop'],
      rows: [
        ['1', '0.0.0.0/0', '203.0.113.1'],
        ['2', '192.168.0.0/16', '10.1.1.2'],
        ['3', '192.168.5.0/24', '10.1.2.2'],
        ['4', '192.168.5.64/26', '10.1.3.2'],
      ],
    },
    question_text:
      'Berdasarkan aturan longest prefix match, ke alamat next-hop manakah paket tersebut akan diteruskan?',
    options: {
      A: '203.0.113.1',
      B: '10.1.1.2',
      C: '10.1.2.2',
      D: '10.1.3.2',
    },
    correct_option: 'D',
    explanation:
      'Keempat rute cocok dengan 192.168.5.70 (karena /26 mencakup .64–.127). Aturan longest prefix match memilih prefix terpanjang/paling spesifik yaitu /26 → next-hop 10.1.3.2.',
    bloom_level: 'C3',
    difficulty: 'sulit',
    pool: 'asesmen',
    is_archived: false,
  },
  // 17. IND-5.3 (Numerasi) - Pendalaman
  {
    id: 'q_pre_17',
    indicator_id: 'ind_5_3',
    stimulus_text:
      'Sebuah router memiliki entri tabel routing: 192.168.10.0/24 (via Gig0/0), 192.168.20.0/24 (via Gig0/1), dan default route 0.0.0.0/0 (via 10.0.0.2).',
    question_text:
      'Jika tiba paket menuju 8.8.8.8, tindakan apa yang diambil oleh router?',
    options: {
      A: 'Meneruskan paket melalui 10.0.0.2',
      B: 'Meneruskan paket melalui Gig0/0',
      C: 'Meneruskan paket melalui Gig0/1',
      D: 'Membuang paket karena tidak ada rute 8.0.0.0/8',
    },
    correct_option: 'A',
    explanation:
      'Alamat 8.8.8.8 tidak cocok dengan kedua subnet lokal, sehingga router mencocokkannya ke default route 0.0.0.0/0 dan meneruskannya ke 10.0.0.2.',
    bloom_level: 'C1',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 18. IND-6.1 (Literasi)
  {
    id: 'q_pre_18',
    indicator_id: 'ind_6_1',
    stimulus_text:
      'Sebuah jaringan kampus memiliki 18 router yang saling terhubung dengan banyak jalur cadangan (redundant). Pengelola jaringan menginginkan sistem yang mampu menghitung ulang rute secara otomatis apabila salah satu jalur fiber optik terputus pada malam hari.',
    question_text:
      'Berdasarkan kebutuhan tersebut, keputusan pemilihan metode routing manakah yang paling tepat?',
    options: {
      A: 'Routing statis saja karena tidak memerlukan pertukaran data antar router',
      B: 'Routing dinamis karena mampu mendeteksi perubahan jalur dan melakukan konvergensi otomatis',
      C: 'Menonaktifkan tabel routing agar semua switch bekerja sebagai router',
      D: 'Menghapus jalur cadangan supaya topologi hanya memiliki satu arah',
    },
    correct_option: 'B',
    explanation:
      'Pada jaringan berskala menengah-besar dengan jalur redundan, routing dinamis (misalnya OSPF) jauh lebih tepat karena mampu memperbarui tabel routing otomatis saat terjadi gangguan tautan.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 19. IND-6.2 (Numerasi)
  {
    id: 'q_pre_19',
    indicator_id: 'ind_6_2',
    stimulus_text:
      'Protokol distance-vector (seperti RIP) memilih rute berdasarkan jumlah lompatan router (hop count) terkecil. Dari Router R1 menuju Server-X tersedia tiga jalur:\n• Jalur P: R1 → R2 → R5 → Server-X\n• Jalur Q: R1 → R3 → R4 → R5 → Server-X\n• Jalur R: R1 → R6 → Server-X',
    question_text: 'Jalur manakah yang dipilih RIP beserta jumlah hop count-nya menuju jaringan Server-X?',
    options: {
      A: 'Jalur P (3 hop)',
      B: 'Jalur Q (4 hop)',
      C: 'Jalur R (1 hop antar router)',
      D: 'Jalur P dan Q karena sama-sama melalui R5',
    },
    correct_option: 'C',
    explanation:
      'Jalur R hanya melewati 1 router perantara (R6), sedangkan Jalur P melewati 2 router perantara dan Jalur Q melewati 3 router perantara. Karena hop terkecil dipilih, RIP memilih Jalur R.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 20. IND-6.3 (Numerasi)
  {
    id: 'q_pre_20',
    indicator_id: 'ind_6_3',
    stimulus_text:
      'Pada jaringan OSPF, pemilihan jalur ditentukan oleh total nilai cost terkecil (bukan jumlah hop). Perhatikan nilai cost setiap segmen tautan pada tabel berikut.',
    stimulus_diagram: 'dynamic_ospf',
    stimulus_table: {
      title: 'Daftar Nilai Cost Tautan OSPF (R1 ke R4)',
      headers: ['Jalur', 'Segmen Tautan', 'Cost Tiap Segmen'],
      rows: [
        ['Jalur Atas', 'R1 → R2 → R4', '10 + 10'],
        ['Jalur Bawah', 'R1 → R3 → R4', '100 + 1'],
        ['Jalur Cadangan', 'R1 → R2 → R3 → R4', '10 + 1 + 1'],
      ],
    },
    question_text: 'Jalur manakah yang akan dipilih oleh OSPF untuk mengirim trafik dari R1 ke R4?',
    options: {
      A: 'Jalur Atas dengan total cost 20',
      B: 'Jalur Bawah dengan total cost 101',
      C: 'Jalur Cadangan dengan total cost 12',
      D: 'Ketiga jalur dipakai secara bersamaan karena beda bandwidth',
    },
    correct_option: 'C',
    explanation:
      'Walaupun melewati lebih banyak router, Jalur Cadangan (R1 → R2 → R3 → R4) memiliki akumulasi cost terendah yaitu 10 + 1 + 1 = 12, jauh lebih kecil dari 20 maupun 101.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 21. IND-6.3 (Numerasi) - Pendalaman
  {
    id: 'q_pre_21',
    indicator_id: 'ind_6_3',
    stimulus_text:
      'Jika rumus cost OSPF adalah Cost = Reference Bandwidth ÷ Interface Bandwidth (dengan Reference Bandwidth = 100 Mbps).',
    question_text:
      'Berapakah nilai cost OSPF untuk tautan FastEthernet berkecepatan 100 Mbps dibanding tautan serial 2 Mbps?',
    options: {
      A: 'FastEthernet cost 1 dan Serial cost 50',
      B: 'FastEthernet cost 100 dan Serial cost 2',
      C: 'FastEthernet cost 50 dan Serial cost 1',
      D: 'Keduanya memiliki cost 10',
    },
    correct_option: 'A',
    explanation:
      'Cost FastEthernet = 100 ÷ 100 = 1. Cost Serial = 100 ÷ 2 = 50. Semakin besar bandwidth tautan, semakin kecil nilai cost sehingga lebih diprioritaskan.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 22. IND-7.1 (Literasi)
  {
    id: 'q_pre_22',
    indicator_id: 'ind_7_1',
    stimulus_text:
      'Laporan teknisi piket: "Seluruh PC di Lab TKJ 1 dapat saling bertukar file secara lancar melalui switch. Namun, tidak ada satu pun PC yang dapat membuka server ujian di jaringan Lab TKJ 2. Saat diperiksa di PC, alamat IP dan subnet mask sudah sesuai subnet Lab TKJ 1, tetapi kolom Default Gateway masih kosong."',
    question_text: 'Akar masalah yang paling tepat berdasarkan laporan teknisi tersebut adalah...',
    options: {
      A: 'Switch Lab TKJ 1 mengalami kerusakan total',
      B: 'PC tidak mengetahui alamat router pintu keluar untuk menuju subnet Lab TKJ 2',
      C: 'Kabel UTP antar PC dan switch terputus',
      D: 'Server ujian tidak memiliki RAM yang cukup',
    },
    correct_option: 'B',
    explanation:
      'Komunikasi intra-LAN berhasil karena tidak memerlukan router. Komunikasi ke jaringan berbeda gagal karena kolom Default Gateway kosong sehingga PC tidak tahu ke mana meneruskan paket remote.',
    bloom_level: 'C2',
    difficulty: 'mudah',
    pool: 'asesmen',
    is_archived: false,
  },
  // 23. IND-7.2 (Numerasi)
  {
    id: 'q_pre_23',
    indicator_id: 'ind_7_2',
    stimulus_text:
      'Periksa tabel konfigurasi empat komputer pada jaringan 192.168.8.0/26 (Gateway router = 192.168.8.1).',
    stimulus_table: {
      title: 'Audit Konfigurasi IP PC Siswa',
      headers: ['Perangkat', 'Alamat IP', 'Subnet Mask', 'Default Gateway'],
      rows: [
        ['PC-1', '192.168.8.10', '255.255.255.192', '192.168.8.1'],
        ['PC-2', '192.168.8.55', '255.255.255.192', '192.168.8.1'],
        ['PC-3', '192.168.8.63', '255.255.255.192', '192.168.8.1'],
        ['PC-4', '192.168.8.40', '255.255.255.192', '192.168.8.1'],
      ],
    },
    question_text: 'Komputer manakah yang memiliki konfigurasi alamat IP TIDAK valid sehingga akan gagal terhubung?',
    options: {
      A: 'PC-1',
      B: 'PC-2',
      C: 'PC-3',
      D: 'PC-4',
    },
    correct_option: 'C',
    explanation:
      'Pada subnet 192.168.8.0/26, rentang alamat host valid adalah .1 hingga .62. Alamat 192.168.8.63 merupakan alamat Broadcast sehingga tidak boleh diberikan kepada perangkat host (PC-3).',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
  // 24. IND-7.2 (Numerasi) - Pendalaman
  {
    id: 'q_pre_24',
    indicator_id: 'ind_7_2',
    stimulus_text:
      'Router A terhubung ke Router B melalui tautan 172.20.1.0/30. Pada konfigurasi antarmuka tertulis:\n• Router A (Se0/0): 172.20.1.1/30\n• Router B (Se0/0): 172.20.1.5/30',
    question_text: 'Mengapa kedua router tersebut tidak dapat saling melakukan ping langsung?',
    options: {
      A: 'Karena prefix /30 hanya boleh dipakai untuk LAN siswa',
      B: 'Karena 172.20.1.1 dan 172.20.1.5 berada pada blok subnet /30 yang berbeda',
      C: 'Karena Router A dan B harus memiliki alamat IP yang sama persis',
      D: 'Karena antarmuka Serial tidak mendukung pengalamatan IPv4',
    },
    correct_option: 'B',
    explanation:
      'Blok /30 pertama adalah 172.20.1.0–.3 (host .1 dan .2). Alamat 172.20.1.5 berada di blok /30 kedua (172.20.1.4–.7), sehingga kedua router tidak berada pada subnet tautan yang sama.',
    bloom_level: 'C3',
    difficulty: 'sulit',
    pool: 'asesmen',
    is_archived: false,
  },
  // 25. IND-7.3 (Literasi)
  {
    id: 'q_pre_25',
    indicator_id: 'ind_7_3',
    stimulus_text:
      'SMKN 1 Pogalan memiliki dua jalur internet: jalur Fiber Utama (bandwidth 200 Mbps) dan jalur Backup Radio Wireless (bandwidth 20 Mbps). Saat pelaksanaan Asesmen Nasional Berbasis Komputer (ANBK), kepala lab meminta agar seluruh trafik ujian melewati Fiber Utama, sedangkan jalur Radio Wireless aktif otomatis hanya jika Fiber Utama terputus.',
    question_text:
      'Kebijakan desain routing manakah yang paling sesuai untuk mendukung permintaan tersebut?',
    options: {
      A: 'Mematikan jalur Fiber Utama agar jalur Radio terpakai lebih dulu',
      B: 'Menerapkan rute utama lewat Fiber Utama dengan prioritas lebih baik dan rute cadangan lewat Radio Wireless (floating route / backup metric)',
      C: 'Membagi beban secara acak ke kedua jalur dengan bobot sama meskipun berbeda kecepatan 10 kali lipat',
      D: 'Menghapus default route pada router sekolah saat ujian berlangsung',
    },
    correct_option: 'B',
    explanation:
      'Dengan rute utama berprioritas tinggi melalui Fiber Utama dan floating static route/backup metric pada Radio Wireless, koneksi tetap cepat saat normal dan otomatis berpindah saat gangguan terjadi.',
    bloom_level: 'C3',
    difficulty: 'sedang',
    pool: 'asesmen',
    is_archived: false,
  },
];
