import * as XLSX from 'xlsx';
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
  const headers = ['nama lengkap', 'NIP/NIK', 'nama pengguna', 'surel', 'peran', 'jurusan'];
  const sampleRows = [
    ['Budi Santoso', '118231', 'budi.s', 'budi.s@polibatam.ac.id', 'Dosen', 'Teknik Informatika'],
    ['Siti Aminah', '118232', 'siti.a', 'siti.a@polibatam.ac.id', 'Tata Usaha', 'Manajemen Bisnis'],
    ['Rian Pratama', '218233', 'rian.p', 'rian.p@polibatam.ac.id', 'Laboran', 'Teknik Elektro'],
  ];

  const wsData = [headers, ...sampleRows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  ws['!cols'] = [
    { wch: 25 },
    { wch: 15 },
    { wch: 20 },
    { wch: 28 },
    { wch: 22 },
    { wch: 22 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Pengguna');
  XLSX.writeFile(wb, 'templat_pengguna_siap_pbm.xlsx');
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

  // Column mapping (password excluded strictly!)
  const exportData = data.users.map((u, index) => ({
    'No.': index + 1,
    'Nama Lengkap': u.name,
    'NIP/NIK': u.nipNik,
    'Nama Pengguna': u.username,
    'Surel': u.email,
    'Peran': getRoleLabel(u.role),
    'Jurusan': u.jurusan || '-',
    'Status Akun': u.status,
  }));

  const ws = XLSX.utils.json_to_sheet(exportData);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 16 },
    { wch: 20 },
    { wch: 30 },
    { wch: 24 },
    { wch: 22 },
    { wch: 14 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Pengguna');
  XLSX.writeFile(wb, 'data_pengguna_siap_pbm.xlsx');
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

        const headers = json[0].map((h) => (h ? String(h).trim().toLowerCase() : ''));
        const nameIdx = headers.findIndex((h) => h.includes('nama lengkap') || h === 'nama');
        const nipIdx = headers.findIndex((h) => h.includes('nip') || h.includes('nik'));
        const usernameIdx = headers.findIndex((h) => h.includes('nama pengguna') || h.includes('username'));
        const emailIdx = headers.findIndex((h) => h.includes('surel') || h.includes('email'));
        const roleIdx = headers.findIndex((h) => h.includes('peran') || h.includes('role'));
        const jurusanIdx = headers.findIndex((h) => h.includes('jurusan'));

        if (nameIdx === -1 || nipIdx === -1 || usernameIdx === -1 || emailIdx === -1 || roleIdx === -1) {
          return resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'Format kolom salah. Kolom harus berisi: nama lengkap, NIP/NIK, nama pengguna, surel, peran.',
              },
            ],
          });
        }

        const fileUsernames = new Set();
        const fileEmails = new Set();
        const errors = [];
        const validRows = [];
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        for (let i = 1; i < json.length; i++) {
          const row = json[i];
          const rowNumber = i + 1;

          if (!row || row.length === 0 || row.every((cell) => cell === undefined || cell === '')) {
            continue;
          }

          const rawName = row[nameIdx] !== undefined ? String(row[nameIdx]).trim() : '';
          const rawNip = row[nipIdx] !== undefined ? String(row[nipIdx]).trim() : '';
          const rawUsername = row[usernameIdx] !== undefined ? String(row[usernameIdx]).trim() : '';
          const rawEmail = row[emailIdx] !== undefined ? String(row[emailIdx]).trim() : '';
          const rawRole = row[roleIdx] !== undefined ? String(row[roleIdx]).trim() : '';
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

          if (!rawUsername) {
            errors.push({ row: rowNumber, reason: 'Nama pengguna wajib diisi.' });
            continue;
          }
          if (fileUsernames.has(rawUsername.toLowerCase())) {
            errors.push({ row: rowNumber, reason: 'Nama pengguna duplikat di dalam berkas Excel.' });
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
          if (fileEmails.has(rawEmail.toLowerCase())) {
            errors.push({ row: rowNumber, reason: 'Surel duplikat di dalam berkas Excel.' });
            continue;
          }

          const matchedRole = normalizeRoleInput(rawRole);
          if (!matchedRole) {
            errors.push({ row: rowNumber, reason: `Peran "${rawRole}" tidak valid.` });
            continue;
          }

          fileUsernames.add(rawUsername.toLowerCase());
          fileEmails.add(rawEmail.toLowerCase());

          validRows.push({
            rowNumber,
            name: rawName,
            nipNik: rawNip,
            username: rawUsername,
            email: rawEmail,
            role: matchedRole,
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
