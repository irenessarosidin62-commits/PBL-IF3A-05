import XLSX from 'xlsx-js-style';
import { USER_ROLES, ROLE_LABELS, PAGE_SIZE, getRoleLabel } from '../constants/userConstants';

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
    throw new Error('Sesi login tidak valid atau kedaluwarsa. Silakan keluar dan masuk kembali sebagai Admin.');
  }

  if (!response.ok || data.status !== 'success') {
    const error = new Error(data.message || 'Terjadi kesalahan pada server.');
    error.status = response.status;
    error.data = data;
    if (data.user) error.user = data.user;
    throw error;
  }

  return data;
};

const normalizeRoleInput = (rawRole) => {
  const clean = String(rawRole || '').trim().toLowerCase();
  const byCode = USER_ROLES.find((r) => r.toLowerCase() === clean);
  if (byCode) return byCode;

  const byLabel = Object.entries(ROLE_LABELS).find(([, label]) => label.toLowerCase() === clean);
  return byLabel ? byLabel[0] : null;
};

export const fetchUsers = async ({
  search = '',
  role = 'Semua Peran',
  jurusan = 'Semua Jurusan',
  page = 1,
  limit = PAGE_SIZE
} = {}) => {
  const params = new URLSearchParams({
    search: search.trim(),
    role,
    jurusan,
    page: String(page),
    limit: String(limit),
  });

  const data = await apiRequest(`/api/users?${params.toString()}`);
  return {
    users: data.users,
    total: data.total,
    page: data.page,
    totalPages: data.totalPages,
    limit: data.limit,
  };
};

export const createUser = async (payload) => {
  const data = await apiRequest('/api/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
};

export const updateUser = async (id, payload) => {
  const data = await apiRequest(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.user;
};

export const deleteUser = async (id) => {
  return apiRequest(`/api/users/${id}`, {
    method: 'DELETE',
  });
};

export const updateUserStatus = async (id, status) => {
  const data = await apiRequest(`/api/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.user;
};

export const downloadExcelTemplate = () => {
  const title = 'Templat Data Pengguna SIAP-PBM - Politeknik Negeri Batam';
  const headers = [
    'No.',
    'Nama Lengkap',
    'NIP/NIK',
    'Surel',
    'Peran',
    'Program Studi',
    'Jurusan',
  ];
  const sampleRows = [
    [1, 'Budi Santoso, S.T., M.Kom.', '118231', 'budi.s@polibatam.ac.id', 'Dosen', 'D3 Teknik Informatika', 'Teknik Informatika'],
    [2, 'Siti Aminah, S.Tr.Akun.', '118232', 'siti.a@polibatam.ac.id', 'Tata Usaha', '-', 'Manajemen Bisnis'],
    [3, 'Rian Pratama, S.Tr.T.', '218233', 'rian.p@polibatam.ac.id', 'Laboran', 'D4 Teknologi Rekayasa Elektronika', 'Teknik Elektro'],
    [4, 'Ahmad Fauzi, S.T., M.T.', '118234', 'ahmad.f@polibatam.ac.id', 'Kepala Program Studi', 'D3 Teknik Mesin', 'Teknik Mesin'],
  ];

  const sheetAoa = [[title], [], headers, ...sampleRows];
  const ws = XLSX.utils.aoa_to_sheet(sheetAoa);

  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } },
  ];

  ws['!cols'] = [
    { wch: 5 },
    { wch: 34 },
    { wch: 15 },
    { wch: 30 },
    { wch: 24 },
    { wch: 36 },
    { wch: 22 },
  ];

  ws['!rows'] = [
    { hpt: 28 },
    { hpt: 6 },
    { hpt: 22 },
    ...sampleRows.map(() => ({ hpt: 19 })),
  ];

  for (let c = 0; c < headers.length; c += 1) {
    const addr = XLSX.utils.encode_cell({ r: 0, c });
    if (!ws[addr]) ws[addr] = { t: 's', v: '' };
    ws[addr].s = {
      font: { name: 'Calibri', sz: 15, bold: true, color: { rgb: '000000' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    };
  }

  for (let c = 0; c < headers.length; c += 1) {
    const addr = XLSX.utils.encode_cell({ r: 2, c });
    if (!ws[addr]) continue;
    ws[addr].s = {
      fill: { patternType: 'solid', fgColor: { rgb: '0F2E6E' } },
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
      alignment: { horizontal: c === 0 ? 'center' : 'left', vertical: 'center' },
      border: THIN_BLACK_BORDER,
    };
  }

  for (let r = 0; r < sampleRows.length; r += 1) {
    const sheetRowIdx = r + 3;
    for (let c = 0; c < headers.length; c += 1) {
      const addr = XLSX.utils.encode_cell({ r: sheetRowIdx, c });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = {
        font: { name: 'Calibri', sz: 11, color: { rgb: '000000' } },
        alignment: { horizontal: c === 0 ? 'center' : 'left', vertical: 'center' },
        border: THIN_BLACK_BORDER,
      };
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Pengguna');
  XLSX.writeFile(wb, 'Templat Data Pengguna SIAP-PBM Politeknik Negeri Batam.xlsx');
};

const EXPORT_JURUSAN_ORDER = [
  'Teknik Informatika',
  'Manajemen Bisnis',
  'Teknik Mesin',
  'Teknik Elektro',
];

const EXPORT_ROLE_ORDER = [
  'Kajur',
  'Sekjur',
  'KPS',
  'Dosen',
  'Laboran',
  'Tata Usaha',
  'Admin',
];

const JURUSAN_HEADER_THEME = {
  'Teknik Informatika': { fillRgb: '4BACC6', fontRgb: '000000' },
  'Manajemen Bisnis': { fillRgb: 'E5A91A', fontRgb: '000000' },
  'Teknik Mesin': { fillRgb: 'B23A42', fontRgb: 'FFFFFF' },
  'Teknik Elektro': { fillRgb: '0F2E6E', fontRgb: 'FFFFFF' },
  'Admin Sistem': { fillRgb: '334155', fontRgb: 'FFFFFF' },
};

const THIN_BLACK_BORDER = {
  top: { style: 'thin', color: { rgb: '000000' } },
  bottom: { style: 'thin', color: { rgb: '000000' } },
  left: { style: 'thin', color: { rgb: '000000' } },
  right: { style: 'thin', color: { rgb: '000000' } },
};

const buildUsersWorksheet = (title, rows, jurusanKey = 'Teknik Informatika') => {
  const theme = JURUSAN_HEADER_THEME[jurusanKey] || {
    fillRgb: '0F2E6E',
    fontRgb: 'FFFFFF',
  };

  const headers = [
    'No.',
    'Nama Lengkap',
    'NIP/NIK',
    'Surel',
    'Peran',
    'Program Studi',
    'Jurusan',
    'Status Akun',
  ];

  const dataRows = rows.map((u, index) => [
    index + 1,
    u.name || '-',
    u.nipNik || '-',
    u.email || '-',
    getRoleLabel(u.role),
    u.prodi || '-',
    u.jurusan || '-',
    u.status || 'Aktif',
  ]);

  const sheetAoa = [[title], [], headers, ...dataRows];
  const ws = XLSX.utils.aoa_to_sheet(sheetAoa);

  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } },
  ];

  ws['!cols'] = [
    { wch: 5 },
    { wch: 46 },
    { wch: 14 },
    { wch: 35 },
    { wch: 22 },
    { wch: 42 },
    { wch: 22 },
    { wch: 13 },
  ];

  // Row heights: Title, narrow spacing, Header, Data rows
  ws['!rows'] = [
    { hpt: 28 },
    { hpt: 6 },
    { hpt: 22 },
    ...dataRows.map(() => ({ hpt: 19 })),
  ];

  // Style Title row (Row 0 across merged cols)
  for (let c = 0; c < headers.length; c += 1) {
    const addr = XLSX.utils.encode_cell({ r: 0, c });
    if (!ws[addr]) ws[addr] = { t: 's', v: '' };
    ws[addr].s = {
      font: { name: 'Calibri', sz: 16, bold: true, color: { rgb: '000000' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    };
  }

  // Style Header row (Row 2) with jurusan color and thin black border
  for (let c = 0; c < headers.length; c += 1) {
    const addr = XLSX.utils.encode_cell({ r: 2, c });
    if (!ws[addr]) continue;
    ws[addr].s = {
      fill: { patternType: 'solid', fgColor: { rgb: theme.fillRgb } },
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: theme.fontRgb } },
      alignment: { horizontal: c === 0 ? 'center' : 'left', vertical: 'center' },
      border: THIN_BLACK_BORDER,
    };
  }

  // Style Data rows (Row 3+) with thin black borders on all cells
  for (let r = 0; r < dataRows.length; r += 1) {
    const sheetRowIdx = r + 3;
    for (let c = 0; c < headers.length; c += 1) {
      const addr = XLSX.utils.encode_cell({ r: sheetRowIdx, c });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = {
        font: { name: 'Calibri', sz: 11, color: { rgb: '000000' } },
        alignment: { horizontal: c === 0 ? 'center' : 'left', vertical: 'center' },
        border: THIN_BLACK_BORDER,
      };
    }
  }

  return ws;
};

export const buildUsersExportWorkbook = (
  users = [],
  { jurusan = 'Semua Jurusan' } = {}
) => {
  const wb = XLSX.utils.book_new();

  const sortUsers = (list) =>
    [...list].sort((a, b) => {
      const roleDiff =
        (EXPORT_ROLE_ORDER.indexOf(a.role) === -1 ? 99 : EXPORT_ROLE_ORDER.indexOf(a.role)) -
        (EXPORT_ROLE_ORDER.indexOf(b.role) === -1 ? 99 : EXPORT_ROLE_ORDER.indexOf(b.role));
      if (roleDiff !== 0) return roleDiff;
      return (Number(a.id) || 0) - (Number(b.id) || 0);
    });

  const targetJurusans =
    jurusan && jurusan !== 'Semua Jurusan'
      ? [jurusan]
      : EXPORT_JURUSAN_ORDER;

  targetJurusans.forEach((jurName) => {
    const jurUsers = sortUsers(
      users.filter(
        (u) => String(u.jurusan || '').trim().toLowerCase() === jurName.toLowerCase()
      )
    );
    const ws = buildUsersWorksheet(
      `Data Pengguna ${jurName} - Politeknik Negeri Batam`,
      jurUsers,
      jurName
    );
    XLSX.utils.book_append_sheet(wb, ws, jurName.slice(0, 31));
  });

  if (!jurusan || jurusan === 'Semua Jurusan') {
    const otherUsers = sortUsers(
      users.filter(
        (u) =>
          !EXPORT_JURUSAN_ORDER.some(
            (j) => j.toLowerCase() === String(u.jurusan || '').trim().toLowerCase()
          )
      )
    );
    if (otherUsers.length > 0) {
      const wsOther = buildUsersWorksheet(
        'Data Pengguna Admin Sistem - Politeknik Negeri Batam',
        otherUsers,
        'Admin Sistem'
      );
      XLSX.utils.book_append_sheet(wb, wsOther, 'Admin Sistem');
    }
  }

  return wb;
};

export const exportUsersToExcel = async ({
  search = '',
  role = 'Semua Peran',
  jurusan = 'Semua Jurusan',
} = {}) => {
  const params = new URLSearchParams({
    search: search.trim(),
    role,
    jurusan,
    limit: 'all',
  });

  const data = await apiRequest(`/api/users?${params.toString()}`);
  const wb = buildUsersExportWorkbook(data.users, { jurusan });
  XLSX.writeFile(wb, 'Data Pengguna SIAP-PBM Politeknik Negeri Batam.xlsx');
};

export const importUsersFromExcel = async (file) => {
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

        // Detect header row cleanly (supports Row 1 header or Row 3 after merged title banner)
        let headerRowIdx = -1;
        let nameIdx = -1;
        let nipIdx = -1;
        let emailIdx = -1;
        let roleIdx = -1;
        let prodiIdx = -1;
        let jurusanIdx = -1;

        for (let r = 0; r < Math.min(json.length, 6); r += 1) {
          const candidate = (json[r] || []).map((h) => (h ? String(h).trim().toLowerCase() : ''));
          const nIdx = candidate.findIndex((h) => h.includes('nama lengkap') || h === 'nama');
          const idIdx = candidate.findIndex((h) => h.includes('nip') || h.includes('nik'));
          const eIdx = candidate.findIndex((h) => h.includes('surel') || h.includes('email'));
          const rIdx = candidate.findIndex((h) => h.includes('peran') || h.includes('role'));
          if (nIdx !== -1 && idIdx !== -1 && eIdx !== -1 && rIdx !== -1) {
            headerRowIdx = r;
            nameIdx = nIdx;
            nipIdx = idIdx;
            emailIdx = eIdx;
            roleIdx = rIdx;
            prodiIdx = candidate.findIndex((h) => h.includes('program studi') || h === 'prodi');
            jurusanIdx = candidate.findIndex((h) => h.includes('jurusan'));
            break;
          }
        }

        if (headerRowIdx === -1) {
          return resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'Format kolom salah. Kolom harus berisi: Nama Lengkap, NIP/NIK, Surel, Peran.',
              },
            ],
          });
        }

        const fileRoleNips = new Set();
        const errors = [];
        const validRows = [];
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        for (let i = headerRowIdx + 1; i < json.length; i++) {
          const row = json[i];
          const rowNumber = i + 1;

          if (!row || row.length === 0 || row.every((cell) => cell === undefined || cell === '')) {
            continue;
          }

          const rawName = row[nameIdx] !== undefined ? String(row[nameIdx]).trim() : '';
          const rawNip = row[nipIdx] !== undefined ? String(row[nipIdx]).trim() : '';
          const rawEmail = row[emailIdx] !== undefined ? String(row[emailIdx]).trim() : '';
          const rawRole = row[roleIdx] !== undefined ? String(row[roleIdx]).trim() : '';
          const rawProdi = prodiIdx !== -1 && row[prodiIdx] !== undefined ? String(row[prodiIdx]).trim() : '';
          const rawJurusan = jurusanIdx !== -1 && row[jurusanIdx] !== undefined ? String(row[jurusanIdx]).trim() : '';

          if (!rawName) {
            errors.push({ row: rowNumber, reason: 'Nama lengkap wajib diisi.' });
            continue;
          }

          if (!rawNip) {
            errors.push({ row: rowNumber, reason: 'NIP/NIK wajib diisi.' });
            continue;
          }
          if (!/^\d+$/.test(rawNip)) {
            errors.push({ row: rowNumber, reason: 'NIP/NIK hanya boleh berisi angka.' });
            continue;
          }

          if (!rawEmail) {
            errors.push({ row: rowNumber, reason: 'Surel wajib diisi.' });
            continue;
          }
          if (!emailRegex.test(rawEmail)) {
            errors.push({ row: rowNumber, reason: 'Format surel salah.' });
            continue;
          }

          const matchedRole = normalizeRoleInput(rawRole);
          if (!matchedRole) {
            errors.push({ row: rowNumber, reason: `Peran "${rawRole}" tidak valid.` });
            continue;
          }

          const roleNipKey = `${matchedRole}:${rawNip}:${rawJurusan.toLowerCase()}`;
          if (fileRoleNips.has(roleNipKey)) {
            errors.push({ row: rowNumber, reason: 'Kombinasi peran, jurusan, dan NIP/NIK duplikat di dalam berkas Excel.' });
            continue;
          }

          fileRoleNips.add(roleNipKey);

          validRows.push({
            rowNumber,
            name: rawName,
            nipNik: rawNip,
            email: rawEmail,
            role: matchedRole,
            prodi: rawProdi === '-' ? '' : rawProdi,
            jurusan: rawJurusan,
          });
        }

        if (errors.length > 0) {
          return resolve({ success: false, errors });
        }

        try {
          const result = await apiRequest('/api/users/import', {
            method: 'POST',
            body: JSON.stringify({ users: validRows }),
          });
          return resolve({ success: true, count: result.count });
        } catch (err) {
          if (err.data?.errors) {
            return resolve({ success: false, errors: err.data.errors });
          }
          return resolve({
            success: false,
            errors: [{ row: 1, reason: err.message || 'Gagal mengimpor data pengguna.' }],
          });
        }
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
