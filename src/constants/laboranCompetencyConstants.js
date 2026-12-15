import { PRODI_BY_JURUSAN } from './competencyConstants';

export const ACADEMIC_YEARS = ['2026/2027', '2025/2026'];

export const SEMESTERS = ['Ganjil', 'Genap'];

// Daftar seluruh prodi di jurusan (default Teknik Informatika mencakup IF, TRPL, TRM, Animasi, RKS, Geomatika, TP, TKO/S2 TK)
export const PRODIS = PRODI_BY_JURUSAN['Teknik Informatika'];

export const getLaboranProdis = (jurusan) => {
  if (jurusan && PRODI_BY_JURUSAN[jurusan]) {
    return PRODI_BY_JURUSAN[jurusan];
  }
  return PRODIS;
};

// Konfigurasi batas pengisian per tahun ajaran dan semester
export const PERIOD_DEADLINES = {
  '2026/2027|Ganjil': {
    deadlineISO: '2027-01-30T23:59:59',
    deadlineLabel: '30 Januari 2027',
  },
  '2026/2027|Genap': {
    deadlineISO: '2027-06-30T23:59:59',
    deadlineLabel: '30 Juni 2027',
  },
  '2025/2026|Ganjil': {
    deadlineISO: '2025-10-30T23:59:59',
    deadlineLabel: '30 Oktober 2025',
  },
  '2025/2026|Genap': {
    deadlineISO: '2026-04-30T23:59:59',
    deadlineLabel: '30 April 2026',
  },
};

export const getPeriodKey = (academicYear, semester) =>
  `${academicYear}|${semester}`;

export const getPeriodDeadlineInfo = (academicYear, semester) => {
  const key = getPeriodKey(academicYear, semester);
  const config = PERIOD_DEADLINES[key] || {
    deadlineISO: '2027-01-30T23:59:59',
    deadlineLabel: '30 Januari 2027',
  };
  const isExpired = Date.now() > new Date(config.deadlineISO).getTime();
  return {
    ...config,
    isExpired,
  };
};

// Petunjuk Skala Penilaian (0 - 8)
export const SCALE_GUIDES = [
  { level: 0, title: 'Tidak tahu' },
  { level: 1, title: 'Mengetahui definisi mata kuliah' },
  { level: 2, title: 'Poin 1 + mampu mengklasifikasi konten mata kuliah' },
  { level: 3, title: 'Poin 1 + Poin 2 + mampu mendemonstrasi konten mata kuliah' },
  { level: 4, title: 'Poin 1 + Poin 2 + Poin 3 + mampu menganalisis konten mata kuliah' },
  {
    level: 5,
    title:
      'Poin 1 + Poin 2 + Poin 3 + Poin 4 + mampu memprediksi dan mengelaborasi konten mata kuliah',
  },
  {
    level: 6,
    title:
      'Poin 1 + Poin 2 + Poin 3 + Poin 4 + Poin 5 + mampu membandingkan, mengintegrasikan dan menyimpulkan konten mata kuliah',
  },
  {
    level: 7,
    title:
      'Poin 1 + Poin 2 + Poin 3 + Poin 4 + Poin 5 + Poin 6 + mampu mengevaluasi dan menjustifikasi konten mata kuliah',
  },
  {
    level: 8,
    title:
      'Poin 1 + Poin 2 + Poin 3 + Poin 4 + Poin 5 + Poin 6 + Poin 7 + mampu mengembangkan konten mata kuliah',
  },
];

// Opsi Nilai Dropdown (0 - 8)
export const SCORE_OPTIONS = [
  { value: '0', label: '0 - Tidak tahu' },
  { value: '1', label: '1 - Mengetahui definisi' },
  { value: '2', label: '2 - Mengklasifikasi' },
  { value: '3', label: '3 - Mendemonstrasi' },
  { value: '4', label: '4 - Menganalisis' },
  { value: '5', label: '5 - Memprediksi dan mengelaborasi' },
  { value: '6', label: '6 - Membandingkan dan menyimpulkan' },
  { value: '7', label: '7 - Mengevaluasi dan menjustifikasi' },
  { value: '8', label: '8 - Mengembangkan' },
];

// Basis mata kuliah per prodi untuk semester Ganjil (1,3,5,7) dan Genap (2,4,6,8)
export const INITIAL_COURSES_BY_PRODI = {
  'D3 Teknik Informatika': [
    // Semester Ganjil (1, 3, 5, 7)
    {
      id: 'if-1',
      code: 'IF318',
      name: 'Statistika',
      semester: 3,
      sks: 2,
      previousScore: '6',
      description:
        'Mata kuliah ini membahas konsep peluang, pengujian hipotesis, statistika inferensial, serta penerapannya dalam analisis komputasi data.',
    },
    {
      id: 'if-2',
      code: 'PK31F',
      name: 'Pendidikan Kewarganegaraan',
      semester: 3,
      sks: 5,
      previousScore: '5',
      description:
        'Mata kuliah ini membentuk wawasan kebangsaan, integritas, dan kesadaran hak dan kewajiban warga negara dalam konteks profesional TI.',
    },
    {
      id: 'if-3',
      code: 'IF314',
      name: 'Proyek Inovasi Agile',
      semester: 1,
      sks: 6,
      previousScore: '7',
      description:
        'Mata kuliah berbasis proyek tim untuk mengembangkan produk perangkat lunak menggunakan metodologi Scrum dan prinsip Agile.',
    },
    {
      id: 'if-4',
      code: 'IF317',
      name: 'Interaksi Manusia Komputer',
      semester: 1,
      sks: 4,
      previousScore: '8',
      description:
        'Mata kuliah ini mempelajari prinsip desain antarmuka pengguna (UI), pengalaman pengguna (UX), evaluasi heuristik, dan pengujian kegunaan.',
    },
    {
      id: 'if-5',
      code: 'IF315',
      name: 'Rekayasa Perangkat Lunak Lanjut',
      semester: 5,
      sks: 3,
      previousScore: null,
      description:
        'Mata kuliah ini mendalami arsitektur perangkat lunak lanjutan, pola desain, pengujian otomatis, dan DevOps.',
    },
    {
      id: 'if-6',
      code: 'IF316',
      name: 'Mata Kuliah Pilihan Web',
      semester: 5,
      sks: 2,
      previousScore: null,
      description:
        'Mata kuliah ini membahas konsep dan praktik pengembangan aplikasi web modern dengan menggunakan framework.',
    },
    // Semester Genap (2, 4, 6, 8)
    {
      id: 'if-g1',
      code: 'IF212',
      name: 'Pemrograman Web Dasar',
      semester: 2,
      sks: 4,
      previousScore: '7',
      description:
        'Membahas struktur HTML semantik, styling responsif CSS, dan pemrograman JavaScript sisi klien.',
    },
    {
      id: 'if-g2',
      code: 'IF214',
      name: 'Basis Data Relasional',
      semester: 2,
      sks: 4,
      previousScore: '6',
      description:
        'Membahas pemodelan ERD, normalisasi, DDL/DML SQL, serta optimasi query dasar pada MySQL.',
    },
    {
      id: 'if-g3',
      code: 'IF412',
      name: 'Administrasi Jaringan Komputer',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Praktik konfigurasi routing, switching, VLAN, firewall, serta pemantauan layanan jaringan laboratorium.',
    },
    {
      id: 'if-g4',
      code: 'IF612',
      name: 'Komputasi Awan Terapan',
      semester: 6,
      sks: 3,
      previousScore: null,
      description:
        'Implementasi kontainerisasi, virtualisasi server, serta deployment layanan web berbasis cloud.',
    },
  ],
  'D4 Teknologi Rekayasa Perangkat Lunak': [
    // Ganjil
    {
      id: 'trpl-1',
      code: 'TR101',
      name: 'Algoritma dan Struktur Data Terapan',
      semester: 1,
      sks: 3,
      previousScore: '6',
      description:
        'Mata kuliah ini membahas struktur data fundamental, analisis kompleksitas algoritma, dan implementasi efisien dalam rekayasa perangkat lunak.',
    },
    {
      id: 'trpl-2',
      code: 'TR102',
      name: 'Arsitektur Perangkat Lunak',
      semester: 3,
      sks: 3,
      previousScore: '7',
      description:
        'Mata kuliah ini mempelajari perancangan arsitektur sistem, pola microservices, dan kualitas perangkat lunak skala enterprise.',
    },
    {
      id: 'trpl-3',
      code: 'TR301',
      name: 'Keamanan Aplikasi Web dan Mobile',
      semester: 5,
      sks: 3,
      previousScore: null,
      description:
        'Analisis kerentanan keamanan perangkat lunak berdasarkan standar OWASP, mekanisme otentikasi aman, dan audit kode.',
    },
    {
      id: 'trpl-4',
      code: 'TR701',
      name: 'Kapita Selekta Rekayasa PL',
      semester: 7,
      sks: 2,
      previousScore: null,
      description:
        'Membahas tren rekayasa perangkat lunak modern, platform engineering, dan kesiapan integrasi industri.',
    },
    // Genap
    {
      id: 'trpl-g1',
      code: 'TR201',
      name: 'Pengujian dan Penjaminan Mutu PL',
      semester: 2,
      sks: 3,
      previousScore: '6',
      description:
        'Metodologi software quality assurance (SQA), pengujian otomatis, integration testing, dan CI/CD.',
    },
    {
      id: 'trpl-g2',
      code: 'TR402',
      name: 'Pengembangan Aplikasi Enterprise',
      semester: 4,
      sks: 4,
      previousScore: null,
      description:
        'Perancangan aplikasi skala besar menggunakan arsitektur terdistribusi, message broker, dan API gateway.',
    },
    {
      id: 'trpl-g3',
      code: 'TR602',
      name: 'DevOps dan Orkestrasi Kontainer',
      semester: 6,
      sks: 3,
      previousScore: null,
      description:
        'Otomatisasi pipeline build, deployment kontainer, monitoring, dan manajemen infrastruktur sebagai kode.',
    },
  ],
  'D4 Teknologi Rekayasa Multimedia': [
    // Ganjil
    {
      id: 'trm-1',
      code: 'TRM101',
      name: 'Desain Grafis dan Multimedia Interaktif',
      semester: 1,
      sks: 3,
      previousScore: null,
      description:
        'Membahas prinsip desain visual, tipografi, animasi vektor, dan produksi konten multimedia interaktif.',
    },
    {
      id: 'trm-2',
      code: 'TRM301',
      name: 'Produksi Audio dan Video Digital',
      semester: 3,
      sks: 4,
      previousScore: null,
      description:
        'Teknik perekaman, penyuntingan audio-video non-linear, color grading, serta tata cahaya studio.',
    },
    {
      id: 'trm-3',
      code: 'TRM501',
      name: 'Realitas Virtual dan Tertambah (VR/AR)',
      semester: 5,
      sks: 3,
      previousScore: null,
      description:
        'Pengembangan aplikasi interaktif berbasis Virtual Reality dan Augmented Reality untuk perangkat imersif.',
    },
    // Genap
    {
      id: 'trm-g1',
      code: 'TRM202',
      name: 'Fotografi dan Sinematografi Digital',
      semester: 2,
      sks: 3,
      previousScore: null,
      description:
        'Penguasaan komposisi kamera, pencahayaan studio, serta teknik pengambilan gambar bergerak.',
    },
    {
      id: 'trm-g2',
      code: 'TRM402',
      name: 'Motion Graphic dan Efek Visual',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Pembuatan animasi grafis bergerak, compositing, dan integrasi visual effects pascaproduksi.',
    },
  ],
  'D4 Animasi': [
    // Ganjil
    {
      id: 'an-1',
      code: 'AN101',
      name: 'Prinsip Dasar Animasi',
      semester: 1,
      sks: 3,
      previousScore: null,
      description:
        'Mempelajari 12 prinsip animasi, timing, spacing, squash and stretch, serta keyframing dasar.',
    },
    {
      id: 'an-2',
      code: 'AN301',
      name: 'Pemodelan Karakter 3D',
      semester: 3,
      sks: 4,
      previousScore: null,
      description:
        'Teknik sculpting, retopology, UV unwrapping, dan texturing karakter 3D untuk produksi film animasi.',
    },
    {
      id: 'an-3',
      code: 'AN501',
      name: 'Rigging dan Animasi Karakter 3D',
      semester: 5,
      sks: 4,
      previousScore: null,
      description:
        'Perancangan sistem tulang (rigging), skinning, facial blendshape, dan akting karakter 3D.',
    },
    // Genap
    {
      id: 'an-g1',
      code: 'AN202',
      name: 'Storyboard dan Pra-Produksi Animasi',
      semester: 2,
      sks: 3,
      previousScore: null,
      description:
        'Penyusunan naskah visual, animatik, desain konsep lingkungan, dan alur kerja pra-produksi.',
    },
    {
      id: 'an-g2',
      code: 'AN402',
      name: 'Lighting, Rendering, dan Compositing 3D',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Pengaturan pencahayaan berbasis fisik, render pass, dan kompositing akhir adegan animasi.',
    },
  ],
  'D4 Rekayasa Keamanan Siber': [
    // Ganjil
    {
      id: 'rks-1',
      code: 'RKS101',
      name: 'Dasar Keamanan Jaringan dan Sistem',
      semester: 1,
      sks: 3,
      previousScore: null,
      description:
        'Pengenalan prinsip CIA triad, pengamanan host sistem operasi, serta dasar pengamanan lalu lintas jaringan.',
    },
    {
      id: 'rks-2',
      code: 'RKS301',
      name: 'Kriptografi Terapan',
      semester: 3,
      sks: 3,
      previousScore: null,
      description:
        'Algoritma enkripsi simetris, asimetris, fungsi hash, manajemen kunci, dan tanda tangan digital.',
    },
    {
      id: 'rks-3',
      code: 'RKS501',
      name: 'Forensik Digital dan Respons Insiden',
      semester: 5,
      sks: 4,
      previousScore: null,
      description:
        'Akuisisi bukti digital, analisis memori dan disk, serta prosedur penanganan insiden keamanan siber.',
    },
    // Genap
    {
      id: 'rks-g1',
      code: 'RKS202',
      name: 'Pengujian Penetrasi dan Peretasan Etis',
      semester: 2,
      sks: 4,
      previousScore: null,
      description:
        'Metodologi reconnaissance, vulnerability assessment, eksploitasi terkendali di lab, dan pelaporan temuan.',
    },
    {
      id: 'rks-g2',
      code: 'RKS402',
      name: 'Operasi Keamanan Siber (SOC)',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Pemantauan log SIEM, deteksi anomali, threat hunting, dan penyusunan playbook keamanan.',
    },
  ],
  'D3 Teknologi Geomatika': [
    // Ganjil
    {
      id: 'gm-1',
      code: 'GM101',
      name: 'Ilmu Ukur Tanah dan Pemetaan Terestris',
      semester: 1,
      sks: 4,
      previousScore: null,
      description:
        'Pengukuran sudut, jarak, beda tinggi menggunakan total station dan waterpass di lapangan.',
    },
    {
      id: 'gm-2',
      code: 'GM301',
      name: 'Sistem Informasi Geografis (SIG)',
      semester: 3,
      sks: 3,
      previousScore: null,
      description:
        'Pengelolaan basis data spasial, pemetaan digital tematik, dan analisis geospasial.',
    },
    {
      id: 'gm-3',
      code: 'GM501',
      name: 'Fotogrametri dan Pemetaan Drone (UAV)',
      semester: 5,
      sks: 3,
      previousScore: null,
      description:
        'Perencanaan misi terbang UAV, pengolahan orthomosaic, serta pemodelan elevasi digital.',
    },
    // Genap
    {
      id: 'gm-g1',
      code: 'GM202',
      name: 'Penginderaan Jauh Digital',
      semester: 2,
      sks: 3,
      previousScore: null,
      description:
        'Koreksi radiometrik, klasifikasi citra satelit, dan pemantauan perubahan tutupan lahan.',
    },
    {
      id: 'gm-g2',
      code: 'GM402',
      name: 'Survei Hidrografi Dasar',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Pengukuran kedalaman perairan (batimetri) dan pemetaan pesisir berbasis perangkat sonar.',
    },
  ],
  'D4 Teknologi Permainan': [
    // Ganjil
    {
      id: 'tp-1',
      code: 'TP101',
      name: 'Pengantar Desain dan Mekanik Gim',
      semester: 1,
      sks: 3,
      previousScore: null,
      description:
        'Perancangan gameplay loop, aturan mekanik gim, balancing, dan penyusunan Game Design Document.',
    },
    {
      id: 'tp-2',
      code: 'TP301',
      name: 'Pemrograman Mesin Gim (Game Engine)',
      semester: 3,
      sks: 4,
      previousScore: null,
      description:
        'Implementasi fisika gim, state machine karakter, input handling, dan scripting di engine 2D/3D.',
    },
    {
      id: 'tp-3',
      code: 'TP501',
      name: 'Kecerdasan Buatan untuk Gim',
      semester: 5,
      sks: 3,
      previousScore: null,
      description:
        'Algoritma pathfinding, behavior tree, serta pengambilan keputusan NPC yang adaptif.',
    },
    // Genap
    {
      id: 'tp-g1',
      code: 'TP202',
      name: 'Aset 2D/3D dan Level Design',
      semester: 2,
      sks: 3,
      previousScore: null,
      description:
        'Integrasi aset visual, optimasi polygon/tekstur, dan perancangan alur level yang menarik.',
    },
    {
      id: 'tp-g2',
      code: 'TP402',
      name: 'Gim Multipemain dan Jaringan',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Sinkronisasi state jaringan, arsitektur client-server untuk gim daring, dan pengujian latensi.',
    },
  ],
  'S2 Teknik Komputer': [
    // Ganjil
    {
      id: 'tko-1',
      code: 'TKO101',
      name: 'Arsitektur Sistem Komputer Lanjut',
      semester: 1,
      sks: 3,
      previousScore: null,
      description:
        'Analisis komputasi paralel, arsitektur prosesor modern, memori terdistribusi, dan akselerator AI.',
    },
    {
      id: 'tko-2',
      code: 'TKO301',
      name: 'Komputasi Awan dan Sistem Terdistribusi',
      semester: 3,
      sks: 3,
      previousScore: null,
      description:
        'Arsitektur cloud computing, konsensus terdistribusi, dan skalabilitas layanan berperforma tinggi.',
    },
    // Genap
    {
      id: 'tko-g1',
      code: 'TKO202',
      name: 'Sistem Tertanam dan IoT Cerdas',
      semester: 2,
      sks: 3,
      previousScore: null,
      description:
        'Integrasi perangkat edge computing, protokol komunikasi IoT, dan inferensi AI pada mikrokontroler.',
    },
    {
      id: 'tko-g2',
      code: 'TKO402',
      name: 'Topik Lanjut Jaringan Generasi Berikutnya',
      semester: 4,
      sks: 3,
      previousScore: null,
      description:
        'Membahas Software-Defined Networking (SDN), otomasi jaringan, dan keandalan infrastruktur masa depan.',
    },
  ],
};
