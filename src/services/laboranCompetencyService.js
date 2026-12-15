import {
  INITIAL_COURSES_BY_PRODI,
  getLaboranProdis,
  getPeriodKey,
  getPeriodDeadlineInfo,
} from '../constants/laboranCompetencyConstants';

const STORAGE_KEY = 'siap_pbm_laboran_competencies_v2';

const buildFallbackCoursesForProdi = (prodiName) => {
  const prefix = prodiName
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'MK';

  return [
    {
      id: `${prefix}-1`,
      code: `${prefix}101`,
      name: `Praktikum Dasar ${prodiName}`,
      semester: 1,
      sks: 3,
      previousScore: null,
      description: `Mata kuliah praktikum dasar untuk mendukung kompetensi laboratorium program studi ${prodiName}.`,
    },
    {
      id: `${prefix}-3`,
      code: `${prefix}301`,
      name: `Praktikum Terapan ${prodiName}`,
      semester: 3,
      sks: 3,
      previousScore: null,
      description: `Mata kuliah praktikum terapan tingkat lanjut program studi ${prodiName}.`,
    },
    {
      id: `${prefix}-2`,
      code: `${prefix}202`,
      name: `Lab Keahlian ${prodiName}`,
      semester: 2,
      sks: 3,
      previousScore: null,
      description: `Mata kuliah laboratorium keahlian semester genap program studi ${prodiName}.`,
    },
    {
      id: `${prefix}-4`,
      code: `${prefix}402`,
      name: `Proyek Laboratorium ${prodiName}`,
      semester: 4,
      sks: 3,
      previousScore: null,
      description: `Mata kuliah proyek terapan semester genap program studi ${prodiName}.`,
    },
  ];
};

const buildInitialPeriodState = (academicYear, prodis) => {
  const isHistorical = academicYear === '2025/2026';
  const coursesByProdi = {};

  prodis.forEach((prodiName) => {
    const baseList =
      INITIAL_COURSES_BY_PRODI[prodiName] ||
      buildFallbackCoursesForProdi(prodiName);

    coursesByProdi[prodiName] = baseList.map((course) => ({
      ...course,
      previousScore: isHistorical ? null : course.previousScore ?? null,
      score: isHistorical
        ? course.previousScore ?? '6'
        : course.previousScore ?? null,
    }));
  });

  return {
    coursesByProdi,
    skippedProdis: {},
    submittedAt: isHistorical ? '2025-10-28T10:00:00.000Z' : null,
  };
};

const getStoredAllPeriods = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveAllPeriods = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save laboran competencies', err);
  }
};

export const isCourseInSemester = (course, semester) => {
  const semNum = Number(course.semester);
  return semester === 'Ganjil' ? semNum % 2 !== 0 : semNum % 2 === 0;
};

export const fetchLaboranCompetencyPeriod = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  jurusan = 'Teknik Informatika',
} = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const prodis = getLaboranProdis(jurusan);
      const periodKey = `${getPeriodKey(academicYear, semester)}|${jurusan}`;
      const allPeriods = getStoredAllPeriods();

      if (!allPeriods[periodKey]) {
        const initialized = buildInitialPeriodState(academicYear, prodis);
        allPeriods[periodKey] = initialized;
        saveAllPeriods(allPeriods);
      }

      const periodState = allPeriods[periodKey];
      resolve({
        prodis,
        coursesByProdi: periodState.coursesByProdi || {},
        skippedProdis: periodState.skippedProdis || {},
        submittedAt: periodState.submittedAt || null,
      });
    }, 120);
  });
};

export const saveDraftLaboranCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  jurusan = 'Teknik Informatika',
  coursesByProdi,
  skippedProdis,
}) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
      if (deadlineInfo.isExpired) {
        reject(
          new Error(
            'Batas pengisian telah lewat. Formulir sekarang bersifat hanya baca.'
          )
        );
        return;
      }

      const periodKey = `${getPeriodKey(academicYear, semester)}|${jurusan}`;
      const allPeriods = getStoredAllPeriods();
      const existing = allPeriods[periodKey] || {};

      allPeriods[periodKey] = {
        ...existing,
        coursesByProdi,
        skippedProdis,
      };
      saveAllPeriods(allPeriods);

      resolve({
        status: 'success',
        message: 'Draf matriks kompetensi berhasil disimpan.',
      });
    }, 150);
  });
};

export const submitLaboranCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  jurusan = 'Teknik Informatika',
  prodis,
  coursesByProdi,
  skippedProdis,
}) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
      if (deadlineInfo.isExpired) {
        reject(
          new Error(
            'Batas pengisian telah lewat. Formulir tidak dapat dikirim.'
          )
        );
        return;
      }

      const mandatoryProdis = prodis.filter((p) => !skippedProdis[p]);
      if (mandatoryProdis.length === 0) {
        reject(
          new Error(
            'Minimal satu program studi harus diisi sebelum mengirim formulir.'
          )
        );
        return;
      }

      const incompleteProdi = mandatoryProdis.find((prodiName) => {
        const list = (coursesByProdi[prodiName] || []).filter((c) =>
          isCourseInSemester(c, semester)
        );
        return list.some(
          (c) => c.score === null || c.score === undefined || c.score === ''
        );
      });

      if (incompleteProdi) {
        reject(
          new Error(
            `Masih ada mata kuliah yang belum diisi pada program studi ${incompleteProdi}.`
          )
        );
        return;
      }

      const submittedAt = new Date().toISOString();
      const periodKey = `${getPeriodKey(academicYear, semester)}|${jurusan}`;
      const allPeriods = getStoredAllPeriods();

      allPeriods[periodKey] = {
        coursesByProdi,
        skippedProdis,
        submittedAt,
      };
      saveAllPeriods(allPeriods);

      resolve({
        status: 'success',
        submittedAt,
        message: 'Matriks kompetensi berhasil dikirim!',
      });
    }, 200);
  });
};
