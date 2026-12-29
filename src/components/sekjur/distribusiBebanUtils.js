import * as XLSX from 'xlsx';
import { TI_COURSES_BY_PRODI, TI_PRODIS } from '../../constants/tiCoursesCatalog.js';

export const CLASS_KEYS = ['A', 'B', 'C', 'D', 'E', 'Batamindo'];
export const ROOM_CLASS_KEYS = ['A', 'B', 'C', 'D', 'E'];
export const REGULAR_CLASS_KEYS = ['A', 'B', 'C', 'D'];
export const STORAGE_KEY_DISTRIBUSI = 'siap_pbm_distribusi_beban_v3';

export const isClassroomCategory = (category = '') =>
  String(category).trim().toLowerCase().includes('ruang kelas');

export const isLabOrWorkspaceCategory = (category = '') => {
  const c = String(category).trim().toLowerCase();
  return c.includes('lab') || c.includes('workspace');
};

export const getClassDisplayLabel = (clsKey) => {
  if (clsKey === 'Batamindo') return 'Kelas Batamindo';
  if (clsKey === 'E') return 'Kelas E (Baru)';
  return `Kelas ${clsKey}`;
};

export const LECTURER_DIRECTORY = [
  { code: 'DW', name: 'Dwi Amalia Purnamasari, S.T., M.Kom.' },
  { code: 'SS', name: 'Slamet Santoso, M.Kom.' },
  { code: 'ND', name: 'Nadya Satya Handayani, M.Kom.' },
  { code: 'YR', name: 'Yeni Rokhayati, S.S.T., M.Sc.' },
  { code: 'HW', name: 'Hendra Wijaya, S.T., M.Eng.' },
  { code: 'NZ', name: 'Nur Zahrati Janah, M.Kom.' },
  { code: 'UM', name: 'Umi Salamah, M.T.' },
  { code: 'CI', name: 'Candra Irawan, M.Kom.' },
  { code: 'EV', name: 'Eva Kurniawati, S.T., M.T.' },
  { code: 'NN', name: 'Nanda Nugroho, M.Kom.' },
  { code: 'HT', name: 'Dr. Ahmad Hamim Thohari, S.T., M.T.' },
  { code: 'GL', name: 'Galih Pratama, M.Kom.' },
  { code: 'DE', name: 'Dedi Erawan, S.T., M.T.' },
  { code: 'KV', name: 'Kevin Akbar, M.Kom.' },
  { code: 'SH', name: 'Shinta Hapsari, S.Si., M.Si.' },
  { code: 'RC', name: 'Rahmat Cahyadi, M.Pd.' },
  { code: 'NR', name: 'Nuria Rahma, M.Kom.' },
  { code: 'AD', name: 'Aditya Darmawan, M.T.' },
  { code: 'MF', name: 'M. Fajar Ramadhan, M.Kom.' },
  { code: 'NC', name: 'Nadia Christina, M.Kom.' },
  { code: 'FD', name: 'Fadli Darma, M.T.' },
  { code: 'SW', name: 'Swono Sibagariang, S.Kom., M.Kom.' },
  { code: 'SR', name: 'Sri Rahayu, S.Pd., M.Ed.' },
  { code: 'AR', name: 'Arif Basofi, S.Kom., M.T.' },
  { code: 'AF', name: 'Afifah Putri, M.Kom.' },
  { code: 'MA', name: 'Muhammad Arief, M.T.' },
  { code: 'RK', name: 'Rizky Kurniawan, M.Kom.' }
];

export const LECTURER_NAME_MAP = Object.fromEntries(
  LECTURER_DIRECTORY.map((l) => [l.code, l.name])
);

const emptyExtraClasses = {
  E: { teori: null, praktik: null },
  Batamindo: { teori: null, praktik: null }
};

const BASE_PRESET_DISTRIBUSI_COURSES = [
  // Teknik Informatika (12 MK sesuai referensi)
  {
    id: 1,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'IF101',
    name: 'Pengantar Proyek Perangkat Lunak',
    teoriKelas: 0,
    teoriOnline: 0,
    praktikJam: 4,
    sks: 2,
    sksTeori: 0,
    sksPraktikum: 2,
    koord: 'DW',
    classes: {
      A: { teori: null, praktik: 'SS' },
      B: { teori: null, praktik: 'YR' },
      C: { teori: null, praktik: 'NZ' },
      D: { teori: null, praktik: 'DW' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: null, praktik: 'DW' }
  },
  {
    id: 2,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'IF102',
    name: 'Pengantar Teknologi Informasi',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'EV',
    classes: {
      A: { teori: 'UM', praktik: 'UM' },
      B: { teori: 'UM', praktik: 'UM' },
      C: { teori: 'EV', praktik: 'EV' },
      D: { teori: 'EV', praktik: 'EV' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'EV', praktik: 'UM' }
  },
  {
    id: 3,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'IF103',
    name: 'Dasar Pemrograman Web',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'CI',
    classes: {
      A: { teori: 'CI', praktik: 'NN' },
      B: { teori: 'CI', praktik: 'CI' },
      C: { teori: 'CI', praktik: 'CI' },
      D: { teori: 'CI', praktik: 'CI' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'CI', praktik: 'NN' }
  },
  {
    id: 4,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'IF104',
    name: 'Dasar Pemrograman',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 4,
    sksTeori: 2,
    sksPraktikum: 2,
    koord: 'NZ',
    classes: {
      A: { teori: 'HT', praktik: 'HT' },
      B: { teori: 'HT', praktik: 'GL' },
      C: { teori: 'NZ', praktik: 'NZ' },
      D: { teori: 'NZ', praktik: 'NZ' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'NZ', praktik: 'GL' }
  },
  {
    id: 5,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'IF105',
    name: 'Sistem Komputer',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'DE',
    classes: {
      A: { teori: 'DE', praktik: 'KV' },
      B: { teori: 'DE', praktik: 'KV' },
      C: { teori: 'DE', praktik: 'DE' },
      D: { teori: 'DE', praktik: 'DE' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'DE', praktik: 'KV' }
  },
  {
    id: 6,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'IF106',
    name: 'Matematika',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 0,
    sks: 3,
    sksTeori: 3,
    sksPraktikum: 0,
    koord: 'SH',
    classes: {
      A: { teori: 'SH', praktik: null },
      B: { teori: 'SH', praktik: null },
      C: { teori: 'SH', praktik: null },
      D: { teori: 'SH', praktik: null },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'SH', praktik: null }
  },
  {
    id: 7,
    prodi: 'Teknik Informatika',
    semester: 1,
    code: 'PK2IF',
    name: 'Pendidikan Pancasila',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 0,
    sks: 2,
    sksTeori: 2,
    sksPraktikum: 0,
    koord: 'RC',
    classes: {
      A: { teori: 'RC', praktik: null },
      B: { teori: 'RC', praktik: null },
      C: { teori: 'RC', praktik: null },
      D: { teori: 'RC', praktik: null },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'RC', praktik: null }
  },
  {
    id: 8,
    prodi: 'Teknik Informatika',
    semester: 3,
    code: 'IF314',
    name: 'Proyek Inovasi Agile',
    teoriKelas: 0,
    teoriOnline: 0,
    praktikJam: 4,
    sks: 3,
    sksTeori: 0,
    sksPraktikum: 3,
    koord: 'HT',
    classes: {
      A: { teori: null, praktik: 'SS' },
      B: { teori: null, praktik: 'NN' },
      C: { teori: null, praktik: 'NR' },
      D: { teori: null, praktik: 'AD' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: null, praktik: 'HT' }
  },
  {
    id: 9,
    prodi: 'Teknik Informatika',
    semester: 3,
    code: 'IF315',
    name: 'Rekayasa Perangkat Lunak Lanjut',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'HW',
    classes: {
      A: { teori: 'DW', praktik: 'DW' },
      B: { teori: 'DW', praktik: 'DW' },
      C: { teori: 'HW', praktik: 'HW' },
      D: { teori: 'HW', praktik: 'HW' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'HW', praktik: 'DW' }
  },
  {
    id: 10,
    prodi: 'Teknik Informatika',
    semester: 3,
    code: 'IF316',
    name: 'Mata Kuliah Pilihan 1',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 4,
    sksTeori: 2,
    sksPraktikum: 2,
    koord: 'MF',
    classes: {
      A: { teori: 'SS', praktik: 'SS' },
      B: { teori: 'MF', praktik: 'MF' },
      C: { teori: 'NC', praktik: 'NC' },
      D: { teori: 'FD', praktik: 'FD' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'MF', praktik: 'NC' }
  },
  {
    id: 11,
    prodi: 'Teknik Informatika',
    semester: 3,
    code: 'IF317',
    name: 'Interaksi Manusia Komputer',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 4,
    sksTeori: 2,
    sksPraktikum: 2,
    koord: 'ND',
    classes: {
      A: { teori: 'ND', praktik: 'NN' },
      B: { teori: 'ND', praktik: 'ND' },
      C: { teori: 'ND', praktik: 'ND' },
      D: { teori: 'ND', praktik: 'ND' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'ND', praktik: 'NN' }
  },
  {
    id: 12,
    prodi: 'Teknik Informatika',
    semester: 3,
    code: 'IF318',
    name: 'Statistika',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 0,
    sks: 3,
    sksTeori: 3,
    sksPraktikum: 0,
    koord: 'YR',
    classes: {
      A: { teori: 'YR', praktik: null },
      B: { teori: 'YR', praktik: null },
      C: { teori: 'YR', praktik: null },
      D: { teori: 'YR', praktik: null },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'YR', praktik: null }
  },

  // Teknik Rekayasa Perangkat Lunak
  {
    id: 201,
    prodi: 'Teknik Rekayasa Perangkat Lunak',
    semester: 1,
    code: 'TR101',
    name: 'Algoritma dan Struktur Data Terapan',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'DW',
    classes: {
      A: { teori: 'DW', praktik: 'AR' },
      B: { teori: 'AR', praktik: 'DW' },
      C: { teori: 'NZ', praktik: 'NZ' },
      D: { teori: 'DW', praktik: 'DW' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'DW', praktik: 'AR' }
  },
  {
    id: 202,
    prodi: 'Teknik Rekayasa Perangkat Lunak',
    semester: 1,
    code: 'TR102',
    name: 'Basis Data Terapan',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'SW',
    classes: {
      A: { teori: 'SW', praktik: 'MA' },
      B: { teori: 'SW', praktik: 'SW' },
      C: { teori: 'MA', praktik: 'MA' },
      D: { teori: 'MA', praktik: 'SW' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'SW', praktik: 'MA' }
  },
  {
    id: 203,
    prodi: 'Teknik Rekayasa Perangkat Lunak',
    semester: 3,
    code: 'TR201',
    name: 'Arsitektur Perangkat Lunak',
    teoriKelas: 2,
    teoriOnline: 0,
    praktikJam: 0,
    sks: 2,
    sksTeori: 2,
    sksPraktikum: 0,
    koord: null,
    classes: {
      A: { teori: 'NZ', praktik: null },
      B: { teori: 'DW', praktik: null },
      C: { teori: 'AF', praktik: null },
      D: { teori: 'NZ', praktik: null },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'AF', praktik: null }
  },

  // Animasi
  {
    id: 301,
    prodi: 'Animasi',
    semester: 1,
    code: 'AN101',
    name: 'Prinsip Dasar Animasi 2D',
    teoriKelas: 1,
    teoriOnline: 0,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'HT',
    classes: {
      A: { teori: 'HT', praktik: 'GL' },
      B: { teori: 'GL', praktik: 'HT' },
      C: { teori: 'HT', praktik: 'HT' },
      D: { teori: 'GL', praktik: 'GL' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'HT', praktik: 'GL' }
  },

  // Rekayasa Keamanan Siber
  {
    id: 401,
    prodi: 'Rekayasa Keamanan Siber',
    semester: 1,
    code: 'RK101',
    name: 'Dasar Keamanan Jaringan',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'DE',
    classes: {
      A: { teori: 'DE', praktik: 'KV' },
      B: { teori: 'KV', praktik: 'RK' },
      C: { teori: 'RK', praktik: 'DE' },
      D: { teori: 'DE', praktik: 'DE' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'DE', praktik: 'KV' }
  },

  // Teknologi Rekayasa Multimedia
  {
    id: 501,
    prodi: 'Teknologi Rekayasa Multimedia',
    semester: 1,
    code: 'TM101',
    name: 'Desain Multimedia Interaktif',
    teoriKelas: 0,
    teoriOnline: 2,
    praktikJam: 4,
    sks: 3,
    sksTeori: 1,
    sksPraktikum: 2,
    koord: 'ND',
    classes: {
      A: { teori: 'ND', praktik: 'AF' },
      B: { teori: 'ND', praktik: 'CI' },
      C: { teori: 'AF', praktik: 'AF' },
      D: { teori: 'CI', praktik: 'ND' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'ND', praktik: 'AF' }
  },

  // Teknik Geomatika
  {
    id: 601,
    prodi: 'Teknik Geomatika',
    semester: 1,
    code: 'GM101',
    name: 'Pemetaan dan Survei Terestris',
    teoriKelas: 2,
    teoriOnline: 0,
    praktikJam: 2,
    sks: 3,
    sksTeori: 2,
    sksPraktikum: 1,
    koord: 'HW',
    classes: {
      A: { teori: 'HW', praktik: 'HW' },
      B: { teori: 'HW', praktik: 'SS' },
      C: { teori: 'SS', praktik: 'HW' },
      D: { teori: 'HW', praktik: 'HW' },
      ...emptyExtraClasses
    },
    recommendedE: { teori: 'HW', praktik: 'SS' }
  }
];

const BASE_TI_D3_PRESETS = BASE_PRESET_DISTRIBUSI_COURSES.filter(
  (c) => c.prodi === 'Teknik Informatika'
);
const D3_TI_PRESET_BY_KEY = new Map(
  BASE_TI_D3_PRESETS.map((c) => [`${c.code}::${c.name}`, c])
);

const DEFAULT_SLOT_LECTURERS = ['DW', 'SS', 'ND', 'YR', 'HW', 'NZ'];

export const INITIAL_DISTRIBUSI_COURSES = TI_PRODIS.flatMap((prodi, prodiIdx) => {
  const oddCourses = (TI_COURSES_BY_PRODI[prodi] || []).filter(
    (c) => Number(c.semester) % 2 !== 0
  );
  return oddCourses.map((c, idx) => {
    const preset =
      prodi === 'D3 Teknik Informatika'
        ? D3_TI_PRESET_BY_KEY.get(`${c.code}::${c.name}`)
        : null;
    if (preset) {
      return {
        ...preset,
        prodi: 'D3 Teknik Informatika',
        semester: c.semester,
        sks: c.sks,
        sksTeori: c.teori,
        sksPraktikum: c.praktik
      };
    }
    const lec = DEFAULT_SLOT_LECTURERS[idx % DEFAULT_SLOT_LECTURERS.length];
    const hasTeori = Number(c.teori) > 0;
    const hasPraktik = Number(c.praktik) > 0;
    return {
      id: (prodiIdx + 1) * 100 + idx + 1,
      prodi,
      semester: c.semester,
      code: c.code,
      name: c.name,
      teoriKelas: hasTeori ? Number(c.teori) : 0,
      teoriOnline: 0,
      praktikJam: hasPraktik ? Number(c.praktik) * 2 : 0,
      sks: c.sks,
      sksTeori: Number(c.teori) || 0,
      sksPraktikum: Number(c.praktik) || 0,
      koord: lec,
      classes: {
        A: { teori: hasTeori ? lec : null, praktik: hasPraktik ? lec : null },
        B: { teori: hasTeori ? lec : null, praktik: hasPraktik ? lec : null },
        C: { teori: null, praktik: null },
        D: { teori: null, praktik: null },
        ...emptyExtraClasses
      },
      recommendedE: {
        teori: hasTeori ? lec : null,
        praktik: hasPraktik ? lec : null
      }
    };
  });
});

export const getCourseTotalTeoriJam = (course) =>
  Number(course?.teoriKelas || 0) + Number(course?.teoriOnline || 0);

export const getCourseTotalJam = (course) =>
  getCourseTotalTeoriJam(course) + Number(course?.praktikJam || 0);

export const getCourseSlotConfig = (course) => ({
  hasTeori: getCourseTotalTeoriJam(course) > 0,
  hasPraktik: Number(course?.praktikJam || 0) > 0
});

export const normalizeSingleSlotValue = (value) => {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) {
    throw new Error('Satu slot hanya dapat diisi oleh satu dosen.');
  }
  const clean = String(value).trim().toUpperCase();
  if (!clean) return null;
  if (/[\s,;]+/.test(clean)) {
    throw new Error('Tidak boleh memasukkan lebih dari satu dosen dalam satu slot.');
  }
  return clean;
};

export const validateSlotAssignment = ({ course, classKey, slotType, lecturerCode }) => {
  if (!course) {
    return { valid: false, error: 'Mata kuliah tidak ditemukan.' };
  }
  if (!CLASS_KEYS.includes(classKey)) {
    return { valid: false, error: `Kelas "${classKey}" tidak valid.` };
  }
  if (slotType !== 'teori' && slotType !== 'praktik') {
    return { valid: false, error: 'Jenis slot harus Teori atau Praktikum.' };
  }

  const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
  if (slotType === 'teori' && !hasTeori) {
    return {
      valid: false,
      error: `${course.name} memiliki Teori 0 jam sehingga tidak memiliki slot Teori.`
    };
  }
  if (slotType === 'praktik' && !hasPraktik) {
    return {
      valid: false,
      error: `${course.name} memiliki Praktik 0 jam sehingga tidak memiliki slot Praktikum.`
    };
  }

  try {
    const normalized = normalizeSingleSlotValue(lecturerCode);
    return { valid: true, lecturerCode: normalized };
  } catch (err) {
    return { valid: false, error: err.message };
  }
};

export const sanitizeCourseClasses = (course) => {
  const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
  const sanitized = {};

  CLASS_KEYS.forEach((cls) => {
    const rawSlot = course.classes?.[cls] || {};
    let teori = null;
    let praktik = null;
    try {
      teori = hasTeori ? normalizeSingleSlotValue(rawSlot.teori) : null;
    } catch {
      teori = null;
    }
    try {
      praktik = hasPraktik ? normalizeSingleSlotValue(rawSlot.praktik) : null;
    } catch {
      praktik = null;
    }
    sanitized[cls] = { teori, praktik };
  });

  return sanitized;
};

export const loadStoredDistribusiState = () => {
  const fallback = {
    courses: INITIAL_DISTRIBUSI_COURSES.map((c) => ({
      ...c,
      classes: sanitizeCourseClasses(c)
    })),
    currentStep: 1
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY_DISTRIBUSI);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.assignments)) return fallback;

    const assignmentMap = new Map(
      parsed.assignments.map((a) => [a.courseId, a])
    );

    const hydratedCourses = INITIAL_DISTRIBUSI_COURSES.map((baseCourse) => {
      const saved = assignmentMap.get(baseCourse.id);
      if (!saved) {
        return {
          ...baseCourse,
          classes: sanitizeCourseClasses(baseCourse)
        };
      }

      const merged = {
        ...baseCourse,
        koord: saved.koord !== undefined ? saved.koord : baseCourse.koord,
        classes: saved.classes || baseCourse.classes
      };
      return {
        ...merged,
        classes: sanitizeCourseClasses(merged)
      };
    });

    return {
      courses: hydratedCourses,
      currentStep: Number(parsed.currentStep) || 1
    };
  } catch {
    return fallback;
  }
};

export const saveDistribusiState = (courses, currentStep) => {
  const payload = {
    version: 3,
    currentStep,
    updatedAt: new Date().toISOString(),
    assignments: courses.map((c) => ({
      courseId: c.id,
      prodi: c.prodi,
      code: c.code,
      koord: c.koord || null,
      classes: sanitizeCourseClasses(c)
    }))
  };

  localStorage.setItem(STORAGE_KEY_DISTRIBUSI, JSON.stringify(payload));
};

export const isClassFilled = (course, clsData) => {
  const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
  if (hasTeori && hasPraktik) {
    return Boolean(clsData?.teori) && Boolean(clsData?.praktik);
  }
  if (hasTeori) return Boolean(clsData?.teori);
  if (hasPraktik) return Boolean(clsData?.praktik);
  return false;
};

export const hasAnyAssignedInClass = (course, clsData) => {
  const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
  return (
    (hasTeori && Boolean(clsData?.teori)) ||
    (hasPraktik && Boolean(clsData?.praktik))
  );
};

export const calculateLecturerLoadRecap = (
  courses = [],
  lecturerDirectory = LECTURER_DIRECTORY
) => {
  const nameMap = {
    ...LECTURER_NAME_MAP,
    ...Object.fromEntries(lecturerDirectory.map((l) => [l.code, l.name]))
  };
  const map = new Map();

  const ensureEntry = (code) => {
    if (!map.has(code)) {
      map.set(code, {
        code,
        name: nameMap[code] || code,
        courseNames: new Set(),
        courseIds: new Set(),
        classKeys: new Set(),
        teoriSlots: 0,
        praktikSlots: 0,
        teoriHours: 0,
        praktikHours: 0,
        sksTeori: 0,
        sksPraktikum: 0,
        totalSks: 0,
        totalJam: 0
      });
    }
    return map.get(code);
  };

  courses.forEach((course) => {
    const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
    const teoriWeight = Number(course.sksTeori || 0);
    const praktikWeight = Number(course.sksPraktikum || 0);
    const teoriHoursPerClass = getCourseTotalTeoriJam(course);
    const praktikHoursPerClass = Number(course.praktikJam || 0);

    CLASS_KEYS.forEach((cls) => {
      const clsData = course.classes?.[cls];
      if (!clsData) return;

      if (hasTeori && clsData.teori) {
        const entry = ensureEntry(clsData.teori);
        entry.courseIds.add(course.id);
        entry.courseNames.add(course.name);
        entry.classKeys.add(`${course.id}-${cls}`);
        entry.teoriSlots += 1;
        entry.teoriHours += teoriHoursPerClass;
        entry.sksTeori += teoriWeight;
        entry.totalSks += teoriWeight;
        entry.totalJam += teoriHoursPerClass;
      }

      if (hasPraktik && clsData.praktik) {
        const entry = ensureEntry(clsData.praktik);
        entry.courseIds.add(course.id);
        entry.courseNames.add(course.name);
        entry.classKeys.add(`${course.id}-${cls}`);
        entry.praktikSlots += 1;
        entry.praktikHours += praktikHoursPerClass;
        entry.sksPraktikum += praktikWeight;
        entry.totalSks += praktikWeight;
        entry.totalJam += praktikHoursPerClass;
      }
    });
  });

  return Array.from(map.values())
    .map((item) => ({
      code: item.code,
      name: item.name,
      courseCount: item.courseIds.size,
      courseNames: Array.from(item.courseNames),
      classCount: item.classKeys.size,
      teoriSlots: item.teoriSlots,
      praktikSlots: item.praktikSlots,
      teoriHours: item.teoriHours,
      praktikHours: item.praktikHours,
      sksTeori: item.sksTeori,
      sksPraktikum: item.sksPraktikum,
      totalSks: item.totalSks,
      totalJam: item.totalJam
    }))
    .sort((a, b) => b.totalSks - a.totalSks || a.code.localeCompare(b.code));
};

export const exportDistribusiBebanToExcel = (
  courses = [],
  lecturerRecap = [],
  { selectedProdi, selectedTahun, activeTab = 'classes', rooms = [] } = {}
) => {
  const safeProdi = String(selectedProdi || 'Semua_Prodi').replace(/\s+/g, '_');
  const safeTahun = String(selectedTahun || '2026-2027').replace('/', '-');
  const wb = XLSX.utils.book_new();

  if (activeTab === 'rooms') {
    const roomById = new Map(rooms.map((r) => [Number(r.id), r]));
    const roomLabel = (roomId) => {
      if (!roomId) return '-';
      const r = roomById.get(Number(roomId));
      return r ? `${r.code} (${r.capacity} orang)` : '-';
    };

    const roomHeaders = [
      'No',
      'Kode Mata Kuliah',
      'Nama Mata Kuliah',
      'Total SKS',
      'Teori (Jam)',
      'Praktik (Jam)',
      'Total Jam',
      'Koordinator',
      'Kelas A - Ruang Teori',
      'Kelas A - Ruang Praktikum',
      'Kelas B - Ruang Teori',
      'Kelas B - Ruang Praktikum',
      'Kelas C - Ruang Teori',
      'Kelas C - Ruang Praktikum',
      'Kelas D - Ruang Teori',
      'Kelas D - Ruang Praktikum',
      'Kelas E - Ruang Teori',
      'Kelas E - Ruang Praktikum'
    ];

    const roomRows = courses.map((c, idx) => {
      const { hasTeori, hasPraktik } = getCourseSlotConfig(c);
      const cells = [];
      ROOM_CLASS_KEYS.forEach((cls) => {
        const slot = c.classes?.[cls] || {};
        cells.push(hasTeori ? roomLabel(slot.teoriRoomId) : 'Tidak ada');
        cells.push(hasPraktik ? roomLabel(slot.praktikRoomId) : 'Tidak ada');
      });
      return [
        idx + 1,
        c.code,
        c.name,
        c.sks,
        getCourseTotalTeoriJam(c),
        Number(c.praktikJam || 0),
        getCourseTotalJam(c),
        c.koord || 'Belum ditetapkan',
        ...cells
      ];
    });

    const wsRooms = XLSX.utils.aoa_to_sheet([roomHeaders, ...roomRows]);
    wsRooms['!cols'] = [
      { wch: 6 },
      { wch: 16 },
      { wch: 34 },
      { wch: 10 },
      { wch: 12 },
      { wch: 13 },
      { wch: 10 },
      { wch: 16 },
      ...Array(10).fill({ wch: 22 })
    ];
    XLSX.utils.book_append_sheet(wb, wsRooms, 'Ruang per Mata Kuliah');
    XLSX.writeFile(wb, `Ruang_Perkuliahan_${safeProdi}_${safeTahun}.xlsx`);
    return;
  }

  const recapHeaders = [
    'No',
    'Kode',
    'Nama Dosen',
    'Mata Kuliah Diampu',
    'Jumlah Kelas',
    'Total Jam Teori',
    'Total Jam Praktikum',
    'Total SKS',
    'Total Jam Mengajar'
  ];
  const recapRows = lecturerRecap.map((l, idx) => [
    idx + 1,
    l.code,
    l.name,
    Array.isArray(l.courseNames) && l.courseNames.length > 0
      ? l.courseNames.join(', ')
      : `${l.courseCount} MK`,
    l.classCount ?? l.teoriSlots + l.praktikSlots,
    `${l.teoriHours ?? l.sksTeori} jam (${l.sksTeori} SKS)`,
    `${l.praktikHours ?? l.sksPraktikum * 2} jam (${l.sksPraktikum} SKS)`,
    l.totalSks,
    `${l.totalJam ?? l.totalSks} jam`
  ]);
  const wsRecap = XLSX.utils.aoa_to_sheet([recapHeaders, ...recapRows]);
  wsRecap['!cols'] = [
    { wch: 6 },
    { wch: 10 },
    { wch: 34 },
    { wch: 42 },
    { wch: 14 },
    { wch: 20 },
    { wch: 22 },
    { wch: 12 },
    { wch: 18 }
  ];

  if (activeTab === 'recap') {
    XLSX.utils.book_append_sheet(wb, wsRecap, 'Rekap Beban Dosen');
    XLSX.writeFile(wb, `Rekap_Beban_Dosen_${safeProdi}_${safeTahun}.xlsx`);
    return;
  }

  const headers = [
    'No',
    'Semester',
    'Kode Mata Kuliah',
    'Nama Mata Kuliah',
    'Total SKS',
    'SKS Teori',
    'SKS Praktikum',
    'Sesi Teori',
    'Sesi Praktik PBL/Lab',
    'Total Jam',
    'Dosen Koordinator',
    'Kelas A - Teori',
    'Kelas A - Praktikum',
    'Kelas B - Teori',
    'Kelas B - Praktikum',
    'Kelas C - Teori',
    'Kelas C - Praktikum',
    'Kelas D - Teori',
    'Kelas D - Praktikum',
    'Kelas E - Teori',
    'Kelas E - Praktikum',
    'Kelas Batamindo - Teori',
    'Kelas Batamindo - Praktikum',
    'Tinjauan Kajur',
    'Catatan / Alasan Kajur'
  ];

  const formatKajurReviewExcel = (course) => {
    const d = course?.kajurDecision;
    if (!d) return { label: 'Menunggu Kajur', note: '-' };
    if (d.status === 'ditolak_kajur') {
      return { label: 'Ditolak Kajur', note: d.alasanPenolakan || '-' };
    }
    if (d.status === 'disetujui_catatan') {
      return { label: 'Disetujui dengan Catatan', note: d.catatan || '-' };
    }
    if (d.status === 'rekomendasi_pengembangan') {
      const prefix = d.jenisRekomendasi ? `${d.jenisRekomendasi}: ` : '';
      return {
        label: 'Masuk Rekomendasi Pengembangan',
        note: `${prefix}${d.keteranganRekomendasi || '-'}`
      };
    }
    return { label: 'Menunggu Kajur', note: '-' };
  };

  const rows = courses.map((c, idx) => {
    const { hasTeori, hasPraktik } = getCourseSlotConfig(c);
    const totalJam = getCourseTotalJam(c);
    const classCells = [];

    CLASS_KEYS.forEach((cls) => {
      const slot = c.classes?.[cls] || {};
      classCells.push(hasTeori ? slot.teori || '-' : 'Tidak ada');
      classCells.push(hasPraktik ? slot.praktik || '-' : 'Tidak ada');
    });

    const kajurReview = formatKajurReviewExcel(c);

    return [
      idx + 1,
      c.semester,
      c.code,
      c.name,
      c.sks,
      c.sksTeori,
      c.sksPraktikum,
      getCourseTotalTeoriJam(c),
      c.praktikJam,
      totalJam,
      c.koord || 'Belum ditetapkan',
      ...classCells,
      kajurReview.label,
      kajurReview.note
    ];
  });

  const wsMain = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  wsMain['!cols'] = [
    { wch: 6 },
    { wch: 10 },
    { wch: 16 },
    { wch: 34 },
    { wch: 10 },
    { wch: 10 },
    { wch: 13 },
    { wch: 10 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    ...Array(12).fill({ wch: 18 }),
    { wch: 28 },
    { wch: 42 }
  ];

  XLSX.utils.book_append_sheet(wb, wsMain, 'Distribusi Beban');
  XLSX.utils.book_append_sheet(wb, wsRecap, 'Rekap Beban Dosen');

  XLSX.writeFile(wb, `Distribusi_Beban_Pengajar_${safeProdi}_${safeTahun}.xlsx`);
};

export const downloadDistribusiImportTemplate = (courses = []) => {
  const headers = [
    'Semester',
    'Kode Mata Kuliah',
    'Nama Mata Kuliah',
    'Dosen Koordinator',
    'Kelas A - Teori',
    'Kelas A - Praktikum',
    'Kelas B - Teori',
    'Kelas B - Praktikum',
    'Kelas C - Teori',
    'Kelas C - Praktikum',
    'Kelas D - Teori',
    'Kelas D - Praktikum',
    'Kelas E - Teori',
    'Kelas E - Praktikum',
    'Kelas Batamindo - Teori',
    'Kelas Batamindo - Praktikum'
  ];

  const sampleCourses =
    courses.length > 0
      ? courses.slice(0, 3)
      : INITIAL_DISTRIBUSI_COURSES.slice(0, 3);

  const sampleRows = sampleCourses.map((c) => {
    const { hasTeori, hasPraktik } = getCourseSlotConfig(c);
    const cells = [];
    CLASS_KEYS.forEach((cls) => {
      const slot = c.classes?.[cls] || {};
      cells.push(hasTeori ? slot.teori || '' : 'Tidak ada');
      cells.push(hasPraktik ? slot.praktik || '' : 'Tidak ada');
    });
    return [
      c.semester,
      c.code,
      c.name,
      c.koord || '',
      ...cells
    ];
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
  ws['!cols'] = [
    { wch: 10 },
    { wch: 18 },
    { wch: 34 },
    { wch: 18 },
    ...Array(12).fill({ wch: 20 })
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Templat Distribusi');
  XLSX.writeFile(wb, 'Templat_Import_Distribusi_Beban_Pengajar.xlsx');
};

const EMPTY_CELL_MARKERS = new Set([
  '',
  '-',
  'tidak ada',
  'belum ditetapkan',
  'kosong',
  'null'
]);

const resolveLecturerCodeInput = (
  rawValue,
  lecturerDirectory = LECTURER_DIRECTORY
) => {
  if (rawValue === undefined || rawValue === null) {
    return { empty: true, code: null };
  }
  const trimmed = String(rawValue).trim();
  if (EMPTY_CELL_MARKERS.has(trimmed.toLowerCase())) {
    return { empty: true, code: null };
  }
  if (/[\s]*[,;/|&][\s]*/.test(trimmed)) {
    return {
      empty: false,
      error: `Hanya diperbolehkan 1 dosen per slot (ditemukan "${trimmed}").`
    };
  }

  const upper = trimmed.toUpperCase();
  const byCode = lecturerDirectory.find((l) => l.code === upper);
  if (byCode) return { empty: false, code: byCode.code };

  const byName = lecturerDirectory.find(
    (l) => l.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (byName) return { empty: false, code: byName.code };

  return {
    empty: false,
    error: `Kode atau nama dosen "${trimmed}" tidak terdaftar di direktori.`
  };
};

const parseSlotColumnHeader = (headerText = '') => {
  const clean = String(headerText)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const match = clean.match(
    /^kelas\s+([a-e]|batamindo)\s*[-–:]\s*(teori|praktikum|praktik)$/i
  );
  if (!match) return null;
  const rawClass = match[1].toLowerCase();
  const classKey =
    rawClass === 'batamindo' ? 'Batamindo' : rawClass.toUpperCase();
  const slotType = match[2].toLowerCase() === 'teori' ? 'teori' : 'praktik';
  return { classKey, slotType };
};

export const parseDistribusiExcelFile = (
  file,
  existingCourses = [],
  lecturerDirectory = LECTURER_DIRECTORY
) =>
  new Promise((resolve) => {
    if (!file) {
      resolve({
        success: false,
        errors: [{ row: 1, reason: 'File Excel belum dipilih.' }]
      });
      return;
    }

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.xlsx') && !lowerName.endsWith('.xls')) {
      resolve({
        success: false,
        errors: [
          {
            row: 1,
            reason: 'Format file tidak didukung. Gunakan file .xlsx atau .xls.'
          }
        ]
      });
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          resolve({
            success: false,
            errors: [{ row: 1, reason: 'File Excel tidak memiliki sheet.' }]
          });
          return;
        }

        const ws = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (!rows || rows.length < 2) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'File Excel kosong atau tidak memiliki baris data.'
              }
            ]
          });
          return;
        }

        const headers = rows[0].map((h) =>
          h !== undefined && h !== null ? String(h).trim() : ''
        );
        const lowerHeaders = headers.map((h) => h.toLowerCase());

        const codeIdx = lowerHeaders.findIndex(
          (h) => h === 'kode mata kuliah' || h === 'kode mk' || h === 'kode'
        );
        const semesterIdx = lowerHeaders.findIndex((h) => h === 'semester');
        const koordIdx = lowerHeaders.findIndex(
          (h) => h === 'dosen koordinator' || h === 'koordinator' || h === 'koord'
        );

        const slotColumns = [];
        headers.forEach((h, idx) => {
          const parsed = parseSlotColumnHeader(h);
          if (parsed) {
            slotColumns.push({ idx, ...parsed });
          }
        });

        if (codeIdx === -1) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason:
                  'Kolom wajib "Kode Mata Kuliah" tidak ditemukan. Unduh templat untuk format resmi.'
              }
            ]
          });
          return;
        }

        if (slotColumns.length === 0 && koordIdx === -1) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason:
                  'Minimal satu kolom penugasan (misal "Dosen Koordinator" atau "Kelas A - Teori") harus ada.'
              }
            ]
          });
          return;
        }

        const courseByCode = new Map(
          existingCourses.map((c) => [String(c.code).trim().toUpperCase(), c])
        );

        const errors = [];
        const duplicateRows = [];
        const validItems = [];
        const seenCodes = new Set();

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (
            !row ||
            row.length === 0 ||
            row.every(
              (cell) =>
                cell === undefined ||
                cell === null ||
                String(cell).trim() === ''
            )
          ) {
            continue;
          }

          const rowNum = i + 1;
          const rawCode =
            row[codeIdx] !== undefined && row[codeIdx] !== null
              ? String(row[codeIdx]).trim().toUpperCase()
              : '';

          if (!rawCode) {
            errors.push({
              row: rowNum,
              reason: 'Kode Mata Kuliah wajib diisi.'
            });
            continue;
          }

          if (seenCodes.has(rawCode)) {
            duplicateRows.push({
              row: rowNum,
              code: rawCode,
              reason: 'Kode mata kuliah duplikat di dalam file Excel.'
            });
            continue;
          }
          seenCodes.add(rawCode);

          const matchedCourse = courseByCode.get(rawCode);
          if (!matchedCourse) {
            errors.push({
              row: rowNum,
              reason: `Kode Mata Kuliah "${rawCode}" tidak ditemukan di data distribusi.`
            });
            continue;
          }

          if (
            semesterIdx !== -1 &&
            row[semesterIdx] !== undefined &&
            row[semesterIdx] !== null &&
            String(row[semesterIdx]).trim() !== ''
          ) {
            const fileSem = Number(String(row[semesterIdx]).trim());
            if (fileSem !== Number(matchedCourse.semester)) {
              errors.push({
                row: rowNum,
                reason: `Semester "${row[semesterIdx]}" tidak sesuai dengan ${matchedCourse.code} (Semester ${matchedCourse.semester}).`
              });
              continue;
            }
          }

          let rowFailed = false;
          const itemChanges = {
            courseId: matchedCourse.id,
            code: matchedCourse.code,
            name: matchedCourse.name,
            semester: matchedCourse.semester,
            prodi: matchedCourse.prodi,
            koordinatorNew: null,
            koordinatorConflict: null,
            newSlots: [],
            conflictSlots: [],
            unchangedCount: 0
          };

          // Validate Koordinator
          if (koordIdx !== -1) {
            const kRes = resolveLecturerCodeInput(row[koordIdx], lecturerDirectory);
            if (kRes.error) {
              errors.push({
                row: rowNum,
                reason: `Dosen Koordinator: ${kRes.error}`
              });
              rowFailed = true;
            } else if (!kRes.empty) {
              if (!matchedCourse.koord) {
                itemChanges.koordinatorNew = kRes.code;
              } else if (matchedCourse.koord !== kRes.code) {
                itemChanges.koordinatorConflict = {
                  existing: matchedCourse.koord,
                  incoming: kRes.code
                };
              } else {
                itemChanges.unchangedCount += 1;
              }
            }
          }

          // Validate each class slot column
          for (const col of slotColumns) {
            const sRes = resolveLecturerCodeInput(row[col.idx], lecturerDirectory);
            if (sRes.error) {
              errors.push({
                row: rowNum,
                reason: `${getClassDisplayLabel(col.classKey)} (${
                  col.slotType === 'teori' ? 'Teori' : 'Praktikum'
                }): ${sRes.error}`
              });
              rowFailed = true;
              break;
            }

            if (sRes.empty) continue;

            const slotValidation = validateSlotAssignment({
              course: matchedCourse,
              classKey: col.classKey,
              slotType: col.slotType,
              lecturerCode: sRes.code
            });

            if (!slotValidation.valid) {
              errors.push({
                row: rowNum,
                reason: slotValidation.error
              });
              rowFailed = true;
              break;
            }

            const existingLecturer =
              matchedCourse.classes?.[col.classKey]?.[col.slotType] || null;
            if (!existingLecturer) {
              itemChanges.newSlots.push({
                classKey: col.classKey,
                slotType: col.slotType,
                lecturerCode: slotValidation.lecturerCode
              });
            } else if (existingLecturer !== slotValidation.lecturerCode) {
              itemChanges.conflictSlots.push({
                classKey: col.classKey,
                slotType: col.slotType,
                existing: existingLecturer,
                incoming: slotValidation.lecturerCode
              });
            } else {
              itemChanges.unchangedCount += 1;
            }
          }

          if (!rowFailed) {
            validItems.push(itemChanges);
          }
        }

        if (errors.length > 0) {
          resolve({ success: false, errors });
          return;
        }

        if (validItems.length === 0 && duplicateRows.length === 0) {
          resolve({
            success: false,
            errors: [
              { row: 2, reason: 'Tidak ada baris data yang dapat diproses.' }
            ]
          });
          return;
        }

        const totalNewAssignments = validItems.reduce(
          (sum, it) =>
            sum + it.newSlots.length + (it.koordinatorNew ? 1 : 0),
          0
        );
        const totalConflicts = validItems.reduce(
          (sum, it) =>
            sum + it.conflictSlots.length + (it.koordinatorConflict ? 1 : 0),
          0
        );
        const totalUnchanged = validItems.reduce(
          (sum, it) => sum + it.unchangedCount,
          0
        );

        resolve({
          success: true,
          validItems,
          duplicateRows,
          summary: {
            courseCount: validItems.length,
            totalNewAssignments,
            totalConflicts,
            totalUnchanged
          }
        });
      } catch {
        resolve({
          success: false,
          errors: [
            {
              row: 1,
              reason:
                'Gagal membaca file Excel. Pastikan format .xlsx/.xls valid.'
            }
          ]
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: [
          { row: 1, reason: 'Terjadi kesalahan saat membaca file Excel.' }
        ]
      });
    };

    reader.readAsArrayBuffer(file);
  });

export const applyDistribusiImport = (
  courses = [],
  validItems = [],
  { allowOverwrite = false } = {}
) => {
  const itemById = new Map(validItems.map((it) => [it.courseId, it]));
  let appliedSlots = 0;
  let skippedConflicts = 0;

  const updatedCourses = courses.map((course) => {
    const item = itemById.get(course.id);
    if (!item) return course;

    let nextKoord = course.koord;
    if (item.koordinatorNew) {
      nextKoord = item.koordinatorNew;
      appliedSlots += 1;
    } else if (item.koordinatorConflict) {
      if (allowOverwrite) {
        nextKoord = item.koordinatorConflict.incoming;
        appliedSlots += 1;
      } else {
        skippedConflicts += 1;
      }
    }

    const nextClasses = { ...course.classes };
    item.newSlots.forEach((slot) => {
      nextClasses[slot.classKey] = {
        ...(nextClasses[slot.classKey] || { teori: null, praktik: null }),
        [slot.slotType]: slot.lecturerCode
      };
      appliedSlots += 1;
    });

    item.conflictSlots.forEach((slot) => {
      if (allowOverwrite) {
        nextClasses[slot.classKey] = {
          ...(nextClasses[slot.classKey] || { teori: null, praktik: null }),
          [slot.slotType]: slot.incoming
        };
        appliedSlots += 1;
      } else {
        skippedConflicts += 1;
      }
    });

    return {
      ...course,
      koord: nextKoord,
      classes: sanitizeCourseClasses({ ...course, classes: nextClasses })
    };
  });

  return {
    updatedCourses,
    appliedSlots,
    skippedConflicts
  };
};
