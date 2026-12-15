// Konstanta & data awal untuk Sarana dan Prasarana (Laboran)

export const SARPRAS_PAGE_SIZE = 10;

export const DEFAULT_ROOM_CATEGORIES = [
  'Ruang kelas',
  'Laboratorium',
  'Workspace',
  'Studio',
  'Bengkel',
  'Auditorium',
];

export const ROOM_CATEGORIES = DEFAULT_ROOM_CATEGORIES;

export const SARPRAS_FILTER_CATEGORIES = [
  'Semua Kategori',
  ...DEFAULT_ROOM_CATEGORIES,
];

export const ROOM_STATUS = {
  AVAILABLE: 'tersedia',
  ISSUE: 'bermasalah',
  BROKEN: 'rusak',
  RENTAL: 'sewa_kerja_sama',
};

export const STATUS_OPTIONS = [
  {
    value: 'tersedia',
    label: 'Tersedia',
    dotColor: '#16A34A',
    badgeClass: 'bg-success-bg text-success-text',
  },
  {
    value: 'bermasalah',
    label: 'Bermasalah',
    dotColor: '#D97706',
    badgeClass: 'bg-[#FEF3C7] text-[#B45309]',
  },
  {
    value: 'rusak',
    label: 'Rusak',
    dotColor: '#DC2626',
    badgeClass: 'bg-[#FEE4E2] text-[#B42318]',
  },
  {
    value: 'sewa_kerja_sama',
    label: 'Sewa/Kerja sama',
    dotColor: '#7C3AED',
    badgeClass: 'bg-[#F3E8FF] text-[#6D28D9]',
  },
];

export const SARPRAS_FILTER_STATUSES = [
  { value: 'Semua Status', label: 'Semua Status' },
  ...STATUS_OPTIONS,
];

export const getStatusMeta = (status) => {
  return (
    STATUS_OPTIONS.find((item) => item.value === status) || STATUS_OPTIONS[0]
  );
};

export const INITIAL_ROOMS = [
  {
    id: 'room-1',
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
    id: 'room-2',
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
    id: 'room-3',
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
    id: 'room-4',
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
    id: 'room-5',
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
    id: 'room-6',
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
    id: 'room-7',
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
    id: 'room-8',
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
    id: 'room-9',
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
    id: 'room-10',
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
    id: 'room-11',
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
    id: 'room-12',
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
