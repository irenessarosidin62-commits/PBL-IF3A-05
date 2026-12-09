import * as XLSX from 'xlsx';

export const CLASS_KEYS = ['A', 'B', 'C', 'D', 'E', 'Batamindo'];
export const REGULAR_CLASS_KEYS = ['A', 'B', 'C', 'D'];
export const STORAGE_KEY_DISTRIBUSI = 'siap_pbm_distribusi_beban_v3';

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

export const INITIAL_DISTRIBUSI_COURSES = [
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

export const calculateLecturerLoadRecap = (courses = []) => {
  const map = new Map();

  const ensureEntry = (code) => {
    if (!map.has(code)) {
      map.set(code, {
        code,
        name: LECTURER_NAME_MAP[code] || code,
        courseIds: new Set(),
        teoriSlots: 0,
        praktikSlots: 0,
        sksTeori: 0,
        sksPraktikum: 0,
        totalSks: 0
      });
    }
    return map.get(code);
  };

  courses.forEach((course) => {
    const { hasTeori, hasPraktik } = getCourseSlotConfig(course);
    const teoriWeight = Number(course.sksTeori || 0);
    const praktikWeight = Number(course.sksPraktikum || 0);

    CLASS_KEYS.forEach((cls) => {
      const clsData = course.classes?.[cls];
      if (!clsData) return;

      if (hasTeori && clsData.teori) {
        const entry = ensureEntry(clsData.teori);
        entry.courseIds.add(course.id);
        entry.teoriSlots += 1;
        entry.sksTeori += teoriWeight;
        entry.totalSks += teoriWeight;
      }

      if (hasPraktik && clsData.praktik) {
        const entry = ensureEntry(clsData.praktik);
        entry.courseIds.add(course.id);
        entry.praktikSlots += 1;
        entry.sksPraktikum += praktikWeight;
        entry.totalSks += praktikWeight;
      }
    });
  });

  return Array.from(map.values())
    .map((item) => ({
      code: item.code,
      name: item.name,
      courseCount: item.courseIds.size,
      teoriSlots: item.teoriSlots,
      praktikSlots: item.praktikSlots,
      sksTeori: item.sksTeori,
      sksPraktikum: item.sksPraktikum,
      totalSks: item.totalSks
    }))
    .sort((a, b) => b.totalSks - a.totalSks || a.code.localeCompare(b.code));
};

export const exportDistribusiBebanToExcel = (
  courses = [],
  lecturerRecap = [],
  { selectedProdi, selectedTahun }
) => {
  const headers = [
    'Semester',
    'Kode Mata Kuliah',
    'Nama Mata Kuliah',
    'Total SKS',
    'SKS Teori',
    'SKS Praktikum',
    'Sesi Teori',
    'Sesi Teori Online',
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
    'Kelas Batamindo - Praktikum'
  ];

  const rows = courses.map((c) => {
    const { hasTeori, hasPraktik } = getCourseSlotConfig(c);
    const totalJam = getCourseTotalJam(c);
    const classCells = [];

    CLASS_KEYS.forEach((cls) => {
      const slot = c.classes?.[cls] || {};
      classCells.push(hasTeori ? slot.teori || '-' : 'Tidak ada');
      classCells.push(hasPraktik ? slot.praktik || '-' : 'Tidak ada');
    });

    return [
      c.semester,
      c.code,
      c.name,
      c.sks,
      c.sksTeori,
      c.sksPraktikum,
      c.teoriKelas,
      c.teoriOnline,
      c.praktikJam,
      totalJam,
      c.koord || 'Belum ditetapkan',
      ...classCells
    ];
  });

  const wsMain = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  wsMain['!cols'] = [
    { wch: 10 },
    { wch: 16 },
    { wch: 34 },
    { wch: 10 },
    { wch: 10 },
    { wch: 13 },
    { wch: 10 },
    { wch: 15 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    ...Array(12).fill({ wch: 18 })
  ];

  const recapHeaders = [
    'Kode',
    'Nama Dosen',
    'Jumlah MK',
    'Slot Teori',
    'Slot Praktikum',
    'SKS Teori',
    'SKS Praktikum',
    'Total SKS'
  ];
  const recapRows = lecturerRecap.map((l) => [
    l.code,
    l.name,
    l.courseCount,
    l.teoriSlots,
    l.praktikSlots,
    l.sksTeori,
    l.sksPraktikum,
    l.totalSks
  ]);
  const wsRecap = XLSX.utils.aoa_to_sheet([recapHeaders, ...recapRows]);
  wsRecap['!cols'] = [
    { wch: 10 },
    { wch: 36 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 12 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsMain, 'Distribusi Beban');
  XLSX.utils.book_append_sheet(wb, wsRecap, 'Rekap Beban Dosen');

  const safeProdi = String(selectedProdi || 'Semua_Prodi').replace(/\s+/g, '_');
  const safeTahun = String(selectedTahun || '2026-2027').replace('/', '-');
  XLSX.writeFile(wb, `Distribusi_Beban_Pengajar_${safeProdi}_${safeTahun}.xlsx`);
};
