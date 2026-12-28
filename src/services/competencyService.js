import * as XLSX from 'xlsx';
import { ADVISOR_ASPECTS } from '../constants/competencyConstants';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const getAuthToken = () => localStorage.getItem('token') || sessionStorage.getItem('token') || '';

const apiRequest = async (path, options = {}) => {
  const token = getAuthToken();
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan server_pbm sedang berjalan.');
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent('siap-pbm:unauthorized'));
    throw new Error('Sesi login tidak valid atau kedaluwarsa. Silakan keluar dan masuk kembali sebagai Tata Usaha.');
  }

  if (!response.ok || data.status !== 'success') {
    throw new Error(data.message || 'Terjadi kesalahan pada server.');
  }

  return data;
};

/**
 * Fetches courses managed by KPS from the backend for a given jurusan, prodi, period, and curriculum.
 */
export const fetchKpsCoursesForForm = async ({
  jurusan = 'Teknik Informatika',
  prodi = 'D3 Teknik Informatika',
  academicYear = '2026/2027',
  semester = 'Ganjil',
  curriculum = 'Kurikulum 2026',
} = {}) => {
  const params = new URLSearchParams({
    jurusan,
    prodi,
    academicYear,
    semester,
    curriculum,
  });
  const data = await apiRequest(`/api/competency/kps-courses?${params.toString()}`);
  return data.courses || [];
};

export const fetchForms = async ({ jurusan = 'Teknik Informatika', prodi = 'Semua Prodi' } = {}) => {
  const params = new URLSearchParams({ jurusan, prodi });
  const data = await apiRequest(`/api/competency/forms?${params.toString()}`);
  return data.forms || [];
};

export const createForm = async (formData) => {
  const data = await apiRequest('/api/competency/forms', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
  return data.form;
};

export const updateForm = async (id, formData) => {
  const data = await apiRequest(`/api/competency/forms/${id}`, {
    method: 'PUT',
    body: JSON.stringify(formData),
  });
  return data.form;
};

export const deleteForm = async (id) => {
  return apiRequest(`/api/competency/forms/${id}`, {
    method: 'DELETE',
  });
};

export const publishForm = async (id) => {
  const data = await apiRequest(`/api/competency/forms/${id}/publish`, {
    method: 'PATCH',
  });
  return data.form;
};

export const ADVISOR_COLUMNS = [
  { key: 'A', label: 'A. Perwalian' },
  { key: 'B', label: 'B. Biaya kuliah' },
  { key: 'C', label: 'C. Kurikulum' },
  { key: 'D', label: 'D. Peraturan' },
  { key: 'E', label: 'E. Komunikasi' },
  { key: 'F', label: 'F. Motivasi' },
];

export const fetchCompetencyRecap = async ({
  jurusan = 'Teknik Informatika',
  prodi = 'D3 Teknik Informatika',
  academicYear = '2026/2027',
  semester = 'Ganjil',
  curriculum = 'Kurikulum 2026',
} = {}) => {
  const params = new URLSearchParams({
    jurusan,
    prodi,
    academicYear,
    semester,
    curriculum,
  });
  const data = await apiRequest(`/api/competency/recap?${params.toString()}`);
  return {
    courses: data.courses || [],
    teacherRecap: data.teacherRecap || [],
    advisorRecap: data.advisorRecap || [],
  };
};

/**
 * Generates and downloads the Excel template for Dosen Wali competency aspects.
 */
export const downloadAdvisorTemplate = () => {
  const headers = [
    'kode aspek',
    'nama aspek',
    'level 1',
    'level 2',
    'level 3',
    'level 4',
    'level 5',
  ];

  const sampleRows = ADVISOR_ASPECTS.map((aspect) => [
    aspect.code,
    aspect.title,
    aspect.levels[0] || '',
    aspect.levels[1] || '',
    aspect.levels[2] || '',
    aspect.levels[3] || '',
    aspect.levels[4] || '',
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
  ws['!cols'] = [
    { wch: 12 },
    { wch: 40 },
    { wch: 36 },
    { wch: 36 },
    { wch: 42 },
    { wch: 42 },
    { wch: 42 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Kompetensi Dosen Wali');
  XLSX.writeFile(wb, 'templat_aspek_dosen_wali_siap_pbm.xlsx');
};

/**
 * Parses and validates an Excel file containing Dosen Wali competency aspects (all-or-nothing).
 */
export const importAdvisorAspectsFromExcel = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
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
        const titleIdx = headers.findIndex((h) => h.includes('nama aspek') || h.includes('aspek'));
        const l1Idx = headers.findIndex((h) => h.includes('level 1') || h === '1');
        const l2Idx = headers.findIndex((h) => h.includes('level 2') || h === '2');
        const l3Idx = headers.findIndex((h) => h.includes('level 3') || h === '3');
        const l4Idx = headers.findIndex((h) => h.includes('level 4') || h === '4');
        const l5Idx = headers.findIndex((h) => h.includes('level 5') || h === '5');

        if (
          codeIdx === -1 ||
          titleIdx === -1 ||
          l1Idx === -1 ||
          l2Idx === -1 ||
          l3Idx === -1 ||
          l4Idx === -1 ||
          l5Idx === -1
        ) {
          return resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'Format kolom salah. Kolom harus berisi: kode aspek, nama aspek, level 1, level 2, level 3, level 4, level 5.',
              },
            ],
          });
        }

        const seenCodes = new Set();
        const errors = [];
        const aspects = [];

        for (let i = 1; i < json.length; i++) {
          const row = json[i];
          const rowNumber = i + 1;

          if (!row || row.length === 0 || row.every((cell) => cell === undefined || cell === '')) {
            continue;
          }

          const code = row[codeIdx] !== undefined ? String(row[codeIdx]).trim().toUpperCase() : '';
          const title = row[titleIdx] !== undefined ? String(row[titleIdx]).trim() : '';
          const levels = [l1Idx, l2Idx, l3Idx, l4Idx, l5Idx].map((idx) =>
            row[idx] !== undefined ? String(row[idx]).trim() : ''
          );

          if (!code) {
            errors.push({ row: rowNumber, reason: 'Kode aspek wajib diisi.' });
            continue;
          }
          if (seenCodes.has(code)) {
            errors.push({ row: rowNumber, reason: `Kode aspek "${code}" duplikat.` });
            continue;
          }
          if (!title) {
            errors.push({ row: rowNumber, reason: 'Nama aspek wajib diisi.' });
            continue;
          }
          if (levels.some((lvl) => !lvl)) {
            errors.push({ row: rowNumber, reason: 'Seluruh deskripsi level 1–5 wajib diisi.' });
            continue;
          }

          seenCodes.add(code);
          aspects.push({ code, title, levels });
        }

        if (errors.length > 0) {
          return resolve({ success: false, errors });
        }

        if (aspects.length === 0) {
          return resolve({
            success: false,
            errors: [{ row: 1, reason: 'Tidak ada baris aspek yang valid.' }],
          });
        }

        return resolve({ success: true, count: aspects.length, aspects });
      } catch {
        return resolve({
          success: false,
          errors: [{ row: 1, reason: 'Gagal membaca berkas Excel. Pastikan format berkas valid.' }],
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

// Perhitungan rata-rata secara dinamis
export const calculateAverage = (scoresObj) => {
  if (!scoresObj) return '-';
  const values = Object.values(scoresObj).filter((v) => typeof v === 'number');
  if (values.length === 0) return '-';
  const sum = values.reduce((acc, curr) => acc + curr, 0);
  return (sum / values.length).toFixed(1);
};

// Ekspor Excel untuk Rekap Kompetensi
export const exportRecapToExcel = ({
  role = 'Dosen pengajar',
  prodi = 'D3 Teknik Informatika',
  academicYear = '2026/2027',
  semester = 'Ganjil',
  curriculum = 'Kurikulum 2026',
  courses = [],
  teacherRecap = [],
  advisorRecap = [],
  includeStatus = true,
}) => {
  let exportData = [];

  if (role === 'Dosen pengajar') {
    exportData = teacherRecap.map((d, index) => {
      const avg = calculateAverage(d.scores);
      const row = {
        'No': index + 1,
        'Nama Dosen': d.name,
        'NIP / NIK': d.nip,
      };
      courses.forEach((c) => {
        row[c] = d.scores && d.scores[c] !== undefined ? d.scores[c] : '-';
      });
      row['Rata-rata'] = avg;
      if (includeStatus) {
        row['Status'] = d.status;
      }
      return row;
    });
  } else {
    exportData = advisorRecap.map((d, index) => {
      const avg = calculateAverage(d.scores);
      const row = {
        'No': index + 1,
        'Nama Dosen': d.name,
        'NIP / NIK': d.nip,
      };
      ADVISOR_COLUMNS.forEach((col) => {
        row[col.label] = d.scores && d.scores[col.key] !== undefined ? d.scores[col.key] : '-';
      });
      row['Rata-rata'] = avg;
      if (includeStatus) {
        row['Status'] = d.status;
      }
      return row;
    });
  }

  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  const sheetName = role === 'Dosen pengajar' ? 'Rekap Dosen Pengajar' : 'Rekap Dosen Wali';
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const fileName = `rekap_kompetensi_${role.toLowerCase().replace(/\s+/g, '_')}_${prodi.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${curriculum.toLowerCase().replace(/\s+/g, '_')}_${academicYear.replace('/', '-')}_${semester.toLowerCase()}.xlsx`;
  XLSX.writeFile(wb, fileName);
};
