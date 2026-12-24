import { PRODI_BY_JURUSAN } from './competencyConstants';
import { TI_COURSES_BY_PRODI } from './tiCoursesCatalog';

export const ACADEMIC_YEARS = ['2026/2027', '2025/2026'];

export const SEMESTERS = ['Ganjil', 'Genap'];

export const ACTIVE_COMPETENCY_PERIOD = {
  academicYear: '2026/2027',
  semester: 'Ganjil',
};

// Daftar seluruh prodi di jurusan (default Teknik Informatika mencakup IF, TRM, Geomatika, Animasi, RKS, TRPL, TP, TKO/S2 TK)
export const PRODIS = PRODI_BY_JURUSAN['Teknik Informatika'];

export const getLaboranProdis = (jurusan) => {
  if (jurusan && PRODI_BY_JURUSAN[jurusan]) {
    return PRODI_BY_JURUSAN[jurusan];
  }
  return PRODIS;
};

/**
 * Mengembalikan daftar semester valid sesuai jenjang prodi dan semester aktif.
 * D3 ganjil = [1, 3, 5], D3 genap = [2, 4, 6]
 * D4 ganjil = [1, 3, 5, 7], D4 genap = [2, 4, 6, 8]
 */
export const getAllowedSemestersForProdi = (prodiName = '', semester = 'Ganjil') => {
  const isOdd = semester !== 'Genap';
  const trimmed = String(prodiName || '').trim().toUpperCase();

  if (trimmed.startsWith('D2')) {
    return isOdd ? [1] : [2];
  }
  if (trimmed.startsWith('D3')) {
    return isOdd ? [1, 3, 5] : [2, 4, 6];
  }
  if (trimmed.startsWith('S2')) {
    return isOdd ? [1, 3] : [2, 4];
  }
  return isOdd ? [1, 3, 5, 7] : [2, 4, 6, 8];
};

export const isCourseAllowedForProdiAndSemester = (
  prodiName,
  courseSemester,
  activeSemester = 'Ganjil'
) => {
  const semNum = Number(courseSemester);
  if (!Number.isInteger(semNum) || semNum < 1) return false;
  return getAllowedSemestersForProdi(prodiName, activeSemester).includes(semNum);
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

export const getCourseRowStatus = (course) => {
  if (course?.skipped) return 'Dilewati';
  if (
    course?.score !== null &&
    course?.score !== undefined &&
    course?.score !== ''
  ) {
    return 'Terisi';
  }
  return 'Belum diisi';
};

/**
 * Menghitung warna tombol nomor prodi (putih / merah / kuning / hijau) berdasarkan status tiap MK.
 */
export const getProdiStepSummary = (courses = [], isVisited = false) => {
  const total = courses.length;
  let filled = 0;
  let skipped = 0;
  let empty = 0;

  for (const c of courses) {
    const st = getCourseRowStatus(c);
    if (st === 'Dilewati') skipped += 1;
    else if (st === 'Terisi') filled += 1;
    else empty += 1;
  }

  let color = 'white';
  if (empty === 0) {
    color = skipped > 0 ? 'yellow' : total > 0 ? 'green' : 'white';
  } else if (isVisited) {
    color = 'red';
  }

  return { total, filled, skipped, empty, color };
};

// Basis mata kuliah per prodi untuk semester Ganjil (1,3,5,7) dan Genap (2,4,6,8)
// Mengikuti dokumen resmi Jurusan Teknik Informatika sesuai urutan program studi & semester.
export const INITIAL_COURSES_BY_PRODI = Object.fromEntries(
  Object.entries(TI_COURSES_BY_PRODI).map(([prodi, list], prodiIdx) => [
    prodi,
    list.map((c, idx) => ({
      id: `${prodiIdx + 1}-${idx + 1}-${c.code}`,
      code: c.code,
      name: c.name,
      semester: c.semester,
      sks: c.sks,
      teori: c.teori,
      praktik: c.praktik,
      previousScore: null,
      description: c.description,
    })),
  ])
);
