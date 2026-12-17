import * as XLSX from 'xlsx';

export const KAJUR_GAP_DECISION_STORAGE_KEY = 'siap_pbm_kajur_gap_keputusan_v2';
export const KAJUR_DEVELOPMENT_REC_STORAGE_KEY = 'siap_pbm_kajur_rekomendasi_pengembangan_v1';
export const SEKJUR_FEEDBACK_STORAGE_KEY = 'siap_pbm_sekjur_feedback_kajur_v1';
export const KAJUR_DECISION_UPDATED_EVENT = 'siap-pbm:kajur-decision-updated';

const SEKJUR_DISTRIBUSI_STORAGE_KEY = 'siap_pbm_distribusi_beban_v3';

export const KAJUR_DECISION_STATUS = {
  MENUNGGU_SEKJUR: 'menunggu_sekjur',
  MENUNGGU_KEPUTUSAN: 'menunggu_keputusan',
  DITOLAK_KAJUR: 'ditolak_kajur',
  DISETUJUI_CATATAN: 'disetujui_catatan',
  REKOMENDASI_PENGEMBANGAN: 'rekomendasi_pengembangan'
};

export const RECOMMENDATION_TYPE_OPTIONS = [
  'Pelatihan dosen',
  'Perekrutan dosen',
  'Pengembangan kompetensi lainnya'
];

export const KAJUR_LECTURER_NAMES = {
  YR: 'Yeni Rokhayati, S.S.T., M.Sc.',
  DW: 'Dwi Amalia Purnamasari, S.T., M.Kom.',
  HW: 'Hendra Wijaya, S.T., M.Eng.',
  ND: 'Nadya Satya Handayani, M.Kom.',
  NN: 'Nanda Nugroho, M.Kom.',
  HT: 'Dr. Ahmad Hamim Thohari, S.T., M.T.',
  SS: 'Swono Sibagariang, S.Kom., M.Kom.',
  SYAM: 'Syamsudin, M.Kom.',
  NC: 'Nadia Christina, M.Kom.',
  MF: 'M. Fajar Ramadhan, M.Kom.',
  FD: 'Fadli Darma, M.T.',
  NR: 'Nuria Rahma, M.Kom.',
  AD: 'Aditya Darmawan, M.T.',
  SR: 'Sri Rahayu, S.Pd., M.Ed.',
  NZ: 'Nur Zahrati Janah, M.Kom.',
  AR: 'Arif Basofi, S.Kom., M.T.',
  AF: 'Afifah Putri, M.Kom.',
  MA: 'Muhammad Arief, M.T.',
  RK: 'Rizky Kurniawan, M.Kom.',
  GL: 'Galih Pratama, M.Kom.',
  CI: 'Candra Irawan, M.Kom.'
};

export const INITIAL_GAP_COURSES = [
  {
    id: 1,
    no: 1,
    code: 'IF318',
    mataKuliah: 'Statistika',
    semester: 3,
    sks: 2,
    dosenKompeten: 2,
    kandidatRekomendasi: 2,
    ditugaskanSekjur: ['YR'],
    kebutuhanRuang: 'Laboratorium',
    ruangTersedia: 6,
    status: 'Cukup',
    defaultKeputusan: KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN
  },
  {
    id: 2,
    no: 2,
    code: 'IF315',
    mataKuliah: 'Rekayasa Perangkat Lunak Lanjut',
    semester: 3,
    sks: 3,
    dosenKompeten: 2,
    kandidatRekomendasi: 2,
    ditugaskanSekjur: ['DW', 'HW'],
    kebutuhanRuang: 'Laboratorium',
    ruangTersedia: 6,
    status: 'Cukup',
    defaultKeputusan: KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN
  },
  {
    id: 3,
    no: 3,
    code: 'PK31F',
    mataKuliah: 'Pendidikan Kewarganegaraan',
    semester: 3,
    sks: 2,
    dosenKompeten: 1,
    kandidatRekomendasi: 1,
    ditugaskanSekjur: [],
    kebutuhanRuang: 'Ruang Kelas',
    ruangTersedia: 7,
    status: 'Cukup',
    defaultKeputusan: KAJUR_DECISION_STATUS.MENUNGGU_SEKJUR
  },
  {
    id: 4,
    no: 4,
    code: 'IF317',
    mataKuliah: 'Interaksi Manusia Komputer',
    semester: 3,
    sks: 4,
    dosenKompeten: 1,
    kandidatRekomendasi: 1,
    ditugaskanSekjur: ['ND', 'NN'],
    kebutuhanRuang: 'Laboratorium',
    ruangTersedia: 6,
    status: 'Cukup',
    defaultKeputusan: KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN
  },
  {
    id: 5,
    no: 5,
    code: 'IF314',
    mataKuliah: 'Proyek Inovasi Agile',
    semester: 3,
    sks: 6,
    dosenKompeten: 0,
    kandidatRekomendasi: 0,
    ditugaskanSekjur: ['HT', 'SS', 'SYAM', 'NC'],
    kebutuhanRuang: 'Laboratorium',
    ruangTersedia: 6,
    status: 'Kurang',
    defaultKeputusan: KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN
  },
  {
    id: 6,
    no: 6,
    code: 'IF316',
    mataKuliah: 'Mata Kuliah Pilihan WEB',
    semester: 3,
    sks: 2,
    dosenKompeten: 0,
    kandidatRekomendasi: 0,
    ditugaskanSekjur: ['SS', 'MF', 'NC', 'FD'],
    kebutuhanRuang: 'Ruang Kelas',
    ruangTersedia: 8,
    status: 'Kurang',
    defaultKeputusan: KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN
  }
];

const VALID_REVIEW_STATUSES = new Set([
  KAJUR_DECISION_STATUS.DITOLAK_KAJUR,
  KAJUR_DECISION_STATUS.DISETUJUI_CATATAN,
  KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
]);

const normalizeAssignedList = (list = []) =>
  [...new Set((Array.isArray(list) ? list : []).map((c) => String(c).trim()).filter(Boolean))].sort();

const areAssignmentsSame = (a = [], b = []) => {
  const normA = normalizeAssignedList(a);
  const normB = normalizeAssignedList(b);
  if (normA.length !== normB.length) return false;
  return normA.every((val, idx) => val === normB[idx]);
};

export const readSekjurAssignedLecturersMap = () => {
  try {
    const raw = localStorage.getItem(SEKJUR_DISTRIBUSI_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.assignments)) return null;

    const map = new Map();
    parsed.assignments.forEach((item) => {
      if (!item?.code || !item?.classes) return;
      const codes = [];
      const seen = new Set();
      Object.values(item.classes).forEach((slot) => {
        [slot?.teori, slot?.praktik].forEach((code) => {
          if (code && !seen.has(code)) {
            seen.add(code);
            codes.push(code);
          }
        });
      });
      map.set(String(item.code).trim().toUpperCase(), codes);
    });

    return map;
  } catch {
    return null;
  }
};

export const loadStoredKajurDecisions = () => {
  try {
    const raw = localStorage.getItem(KAJUR_GAP_DECISION_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};

    const sanitized = {};
    Object.entries(parsed).forEach(([code, entry]) => {
      if (
        entry &&
        typeof entry === 'object' &&
        VALID_REVIEW_STATUSES.has(entry.status)
      ) {
        sanitized[code] = entry;
      }
    });
    return sanitized;
  } catch {
    return {};
  }
};

export const formatKeputusanLabel = (keputusan) => {
  switch (keputusan) {
    case KAJUR_DECISION_STATUS.DITOLAK_KAJUR:
      return 'Ditolak Kajur';
    case KAJUR_DECISION_STATUS.DISETUJUI_CATATAN:
      return 'Disetujui dengan Catatan';
    case KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN:
      return 'Masuk Rekomendasi Pengembangan';
    case KAJUR_DECISION_STATUS.MENUNGGU_SEKJUR:
      return 'Menunggu Sekjur';
    case KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN:
    default:
      return 'Menunggu Keputusan';
  }
};

export const getDecisionSummaryText = (decisionDetail) => {
  if (!decisionDetail || typeof decisionDetail !== 'object') return '';
  if (decisionDetail.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR) {
    return decisionDetail.alasanPenolakan || '';
  }
  if (decisionDetail.status === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN) {
    return decisionDetail.catatan || '';
  }
  if (decisionDetail.status === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN) {
    const type = decisionDetail.jenisRekomendasi
      ? `${decisionDetail.jenisRekomendasi}: `
      : '';
    return `${type}${decisionDetail.keteranganRekomendasi || ''}`.trim();
  }
  return '';
};

export const validateKajurDecisionPayload = (payload, course) => {
  if (!course || !Array.isArray(course.ditugaskanSekjur) || course.ditugaskanSekjur.length === 0) {
    return 'Usulan penugasan dari Sekjur belum tersedia untuk ditinjau.';
  }
  if (!payload || !VALID_REVIEW_STATUSES.has(payload.status)) {
    return 'Silakan pilih salah satu dari tiga keputusan Kajur terlebih dahulu.';
  }

  if (payload.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR) {
    if (!payload.alasanPenolakan || !payload.alasanPenolakan.trim()) {
      return 'Alasan penolakan wajib diisi agar usulan dapat diperbaiki Sekjur.';
    }
  } else if (payload.status === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN) {
    if (!payload.catatan || !payload.catatan.trim()) {
      return 'Catatan rapat jurusan wajib diisi sebelum menyetujui dengan catatan.';
    }
  } else if (payload.status === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN) {
    if (
      !payload.jenisRekomendasi ||
      !RECOMMENDATION_TYPE_OPTIONS.includes(payload.jenisRekomendasi)
    ) {
      return 'Jenis rekomendasi pengembangan wajib dipilih.';
    }
    if (!payload.keteranganRekomendasi || !payload.keteranganRekomendasi.trim()) {
      return 'Keterangan rekomendasi pengembangan wajib diisi.';
    }
  }

  return null;
};

export const buildSekjurFeedbackRecords = (decisionsMap = {}, coursesSnapshot = []) => {
  const feedbackByCourse = {};
  const coursesMap = new Map(coursesSnapshot.map((c) => [c.code, c]));

  Object.entries(decisionsMap).forEach(([code, entry]) => {
    if (!entry || !VALID_REVIEW_STATUSES.has(entry.status)) return;
    const course = coursesMap.get(code) || INITIAL_GAP_COURSES.find((c) => c.code === code);
    feedbackByCourse[code] = {
      courseCode: code,
      courseName: course?.mataKuliah || code,
      status: entry.status,
      statusLabel: formatKeputusanLabel(entry.status),
      needsRevision: entry.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR,
      alasanPenolakan: entry.alasanPenolakan || '',
      catatan: entry.catatan || '',
      jenisRekomendasi: entry.jenisRekomendasi || '',
      keteranganRekomendasi: entry.keteranganRekomendasi || '',
      assignedLecturers: entry.assignedLecturers || [],
      updatedAt: entry.updatedAt || null
    };
  });

  return feedbackByCourse;
};

export const buildDevelopmentRecommendations = (
  decisionsMap = {},
  sekjurMap = readSekjurAssignedLecturersMap()
) => {
  const merged = mergeGapCoursesWithAssignmentsAndDecisions(decisionsMap, sekjurMap);
  return merged
    .filter(
      (course) =>
        course.keputusan === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN &&
        course.decisionDetail
    )
    .map((course) => ({
      id: `dev-${course.code}`,
      courseId: course.id,
      code: course.code,
      mataKuliah: course.mataKuliah,
      semester: course.semester,
      sks: course.sks,
      dosenKompeten: course.dosenKompeten,
      statusAnalisis: course.status,
      ditugaskanSekjur: course.ditugaskanSekjur,
      jenisRekomendasi: course.decisionDetail.jenisRekomendasi || '',
      keteranganRekomendasi: course.decisionDetail.keteranganRekomendasi || '',
      updatedAt: course.decisionDetail.updatedAt || null,
      statusTindakLanjut: 'Tercatat untuk Tindak Lanjut'
    }));
};

export const saveStoredKajurDecisions = (
  decisionsMap = {},
  coursesSnapshot = INITIAL_GAP_COURSES
) => {
  localStorage.setItem(KAJUR_GAP_DECISION_STORAGE_KEY, JSON.stringify(decisionsMap));

  const devRecommendations = buildDevelopmentRecommendations(decisionsMap);
  localStorage.setItem(
    KAJUR_DEVELOPMENT_REC_STORAGE_KEY,
    JSON.stringify(devRecommendations)
  );

  const sekjurFeedback = buildSekjurFeedbackRecords(decisionsMap, coursesSnapshot);
  localStorage.setItem(
    SEKJUR_FEEDBACK_STORAGE_KEY,
    JSON.stringify(sekjurFeedback)
  );

  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(
      new CustomEvent(KAJUR_DECISION_UPDATED_EVENT, {
        detail: { decisionsMap, devRecommendations, sekjurFeedback }
      })
    );
  }
};

export const loadDevelopmentRecommendations = () => {
  try {
    const raw = localStorage.getItem(KAJUR_DEVELOPMENT_REC_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fall back to computed list below
  }
  return buildDevelopmentRecommendations(loadStoredKajurDecisions());
};

export const mergeGapCoursesWithAssignmentsAndDecisions = (
  decisionsMap = {},
  sekjurMap = readSekjurAssignedLecturersMap()
) =>
  INITIAL_GAP_COURSES.map((course) => {
    const sekjurCodes = sekjurMap?.get(course.code);
    const assigned =
      sekjurCodes !== undefined ? sekjurCodes : course.ditugaskanSekjur;

    const storedEntry = decisionsMap[course.code];
    let keputusan = KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN;
    let decisionDetail = null;
    let revisionHistory = null;

    if (assigned.length === 0) {
      keputusan = KAJUR_DECISION_STATUS.MENUNGGU_SEKJUR;
    } else if (storedEntry && VALID_REVIEW_STATUSES.has(storedEntry.status)) {
      const sekjurChangedAfterRejection =
        storedEntry.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR &&
        Array.isArray(storedEntry.assignedLecturers) &&
        storedEntry.assignedLecturers.length > 0 &&
        !areAssignmentsSame(storedEntry.assignedLecturers, assigned);

      if (sekjurChangedAfterRejection) {
        keputusan = KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN;
        revisionHistory = storedEntry;
      } else {
        keputusan = storedEntry.status;
        decisionDetail = storedEntry;
      }
    }

    return {
      ...course,
      ditugaskanSekjur: assigned,
      keputusan,
      decisionDetail,
      revisionHistory,
      diLuarKompetensi: course.dosenKompeten === 0 && assigned.length > 0,
      needsCompetencyWarning: course.status === 'Kurang' || course.dosenKompeten === 0
    };
  });

export const buildLecturerRecapFromGapCourses = (courses = []) => {
  const map = new Map();

  courses.forEach((course) => {
    const assigned = course.ditugaskanSekjur || [];
    assigned.forEach((code) => {
      if (!map.has(code)) {
        map.set(code, {
          code,
          name: KAJUR_LECTURER_NAMES[code] || code,
          courses: [],
          totalSks: 0,
          hasOutOfCompetency: false,
          approvedWithNotesCount: 0,
          developmentRecCount: 0,
          rejectedCount: 0,
          pendingCount: 0
        });
      }
      const entry = map.get(code);
      entry.courses.push({
        id: course.id,
        code: course.code,
        mataKuliah: course.mataKuliah,
        semester: course.semester,
        sks: course.sks,
        diLuarKompetensi: course.diLuarKompetensi,
        keputusan: course.keputusan
      });
      entry.totalSks += Number(course.sks || 0);
      if (course.diLuarKompetensi) {
        entry.hasOutOfCompetency = true;
      }
      if (course.keputusan === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN) {
        entry.approvedWithNotesCount += 1;
      } else if (
        course.keputusan === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
      ) {
        entry.developmentRecCount += 1;
      } else if (course.keputusan === KAJUR_DECISION_STATUS.DITOLAK_KAJUR) {
        entry.rejectedCount += 1;
      } else {
        entry.pendingCount += 1;
      }
    });
  });

  return Array.from(map.values()).sort(
    (a, b) => b.courses.length - a.courses.length || a.code.localeCompare(b.code)
  );
};

export const exportGapAnalysisToExcel = (courseRows = [], lecturerRows = []) => {
  const courseExport = courseRows.map((c, idx) => ({
    'No.': idx + 1,
    'Kode MK': c.code,
    'Mata Kuliah': c.mataKuliah,
    'Semester': c.semester,
    'SKS': c.sks,
    'Dosen Kompeten': `${c.dosenKompeten} Dosen`,
    'Rekomendasi Sistem':
      c.kandidatRekomendasi > 0 ? `${c.kandidatRekomendasi} kandidat` : 'Tidak ada kandidat',
    'Ditugaskan Sekjur':
      c.ditugaskanSekjur.length > 0 ? c.ditugaskanSekjur.join(', ') : 'Belum ditugaskan',
    'Keterangan Kompetensi': c.diLuarKompetensi ? 'Di luar kompetensi' : 'Sesuai kompetensi',
    'Ruang': `${c.kebutuhanRuang} • ${c.ruangTersedia}`,
    'Status Gap': c.status,
    'Keputusan Kajur': formatKeputusanLabel(c.keputusan),
    'Alasan / Catatan / Rekomendasi': getDecisionSummaryText(c.decisionDetail) || '-'
  }));

  const wsCourses = XLSX.utils.json_to_sheet(courseExport);
  wsCourses['!cols'] = [
    { wch: 6 },
    { wch: 11 },
    { wch: 34 },
    { wch: 10 },
    { wch: 8 },
    { wch: 16 },
    { wch: 22 },
    { wch: 24 },
    { wch: 20 },
    { wch: 20 },
    { wch: 12 },
    { wch: 28 },
    { wch: 42 }
  ];

  const lecturerExport = lecturerRows.map((l, idx) => ({
    'No.': idx + 1,
    'Kode Dosen': l.code,
    'Nama Dosen': l.name,
    'Jumlah MK': l.courses.length,
    'Daftar Mata Kuliah': l.courses.map((c) => `${c.code} (${c.mataKuliah})`).join('; '),
    'Kesesuaian Kompetensi': l.hasOutOfCompetency ? 'Ada di luar kompetensi' : 'Sesuai kompetensi',
    'Disetujui dgn Catatan': l.approvedWithNotesCount,
    'Rekomendasi Pengembangan': l.developmentRecCount,
    'Ditolak Kajur': l.rejectedCount,
    'Menunggu Keputusan': l.pendingCount
  }));

  const wsLecturers = XLSX.utils.json_to_sheet(lecturerExport);
  wsLecturers['!cols'] = [
    { wch: 6 },
    { wch: 12 },
    { wch: 36 },
    { wch: 12 },
    { wch: 48 },
    { wch: 24 },
    { wch: 22 },
    { wch: 24 },
    { wch: 15 },
    { wch: 18 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsCourses, 'Per Mata Kuliah');
  XLSX.utils.book_append_sheet(wb, wsLecturers, 'Per Dosen');

  XLSX.writeFile(wb, 'Analisis_Gap_Sumber_Daya.xlsx');
};
