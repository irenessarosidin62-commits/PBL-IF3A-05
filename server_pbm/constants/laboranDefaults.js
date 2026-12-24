const { TI_PRODIS, TI_COURSES_BY_PRODI } = require('./tiCoursesCatalog');

const PRODI_BY_JURUSAN = {
  'Teknik Informatika': TI_PRODIS,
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

const DEFAULT_COURSES_BY_PRODI = Object.fromEntries(
  TI_PRODIS.map((prodiName) => [
    prodiName,
    (TI_COURSES_BY_PRODI[prodiName] || []).map((course, idx) => ({
      ...course,
      sortOrder: idx + 1,
      previousScore: null,
    })),
  ])
);

const buildFallbackCoursesForProdi = () => [];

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
