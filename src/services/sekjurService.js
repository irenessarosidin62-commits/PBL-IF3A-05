import { apiRequest } from './apiClient';

const SEKJUR_OPTS = { roleLabel: 'Sekjur' };

// ============================================================================
// 1. TENAGA ADMINISTRASI (TU) JURUSAN
// ============================================================================

export const fetchSekjurTuUsers = async () => {
  const data = await apiRequest('/api/sekjur/tu-users', {}, SEKJUR_OPTS);
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    tuUsers: data.tuUsers || [],
    activeTu: data.activeTu || null,
  };
};

export const fetchSekjurTuCandidates = async () => {
  const data = await apiRequest('/api/sekjur/tu-candidates', {}, SEKJUR_OPTS);
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    candidates: data.candidates || [],
  };
};

export const createSekjurTuUser = async (payload) => {
  const data = await apiRequest(
    '/api/sekjur/tu-users',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Tenaga Administrasi berhasil ditambahkan.',
    jurusan: data.jurusan || 'Teknik Informatika',
    user: data.user || null,
    tuUsers: data.tuUsers || [],
  };
};

export const toggleSekjurTuStatus = async (userId, status) => {
  const data = await apiRequest(
    `/api/sekjur/tu-users/${userId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Status TU berhasil diperbarui.',
    jurusan: data.jurusan || 'Teknik Informatika',
    user: data.user || null,
    tuUsers: data.tuUsers || [],
  };
};

export const updateActiveSekjurTu = async (userId) => {
  const data = await apiRequest(
    '/api/sekjur/tu-users/active',
    {
      method: 'PUT',
      body: JSON.stringify({ userId }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'TU aktif jurusan berhasil diperbarui.',
    jurusan: data.jurusan || 'Teknik Informatika',
    tuUsers: data.tuUsers || [],
    activeTu: data.activeTu || null,
  };
};

// ============================================================================
// 2. PROGRAM STUDI & KPS (KELOLA SDM JURUSAN)
// ============================================================================

export const fetchSekjurProdiList = async () => {
  const data = await apiRequest('/api/sekjur/prodi', {}, SEKJUR_OPTS);
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    prodiList: data.prodiList || [],
    kpsCandidates: data.kpsCandidates || [],
  };
};

export const createSekjurProdi = async (payload) => {
  const data = await apiRequest(
    '/api/sekjur/prodi',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Program studi berhasil ditambahkan.',
    prodiList: data.prodiList || [],
  };
};

export const updateSekjurProdiKps = async (prodiId, kps) => {
  const data = await apiRequest(
    `/api/sekjur/prodi/${prodiId}/kps`,
    {
      method: 'PUT',
      body: JSON.stringify({ kps }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'KPS berhasil diperbarui.',
    prodiList: data.prodiList || [],
  };
};

export const importSekjurProdiList = async (prodiItems) => {
  const data = await apiRequest(
    '/api/sekjur/prodi/import',
    {
      method: 'POST',
      body: JSON.stringify({ prodiItems }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Data Program Studi berhasil diimpor.',
    prodiList: data.prodiList || [],
  };
};

// ============================================================================
// 3. PEMETAAN DOSEN WALI
// ============================================================================

export const fetchSekjurDosenWali = async ({ academicYear = '2026/2027' } = {}) => {
  const params = new URLSearchParams({ academicYear });
  const data = await apiRequest(
    `/api/sekjur/dosen-wali?${params.toString()}`,
    {},
    SEKJUR_OPTS
  );
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    academicYear: data.academicYear || academicYear,
    lecturers: data.lecturers || [],
  };
};

export const assignSekjurDosenWali = async ({
  academicYear = '2026/2027',
  prodi,
  angkatan,
  kelas,
  lecturerId,
}) => {
  const data = await apiRequest(
    '/api/sekjur/dosen-wali/assign',
    {
      method: 'PUT',
      body: JSON.stringify({ academicYear, prodi, angkatan, kelas, lecturerId }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Dosen wali berhasil ditetapkan.',
    lecturers: data.lecturers || [],
  };
};

export const removeSekjurDosenWali = async (mappingId, { academicYear = '2026/2027' } = {}) => {
  const params = new URLSearchParams({ academicYear });
  const data = await apiRequest(
    `/api/sekjur/dosen-wali/${mappingId}?${params.toString()}`,
    {
      method: 'DELETE',
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Penugasan kelas wali dilepas.',
    lecturers: data.lecturers || [],
  };
};

export const importSekjurDosenWali = async ({
  academicYear = '2026/2027',
  assignments = [],
}) => {
  const data = await apiRequest(
    '/api/sekjur/dosen-wali/import',
    {
      method: 'POST',
      body: JSON.stringify({ academicYear, assignments }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Pemetaan dosen wali berhasil diimpor.',
    lecturers: data.lecturers || [],
  };
};

// ============================================================================
// 4. DISTRIBUSI BEBAN PENGAJAR & RUANG PER MATA KULIAH
// ============================================================================

export const fetchSekjurDistribusiBeban = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
} = {}) => {
  const params = new URLSearchParams({ academicYear, semester });
  const data = await apiRequest(
    `/api/sekjur/distribusi-beban?${params.toString()}`,
    {},
    SEKJUR_OPTS
  );
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    academicYear: data.academicYear || academicYear,
    semester: data.semester || semester,
    currentStep: Number(data.currentStep) || 1,
    workflowStatus: data.workflowStatus || 'Draf',
    lecturers: data.lecturers || [],
    rooms: data.rooms || [],
    courses: data.courses || [],
  };
};

export const saveSekjurDistribusiKoordinator = async ({
  courseId,
  academicYear = '2026/2027',
  semester = 'Ganjil',
  koord,
}) => {
  return apiRequest(
    '/api/sekjur/distribusi-beban/koordinator',
    {
      method: 'PUT',
      body: JSON.stringify({ courseId, academicYear, semester, koord }),
    },
    SEKJUR_OPTS
  );
};

export const saveSekjurDistribusiSlot = async (payload) => {
  return apiRequest(
    '/api/sekjur/distribusi-beban/slot',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    SEKJUR_OPTS
  );
};

export const saveSekjurDistribusiDraft = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
}) => {
  return apiRequest(
    '/api/sekjur/distribusi-beban/draft',
    {
      method: 'PUT',
      body: JSON.stringify({ academicYear, semester }),
    },
    SEKJUR_OPTS
  );
};

export const submitSekjurDistribusiToKajur = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
}) => {
  return apiRequest(
    '/api/sekjur/distribusi-beban/submit',
    {
      method: 'POST',
      body: JSON.stringify({ academicYear, semester }),
    },
    SEKJUR_OPTS
  );
};

export const applySekjurDistribusiRecommendation = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  prodi = 'Semua Prodi',
}) => {
  return apiRequest(
    '/api/sekjur/distribusi-beban/apply-recommendation',
    {
      method: 'POST',
      body: JSON.stringify({ academicYear, semester, prodi }),
    },
    SEKJUR_OPTS
  );
};

export const importSekjurDistribusiExcel = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  validItems = [],
  allowOverwrite = false,
}) => {
  return apiRequest(
    '/api/sekjur/distribusi-beban/import',
    {
      method: 'POST',
      body: JSON.stringify({ academicYear, semester, validItems, allowOverwrite }),
    },
    SEKJUR_OPTS
  );
};
