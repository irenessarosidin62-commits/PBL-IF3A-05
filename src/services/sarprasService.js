import * as XLSX from 'xlsx';
import { getStatusMeta } from '../constants/sarprasConstants';
import { apiRequest } from './apiClient';

const LABORAN_OPTS = { roleLabel: 'Laboran' };

export const fetchCategories = async () => {
  const data = await apiRequest('/api/laboran/categories', {}, LABORAN_OPTS);
  return data.categories || [];
};

export const addCategory = async (categoryName) => {
  const data = await apiRequest(
    '/api/laboran/categories',
    {
      method: 'POST',
      body: JSON.stringify({ name: categoryName }),
    },
    LABORAN_OPTS
  );
  return data.categories || [];
};

export const renameCategory = async (oldName, newName) => {
  const data = await apiRequest(
    '/api/laboran/categories',
    {
      method: 'PUT',
      body: JSON.stringify({ oldName, newName }),
    },
    LABORAN_OPTS
  );
  return data.categories || [];
};

export const fetchRooms = async () => {
  const data = await apiRequest('/api/laboran/sarpras', {}, LABORAN_OPTS);
  return data.rooms || [];
};

export const createRoom = async (roomData) => {
  const data = await apiRequest(
    '/api/laboran/sarpras',
    {
      method: 'POST',
      body: JSON.stringify({
        ...roomData,
        floor: Number(roomData.floor),
        capacity: Number(roomData.capacity),
      }),
    },
    LABORAN_OPTS
  );
  return data.room;
};

export const updateRoom = async (id, roomData) => {
  const data = await apiRequest(
    `/api/laboran/sarpras/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        ...roomData,
        floor: Number(roomData.floor),
        capacity: Number(roomData.capacity),
      }),
    },
    LABORAN_OPTS
  );
  return data.room;
};

export const downloadSarprasTemplate = (categories = []) => {
  const sampleCategory1 = categories[1] || categories[0] || 'Laboratorium';
  const sampleCategory2 = categories[0] || 'Ruang kelas';
  const sampleCategory3 = categories[3] || categories[0] || 'Studio';

  const headers = [
    'Kode ruang',
    'Nama ruang',
    'Kategori',
    'Fasilitas',
    'Kapasitas',
    'Gedung',
    'Lantai',
    'Status',
  ];

  const sampleRows = [
    [
      'GU 708',
      'Ruang GU 708',
      sampleCategory1,
      '30 PC, Proyektor, AC, Papan tulis',
      36,
      'Gedung Utama',
      7,
      'Tersedia',
    ],
    [
      'GU 503',
      'Ruang GU 503',
      sampleCategory2,
      'Proyektor, AC, Papan tulis',
      40,
      'Gedung Utama',
      5,
      'Tersedia',
    ],
    [
      'TA 302',
      'Studio Animasi TA 302',
      sampleCategory3,
      '20 PC Grafis, Pen Tablet, AC',
      24,
      'Gedung Tower A',
      3,
      'Sewa/Kerja sama',
    ],
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
  ws['!cols'] = [
    { wch: 14 },
    { wch: 24 },
    { wch: 18 },
    { wch: 36 },
    { wch: 12 },
    { wch: 22 },
    { wch: 10 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Sarpras');
  XLSX.writeFile(wb, 'templat_sarpras_siap_pbm.xlsx');
};

export const exportSarprasToExcel = (rooms = []) => {
  const exportData = rooms.map((room, index) => ({
    'No.': index + 1,
    'Kode Ruang': room.code,
    'Nama Ruang': room.name,
    'Kategori': room.category,
    'Fasilitas': room.facilities || '-',
    'Kapasitas': room.capacity,
    'Gedung': room.building || 'Gedung Utama',
    'Lantai': room.floor,
    'Status': getStatusMeta(room.status).label,
  }));

  const ws = XLSX.utils.json_to_sheet(exportData);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 14 },
    { wch: 26 },
    { wch: 18 },
    { wch: 36 },
    { wch: 12 },
    { wch: 22 },
    { wch: 10 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Sarpras');
  XLSX.writeFile(wb, 'data_sarpras_siap_pbm.xlsx');
};

const normalizeStatusInput = (rawStatus) => {
  const normalized = (rawStatus || '')
    .trim()
    .toLowerCase()
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ');

  if (normalized === 'tersedia') return 'tersedia';
  if (normalized === 'bermasalah') return 'bermasalah';
  if (normalized === 'rusak') return 'rusak';
  if (
    normalized === 'sewa/kerja sama' ||
    normalized === 'sewa_kerja_sama' ||
    normalized === 'sewa kerjasama' ||
    normalized === 'sewa/kerjasama'
  ) {
    return 'sewa_kerja_sama';
  }
  return null;
};

export const importSarprasFromExcel = async (file) => {
  let categories = [];
  try {
    categories = await fetchCategories();
  } catch (err) {
    return {
      success: false,
      errors: [{ row: 1, reason: err.message || 'Gagal memvalidasi kategori.' }],
    };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (rows.length < 2) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'File Excel kosong atau tidak memiliki baris data.',
              },
            ],
          });
          return;
        }

        const headers = rows[0].map((h) => String(h || '').trim().toLowerCase());
        const findColIndex = (candidates) =>
          headers.findIndex((h) => candidates.includes(h));

        const codeIdx = findColIndex(['kode ruang', 'kode']);
        const nameIdx = findColIndex(['nama ruang', 'nama']);
        const catIdx = findColIndex(['kategori']);
        const facIdx = findColIndex(['fasilitas']);
        const capIdx = findColIndex(['kapasitas']);
        const buildingIdx = findColIndex(['gedung']);
        const floorIdx = findColIndex(['lantai']);
        const statusIdx = findColIndex(['status']);

        if (
          codeIdx === -1 ||
          nameIdx === -1 ||
          catIdx === -1 ||
          capIdx === -1 ||
          buildingIdx === -1 ||
          floorIdx === -1 ||
          statusIdx === -1
        ) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason:
                  'Header kolom tidak sesuai templat. Gunakan: Kode ruang, Nama ruang, Kategori, Fasilitas, Kapasitas, Gedung, Lantai, Status.',
              },
            ],
          });
          return;
        }

        const categoryMap = new Map(
          categories.map((c) => [c.trim().toLowerCase(), c])
        );

        const errors = [];
        const validRows = [];
        const seenCodesInFile = new Set();

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (
            !row ||
            row.length === 0 ||
            row.every((cell) => cell === undefined || String(cell).trim() === '')
          ) {
            continue;
          }

          const rowNumber = i + 1;
          const rawCode =
            row[codeIdx] !== undefined ? String(row[codeIdx]).trim() : '';
          const rawName =
            row[nameIdx] !== undefined ? String(row[nameIdx]).trim() : '';
          const rawCategory =
            row[catIdx] !== undefined ? String(row[catIdx]).trim() : '';
          const rawFacilities =
            facIdx !== -1 && row[facIdx] !== undefined
              ? String(row[facIdx]).trim()
              : '';
          const rawCapacity =
            row[capIdx] !== undefined ? String(row[capIdx]).trim() : '';
          const rawBuilding =
            row[buildingIdx] !== undefined
              ? String(row[buildingIdx]).trim()
              : '';
          const rawFloor =
            row[floorIdx] !== undefined ? String(row[floorIdx]).trim() : '';
          const rawStatus =
            row[statusIdx] !== undefined ? String(row[statusIdx]).trim() : '';

          const rowReasons = [];

          if (!rawCode) {
            rowReasons.push('Kode ruang wajib diisi');
          } else if (seenCodesInFile.has(rawCode.toLowerCase())) {
            rowReasons.push(`Kode ruang "${rawCode}" duplikat di dalam file`);
          }

          if (!rawName) {
            rowReasons.push('Nama ruang wajib diisi');
          }

          const matchedCategory = categoryMap.get(rawCategory.toLowerCase());
          if (!rawCategory) {
            rowReasons.push('Kategori wajib diisi');
          } else if (!matchedCategory) {
            rowReasons.push(
              `Kategori "${rawCategory}" tidak ada di daftar kategori`
            );
          }

          const capNum = Number(rawCapacity);
          if (
            !rawCapacity ||
            !/^\d+$/.test(rawCapacity) ||
            !Number.isInteger(capNum) ||
            capNum <= 0
          ) {
            rowReasons.push('Kapasitas harus berupa angka lebih dari 0');
          }

          if (!rawBuilding) {
            rowReasons.push('Gedung wajib diisi');
          }

          const floorNum = Number(rawFloor);
          if (
            !rawFloor ||
            !/^\d+$/.test(rawFloor) ||
            !Number.isInteger(floorNum) ||
            floorNum <= 0
          ) {
            rowReasons.push('Lantai harus berupa angka lebih dari 0');
          }

          const matchedStatus = normalizeStatusInput(rawStatus);
          if (!rawStatus) {
            rowReasons.push('Status wajib diisi');
          } else if (!matchedStatus) {
            rowReasons.push(
              `Status "${rawStatus}" tidak valid (gunakan Tersedia, Bermasalah, Rusak, atau Sewa/Kerja sama)`
            );
          }

          if (rowReasons.length > 0) {
            errors.push({
              row: rowNumber,
              reason: `${rowReasons.join('; ')}.`,
            });
            continue;
          }

          seenCodesInFile.add(rawCode.toLowerCase());
          validRows.push({
            rowNumber,
            code: rawCode,
            name: rawName,
            category: matchedCategory,
            facilities: rawFacilities === '-' ? '' : rawFacilities,
            capacity: capNum,
            building: rawBuilding,
            floor: floorNum,
            status: matchedStatus,
          });
        }

        if (validRows.length === 0 && errors.length === 0) {
          resolve({
            success: false,
            errors: [
              {
                row: 2,
                reason: 'Tidak ada baris data yang ditemukan pada file Excel.',
              },
            ],
          });
          return;
        }

        if (errors.length > 0) {
          resolve({ success: false, errors });
          return;
        }

        try {
          const res = await apiRequest(
            '/api/laboran/sarpras/import',
            {
              method: 'POST',
              body: JSON.stringify({ rooms: validRows }),
            },
            LABORAN_OPTS
          );
          resolve({ success: true, count: res.count });
        } catch (err) {
          if (err.data?.errors) {
            resolve({ success: false, errors: err.data.errors });
          } else {
            resolve({
              success: false,
              errors: [
                {
                  row: 1,
                  reason: err.message || 'Gagal mengimpor data ke server.',
                },
              ],
            });
          }
        }
      } catch {
        resolve({
          success: false,
          errors: [
            {
              row: 1,
              reason:
                'Format file tidak valid atau rusak. Pastikan file berformat .xlsx.',
            },
          ],
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: [{ row: 1, reason: 'Gagal membaca file Excel.' }],
      });
    };

    reader.readAsArrayBuffer(file);
  });
};
