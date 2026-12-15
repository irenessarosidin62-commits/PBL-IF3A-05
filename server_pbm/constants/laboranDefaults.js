const PRODI_BY_JURUSAN = {
  'Teknik Informatika': [
    'D3 Teknik Informatika',
    'D4 Teknologi Rekayasa Perangkat Lunak',
    'D4 Teknologi Rekayasa Multimedia',
    'D4 Animasi',
    'D4 Rekayasa Keamanan Siber',
    'D3 Teknologi Geomatika',
    'D4 Teknologi Permainan',
    'S2 Teknik Komputer',
  ],
  'Manajemen Bisnis': [
    'D3 Akuntansi',
    'D4 Akuntansi Manajerial',
    'D4 Administrasi Bisnis Terapan',
    'D4 Logistik Perdagangan Internasional',
    'D2 Jalur Cepat Distribusi Barang',
    'S2 Terapan Pemasaran, Inovasi dan Teknologi',
  ],
  'Teknik Mesin': [
    'D3 Teknik Mesin',
    'D3 Teknik Perawatan Pesawat Udara',
    'D4 Teknologi Rekayasa Konstruksi Perkapalan',
    'D4 Teknologi Rekayasa Pengelasan dan Fabrikasi',
    'D4 Teknologi Rekayasa Metalurgi',
    'Program Profesi Insinyur (PSPPI)',
  ],
  'Teknik Elektro': [
    'D3 Teknik Elektronika Manufaktur',
    'D4 Teknologi Rekayasa Elektronika',
    'D3 Teknik Instrumentasi',
    'D4 Teknik Mekatronika',
    'D4 Teknologi Rekayasa Pembangkit Energi',
    'D4 Teknologi Rekayasa Robotika',
  ],
};

const getProdisByJurusan = (jurusan) =>
  PRODI_BY_JURUSAN[jurusan] || PRODI_BY_JURUSAN['Teknik Informatika'];

const DEFAULT_CATEGORIES = [
  'Ruang kelas',
  'Laboratorium',
  'Workspace',
  'Studio',
  'Bengkel',
  'Auditorium',
];

const VALID_ROOM_STATUSES = ['tersedia', 'bermasalah', 'rusak', 'sewa_kerja_sama'];

const INITIAL_ROOMS = [
  {
    code: 'GU 701',
    name: 'Ruang GU 701',
    category: 'Laboratorium',
    facilities: '30 PC, Proyektor, AC, Papan tulis',
    capacity: 40,
    building: 'Gedung Utama',
    floor: 7,
    status: 'tersedia',
  },
  {
    code: 'GU 702',
    name: 'Ruang GU 702',
    category: 'Laboratorium',
    facilities: '28 PC, Proyektor, AC, Smart board',
    capacity: 40,
    building: 'Gedung Utama',
    floor: 7,
    status: 'tersedia',
  },
  {
    code: 'GU 704',
    name: 'Ruang GU 704',
    category: 'Laboratorium',
    facilities: '30 PC, Proyektor, AC',
    capacity: 36,
    building: 'Gedung Utama',
    floor: 7,
    status: 'tersedia',
  },
  {
    code: 'GU 705',
    name: 'Ruang GU 705',
    category: 'Laboratorium',
    facilities: '30 PC, Proyektor, AC, Papan tulis',
    capacity: 30,
    building: 'Gedung Utama',
    floor: 7,
    status: 'tersedia',
  },
  {
    code: 'GU 706',
    name: 'Ruang GU 706',
    category: 'Laboratorium',
    facilities: '25 PC, Proyektor, AC, Smart board',
    capacity: 28,
    building: 'Gedung Utama',
    floor: 7,
    status: 'tersedia',
  },
  {
    code: 'GU 707',
    name: 'Ruang GU 707',
    category: 'Laboratorium',
    facilities: '30 PC, Proyektor, AC, Papan tulis',
    capacity: 30,
    building: 'Gedung Utama',
    floor: 7,
    status: 'bermasalah',
  },
  {
    code: 'GU 501',
    name: 'Ruang GU 501',
    category: 'Ruang kelas',
    facilities: 'Proyektor, AC, Papan tulis',
    capacity: 40,
    building: 'Gedung Utama',
    floor: 5,
    status: 'tersedia',
  },
  {
    code: 'GU 502',
    name: 'Ruang GU 502',
    category: 'Ruang kelas',
    facilities: 'Proyektor, AC, Papan tulis',
    capacity: 40,
    building: 'Gedung Utama',
    floor: 5,
    status: 'tersedia',
  },
  {
    code: 'TA 301',
    name: 'Studio Multimedia TA 301',
    category: 'Studio',
    facilities: '20 PC Grafis, Drawing Tablet, Proyektor, AC',
    capacity: 24,
    building: 'Gedung Tower A',
    floor: 3,
    status: 'tersedia',
  },
  {
    code: 'TA 401',
    name: 'Co-Working Space TA 401',
    category: 'Workspace',
    facilities: 'Meja Kolaborasi, Smart TV, AC, Papan tulis',
    capacity: 25,
    building: 'Gedung Tower A',
    floor: 4,
    status: 'sewa_kerja_sama',
  },
  {
    code: 'TF 101',
    name: 'Bengkel CNC TF 101',
    category: 'Bengkel',
    facilities: 'Mesin CNC, Meja Kerja, Perkakas Standar, K3',
    capacity: 24,
    building: 'Gedung Teaching Factory',
    floor: 1,
    status: 'rusak',
  },
  {
    code: 'AUD 101',
    name: 'Auditorium Utama Polibatam',
    category: 'Auditorium',
    facilities: 'Sound System, Videotron, Podium, AC Sentral',
    capacity: 250,
    building: 'Gedung Utama',
    floor: 1,
    status: 'tersedia',
  },
];

const PERIOD_DEADLINES = {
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

const getPeriodDeadlineInfo = (academicYear, semester) => {
  const key = `${academicYear}|${semester}`;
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

const DEFAULT_COURSES_BY_PRODI = {
  'D3 Teknik Informatika': [
    { code: 'IF318', name: 'Statistika', semester: 3, sks: 2, previousScore: 6, description: 'Mata kuliah ini membahas konsep peluang, pengujian hipotesis, statistika inferensial, serta penerapannya dalam analisis komputasi data.' },
    { code: 'PK31F', name: 'Pendidikan Kewarganegaraan', semester: 3, sks: 5, previousScore: 5, description: 'Mata kuliah ini membentuk wawasan kebangsaan, integritas, dan kesadaran hak dan kewajiban warga negara dalam konteks profesional TI.' },
    { code: 'IF314', name: 'Proyek Inovasi Agile', semester: 1, sks: 6, previousScore: 7, description: 'Mata kuliah berbasis proyek tim untuk mengembangkan produk perangkat lunak menggunakan metodologi Scrum dan prinsip Agile.' },
    { code: 'IF317', name: 'Interaksi Manusia Komputer', semester: 1, sks: 4, previousScore: 8, description: 'Mata kuliah ini mempelajari prinsip desain antarmuka pengguna (UI), pengalaman pengguna (UX), evaluasi heuristik, dan pengujian kegunaan.' },
    { code: 'IF315', name: 'Rekayasa Perangkat Lunak Lanjut', semester: 5, sks: 3, previousScore: null, description: 'Mata kuliah ini mendalami arsitektur perangkat lunak lanjutan, pola desain, pengujian otomatis, dan DevOps.' },
    { code: 'IF316', name: 'Mata Kuliah Pilihan Web', semester: 5, sks: 2, previousScore: null, description: 'Mata kuliah ini membahas konsep dan praktik pengembangan aplikasi web modern dengan menggunakan framework.' },
    { code: 'IF212', name: 'Pemrograman Web Dasar', semester: 2, sks: 4, previousScore: 7, description: 'Membahas struktur HTML semantik, styling responsif CSS, dan pemrograman JavaScript sisi klien.' },
    { code: 'IF214', name: 'Basis Data Relasional', semester: 2, sks: 4, previousScore: 6, description: 'Membahas pemodelan ERD, normalisasi, DDL/DML SQL, serta optimasi query dasar pada MySQL.' },
    { code: 'IF412', name: 'Administrasi Jaringan Komputer', semester: 4, sks: 3, previousScore: null, description: 'Praktik konfigurasi routing, switching, VLAN, firewall, serta pemantauan layanan jaringan laboratorium.' },
    { code: 'IF612', name: 'Komputasi Awan Terapan', semester: 6, sks: 3, previousScore: null, description: 'Implementasi kontainerisasi, virtualisasi server, serta deployment layanan web berbasis cloud.' },
  ],
  'D4 Teknologi Rekayasa Perangkat Lunak': [
    { code: 'TR101', name: 'Algoritma dan Struktur Data Terapan', semester: 1, sks: 3, previousScore: 6, description: 'Mata kuliah ini membahas struktur data fundamental, analisis kompleksitas algoritma, dan implementasi efisien dalam rekayasa perangkat lunak.' },
    { code: 'TR102', name: 'Arsitektur Perangkat Lunak', semester: 3, sks: 3, previousScore: 7, description: 'Mata kuliah ini mempelajari perancangan arsitektur sistem, pola microservices, dan kualitas perangkat lunak skala enterprise.' },
    { code: 'TR301', name: 'Keamanan Aplikasi Web dan Mobile', semester: 5, sks: 3, previousScore: null, description: 'Analisis kerentanan keamanan perangkat lunak berdasarkan standar OWASP, mekanisme otentikasi aman, dan audit kode.' },
    { code: 'TR701', name: 'Kapita Selekta Rekayasa PL', semester: 7, sks: 2, previousScore: null, description: 'Membahas tren rekayasa perangkat lunak modern, platform engineering, dan kesiapan integrasi industri.' },
    { code: 'TR201', name: 'Pengujian dan Penjaminan Mutu PL', semester: 2, sks: 3, previousScore: 6, description: 'Metodologi software quality assurance (SQA), pengujian otomatis, integration testing, dan CI/CD.' },
    { code: 'TR402', name: 'Pengembangan Aplikasi Enterprise', semester: 4, sks: 4, previousScore: null, description: 'Perancangan aplikasi skala besar menggunakan arsitektur terdistribusi, message broker, dan API gateway.' },
    { code: 'TR602', name: 'DevOps dan Orkestrasi Kontainer', semester: 6, sks: 3, previousScore: null, description: 'Otomatisasi pipeline build, deployment kontainer, monitoring, dan manajemen infrastruktur sebagai kode.' },
  ],
  'D4 Teknologi Rekayasa Multimedia': [
    { code: 'TRM101', name: 'Desain Grafis dan Multimedia Interaktif', semester: 1, sks: 3, previousScore: null, description: 'Membahas prinsip desain visual, tipografi, animasi vektor, dan produksi konten multimedia interaktif.' },
    { code: 'TRM301', name: 'Produksi Audio dan Video Digital', semester: 3, sks: 4, previousScore: null, description: 'Teknik perekaman, penyuntingan audio-video non-linear, color grading, serta tata cahaya studio.' },
    { code: 'TRM501', name: 'Realitas Virtual dan Tertambah (VR/AR)', semester: 5, sks: 3, previousScore: null, description: 'Pengembangan aplikasi interaktif berbasis Virtual Reality dan Augmented Reality untuk perangkat imersif.' },
    { code: 'TRM202', name: 'Fotografi dan Sinematografi Digital', semester: 2, sks: 3, previousScore: null, description: 'Penguasaan komposisi kamera, pencahayaan studio, serta teknik pengambilan gambar bergerak.' },
    { code: 'TRM402', name: 'Motion Graphic dan Efek Visual', semester: 4, sks: 3, previousScore: null, description: 'Pembuatan animasi grafis bergerak, compositing, dan integrasi visual effects pascaproduksi.' },
  ],
  'D4 Animasi': [
    { code: 'AN101', name: 'Prinsip Dasar Animasi', semester: 1, sks: 3, previousScore: null, description: 'Mempelajari 12 prinsip animasi, timing, spacing, squash and stretch, serta keyframing dasar.' },
    { code: 'AN301', name: 'Pemodelan Karakter 3D', semester: 3, sks: 4, previousScore: null, description: 'Teknik sculpting, retopology, UV unwrapping, dan texturing karakter 3D untuk produksi film animasi.' },
    { code: 'AN501', name: 'Rigging dan Animasi Karakter 3D', semester: 5, sks: 4, previousScore: null, description: 'Perancangan sistem tulang (rigging), skinning, facial blendshape, dan akting karakter 3D.' },
    { code: 'AN202', name: 'Storyboard dan Pra-Produksi Animasi', semester: 2, sks: 3, previousScore: null, description: 'Penyusunan naskah visual, animatik, desain konsep lingkungan, dan alur kerja pra-produksi.' },
    { code: 'AN402', name: 'Lighting, Rendering, dan Compositing 3D', semester: 4, sks: 3, previousScore: null, description: 'Pengaturan pencahayaan berbasis fisik, render pass, dan kompositing akhir adegan animasi.' },
  ],
  'D4 Rekayasa Keamanan Siber': [
    { code: 'RKS101', name: 'Dasar Keamanan Jaringan dan Sistem', semester: 1, sks: 3, previousScore: null, description: 'Pengenalan prinsip CIA triad, pengamanan host sistem operasi, serta dasar pengamanan lalu lintas jaringan.' },
    { code: 'RKS301', name: 'Kriptografi Terapan', semester: 3, sks: 3, previousScore: null, description: 'Algoritma enkripsi simetris, asimetris, fungsi hash, manajemen kunci, dan tanda tangan digital.' },
    { code: 'RKS501', name: 'Forensik Digital dan Respons Insiden', semester: 5, sks: 4, previousScore: null, description: 'Akuisisi bukti digital, analisis memori dan disk, serta prosedur penanganan insiden keamanan siber.' },
    { code: 'RKS202', name: 'Pengujian Penetrasi dan Peretasan Etis', semester: 2, sks: 4, previousScore: null, description: 'Metodologi reconnaissance, vulnerability assessment, eksploitasi terkendali di lab, dan pelaporan temuan.' },
    { code: 'RKS402', name: 'Operasi Keamanan Siber (SOC)', semester: 4, sks: 3, previousScore: null, description: 'Pemantauan log SIEM, deteksi anomali, threat hunting, dan penyusunan playbook keamanan.' },
  ],
  'D3 Teknologi Geomatika': [
    { code: 'GM101', name: 'Ilmu Ukur Tanah dan Pemetaan Terestris', semester: 1, sks: 4, previousScore: null, description: 'Pengukuran sudut, jarak, beda tinggi menggunakan total station dan waterpass di lapangan.' },
    { code: 'GM301', name: 'Sistem Informasi Geografis (SIG)', semester: 3, sks: 3, previousScore: null, description: 'Pengelolaan basis data spasial, pemetaan digital tematik, dan analisis geospasial.' },
    { code: 'GM501', name: 'Fotogrametri dan Pemetaan Drone (UAV)', semester: 5, sks: 3, previousScore: null, description: 'Perencanaan misi terbang UAV, pengolahan orthomosaic, serta pemodelan elevasi digital.' },
    { code: 'GM202', name: 'Penginderaan Jauh Digital', semester: 2, sks: 3, previousScore: null, description: 'Koreksi radiometrik, klasifikasi citra satelit, dan pemantauan perubahan tutupan lahan.' },
    { code: 'GM402', name: 'Survei Hidrografi Dasar', semester: 4, sks: 3, previousScore: null, description: 'Pengukuran kedalaman perairan (batimetri) dan pemetaan pesisir berbasis perangkat sonar.' },
  ],
  'D4 Teknologi Permainan': [
    { code: 'TP101', name: 'Pengantar Desain dan Mekanik Gim', semester: 1, sks: 3, previousScore: null, description: 'Perancangan gameplay loop, aturan mekanik gim, balancing, dan penyusunan Game Design Document.' },
    { code: 'TP301', name: 'Pemrograman Mesin Gim (Game Engine)', semester: 3, sks: 4, previousScore: null, description: 'Implementasi fisika gim, state machine karakter, input handling, dan scripting di engine 2D/3D.' },
    { code: 'TP501', name: 'Kecerdasan Buatan untuk Gim', semester: 5, sks: 3, previousScore: null, description: 'Algoritma pathfinding, behavior tree, serta pengambilan keputusan NPC yang adaptif.' },
    { code: 'TP202', name: 'Aset 2D/3D dan Level Design', semester: 2, sks: 3, previousScore: null, description: 'Integrasi aset visual, optimasi polygon/tekstur, dan perancangan alur level yang menarik.' },
    { code: 'TP402', name: 'Gim Multipemain dan Jaringan', semester: 4, sks: 3, previousScore: null, description: 'Sinkronisasi state jaringan, arsitektur client-server untuk gim daring, dan pengujian latensi.' },
  ],
  'S2 Teknik Komputer': [
    { code: 'TKO101', name: 'Arsitektur Sistem Komputer Lanjut', semester: 1, sks: 3, previousScore: null, description: 'Analisis komputasi paralel, arsitektur prosesor modern, memori terdistribusi, dan akselerator AI.' },
    { code: 'TKO301', name: 'Komputasi Awan dan Sistem Terdistribusi', semester: 3, sks: 3, previousScore: null, description: 'Arsitektur cloud computing, konsensus terdistribusi, dan skalabilitas layanan berperforma tinggi.' },
    { code: 'TKO202', name: 'Sistem Tertanam dan IoT Cerdas', semester: 2, sks: 3, previousScore: null, description: 'Integrasi perangkat edge computing, protokol komunikasi IoT, dan inferensi AI pada mikrokontroler.' },
    { code: 'TKO402', name: 'Topik Lanjut Jaringan Generasi Berikutnya', semester: 4, sks: 3, previousScore: null, description: 'Membahas Software-Defined Networking (SDN), otomasi jaringan, dan keandalan infrastruktur masa depan.' },
  ],
};

const buildFallbackCoursesForProdi = (prodiName) => {
  const prefix = prodiName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'MK';
  return [
    { code: `${prefix}101`, name: `Praktikum Dasar ${prodiName}`, semester: 1, sks: 3, previousScore: null, description: `Mata kuliah praktikum dasar untuk mendukung kompetensi laboratorium program studi ${prodiName}.` },
    { code: `${prefix}301`, name: `Praktikum Terapan ${prodiName}`, semester: 3, sks: 3, previousScore: null, description: `Mata kuliah praktikum terapan tingkat lanjut program studi ${prodiName}.` },
    { code: `${prefix}202`, name: `Lab Keahlian ${prodiName}`, semester: 2, sks: 3, previousScore: null, description: `Mata kuliah laboratorium keahlian semester genap program studi ${prodiName}.` },
    { code: `${prefix}402`, name: `Proyek Laboratorium ${prodiName}`, semester: 4, sks: 3, previousScore: null, description: `Mata kuliah proyek terapan semester genap program studi ${prodiName}.` },
  ];
};

module.exports = {
  PRODI_BY_JURUSAN,
  getProdisByJurusan,
  DEFAULT_CATEGORIES,
  VALID_ROOM_STATUSES,
  INITIAL_ROOMS,
  getPeriodDeadlineInfo,
  DEFAULT_COURSES_BY_PRODI,
  buildFallbackCoursesForProdi,
};
