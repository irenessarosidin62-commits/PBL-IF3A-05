import * as XLSX from 'xlsx';
import { apiRequest } from './apiClient';
import { TI_ALL_COURSES } from '../constants/tiCoursesCatalog';

const STORAGE_KEY = 'siap_pbm_curriculum_v2_ti';
const MIGRATED_KEY = 'siap_pbm_curriculum_migrated_v1';
const KPS_OPTS = { roleLabel: 'KPS' };

export const COURSE_DESCRIPTIONS = Object.fromEntries(
  TI_ALL_COURSES.map((c) => [c.code, c.description])
);

const INITIAL_KEY_SET = new Set(
  TI_ALL_COURSES.map(
    (c) =>
      `${String(c.prodi || '').toLowerCase()}::${Number(c.semester)}::${String(c.code || '').toUpperCase()}::${String(c.name || '').trim().toLowerCase()}`
  )
);

/**
 * Mengambil data tambahan/custom yang hanya tersimpan di localStorage browser (bukan bawaan 343 MK awal),
 * lalu memindahkannya ke MySQL via /api/kps/curriculum/migrate-local tanpa duplikat dan tanpa menghapus data lama.
 */
export const getLocalStorageOnlyCourses = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [];
    return parsed.filter((c) => {
      const key = `${String(c.prodi || '').toLowerCase()}::${Number(c.semester)}::${String(c.code || '').toUpperCase()}::${String(c.name || '').trim().toLowerCase()}`;
      return !INITIAL_KEY_SET.has(key);
    });
  } catch {
    return [];
  }
};

export const migrateLocalCurriculumIfNeeded = async () => {
  try {
    if (localStorage.getItem(MIGRATED_KEY) === 'done') {
      return { insertedCount: 0, skippedDuplicatesCount: 0 };
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MIGRATED_KEY, 'done');
      return { insertedCount: 0, skippedDuplicatesCount: 0 };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(MIGRATED_KEY, 'done');
      return { insertedCount: 0, skippedDuplicatesCount: 0 };
    }

    const res = await apiRequest(
      '/api/kps/curriculum/migrate-local',
      {
        method: 'POST',
        body: JSON.stringify({ courses: parsed }),
      },
      KPS_OPTS
    );

    localStorage.setItem(MIGRATED_KEY, 'done');
    return {
      insertedCount: res.insertedCount || 0,
      skippedDuplicatesCount: res.skippedDuplicatesCount || 0,
    };
  } catch {
    return { insertedCount: 0, skippedDuplicatesCount: 0 };
  }
};

export const fetchCurriculum = async ({
  search = '',
  semester = 'Ganjil',
  cardSemester = 'Semua Semester',
  prodi = null,
  academicYear = '2026/2027',
} = {}) => {
  const params = new URLSearchParams();
  if (search && search.trim()) params.set('search', search.trim());
  if (semester) params.set('semester', semester);
  if (cardSemester) params.set('cardSemester', cardSemester);
  if (prodi) params.set('prodi', prodi);
  if (academicYear) params.set('academicYear', academicYear);

  const data = await apiRequest(
    `/api/kps/curriculum?${params.toString()}`,
    {},
    KPS_OPTS
  );
  return data.courses || [];
};

export const fetchEquivalenceCandidates = async ({
  excludeProdi = '',
  academicYear = '2026/2027',
} = {}) => {
  const params = new URLSearchParams();
  if (excludeProdi) params.set('excludeProdi', excludeProdi);
  if (academicYear) params.set('academicYear', academicYear);

  const data = await apiRequest(
    `/api/kps/curriculum/equivalence-candidates?${params.toString()}`,
    {},
    KPS_OPTS
  );
  return data.candidates || [];
};

export const createCourse = async (courseData) => {
  const data = await apiRequest(
    '/api/kps/curriculum',
    {
      method: 'POST',
      body: JSON.stringify(courseData),
    },
    KPS_OPTS
  );
  return data.course;
};

export const updateCourse = async (id, courseData) => {
  const data = await apiRequest(
    `/api/kps/curriculum/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(courseData),
    },
    KPS_OPTS
  );
  return data.course;
};

export const deleteCourse = async (id) => {
  return apiRequest(
    `/api/kps/curriculum/${id}`,
    {
      method: 'DELETE',
    },
    KPS_OPTS
  );
};

export const downloadCurriculumTemplate = () => {
  const headers = ['Kode', 'Mata Kuliah', 'Semester', 'SKS', 'Sesi Teori', 'Sesi Praktik', 'Peserta'];
  const sampleRows = [
    ['IF101', 'Pengantar Proyek Perangkat Lunak', 1, 2, 0, 2, 90],
    ['IF102', 'Pengantar Teknologi Informasi', 1, 3, 2, 1, 90],
    ['IF103', 'Dasar Pemrograman Web', 1, 3, 2, 1, 90],
    ['IF104', 'Dasar Pemrograman', 1, 4, 2, 2, 90],
  ];

  const wsData = [headers, ...sampleRows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  ws['!cols'] = [
    { wch: 15 },
    { wch: 35 },
    { wch: 12 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Kurikulum');
  XLSX.writeFile(wb, 'templat_kurikulum_siap_pbm.xlsx');
};

export const importCurriculumFromExcel = async (file, defaultProdi = 'D3 Teknik Informatika') => {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (!json || json.length < 2) {
          return resolve({
            success: false,
            errors: [{ row: 1, reason: 'File Excel kosong atau tidak memiliki baris data.' }],
          });
        }

        const headers = json[0].map((h) => (h ? String(h).trim().toLowerCase() : ''));
        const codeIdx = headers.findIndex((h) => h.includes('kode'));
        const nameIdx = headers.findIndex((h) => h.includes('mata kuliah') || h.includes('nama'));
        const semIdx = headers.findIndex((h) => h.includes('semester'));
        const sksIdx = headers.findIndex((h) => h.includes('sks'));
        const teoriIdx = headers.findIndex((h) => h.includes('teori'));
        const praktikIdx = headers.findIndex((h) => h.includes('praktik'));
        const pesertaIdx = headers.findIndex((h) => h.includes('peserta'));

        if (codeIdx === -1 || nameIdx === -1 || semIdx === -1 || sksIdx === -1) {
          return resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'Format kolom salah. Kolom harus berisi minimal: Kode, Mata Kuliah, Semester, SKS.',
              },
            ],
          });
        }

        const rowsPayload = [];
        for (let i = 1; i < json.length; i += 1) {
          const row = json[i];
          if (!row || row.length === 0 || row.every((cell) => cell === undefined || cell === '')) {
            continue;
          }
          rowsPayload.push({
            rowNumber: i + 1,
            code: row[codeIdx] !== undefined ? String(row[codeIdx]).trim().toUpperCase() : '',
            name: row[nameIdx] !== undefined ? String(row[nameIdx]).trim() : '',
            semester: row[semIdx] !== undefined ? Number(row[semIdx]) : NaN,
            sks: row[sksIdx] !== undefined ? Number(row[sksIdx]) : NaN,
            sesiTeori: teoriIdx !== -1 && row[teoriIdx] !== undefined ? Number(row[teoriIdx]) || 14 : 14,
            sesiPraktik: praktikIdx !== -1 && row[praktikIdx] !== undefined ? Number(row[praktikIdx]) || 14 : 14,
            peserta: pesertaIdx !== -1 && row[pesertaIdx] !== undefined ? Number(row[pesertaIdx]) || 90 : 90,
            prodi: defaultProdi,
            academicYear: '2026/2027',
          });
        }

        try {
          const res = await apiRequest(
            '/api/kps/curriculum/import',
            {
              method: 'POST',
              body: JSON.stringify({ courses: rowsPayload }),
            },
            KPS_OPTS
          );
          return resolve({ success: true, count: res.count || rowsPayload.length });
        } catch (apiErr) {
          return resolve({
            success: false,
            errors: apiErr?.data?.errors || [
              { row: 1, reason: apiErr.message || 'Gagal mengimpor data ke server.' },
            ],
          });
        }
      } catch {
        return resolve({
          success: false,
          errors: [{ row: 1, reason: 'Gagal membaca berkas Excel. Pastikan format berkas valid (.xlsx).' }],
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: [{ row: 1, reason: 'Terjadi kesalahan saat membaca berkas.' }],
      });
    };

    reader.readAsArrayBuffer(file);
  });
};
