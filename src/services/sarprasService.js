import * as XLSX from 'xlsx';
import {
  INITIAL_ROOMS,
  DEFAULT_ROOM_CATEGORIES,
  STATUS_OPTIONS,
  getStatusMeta,
} from '../constants/sarprasConstants';

const STORAGE_KEY = 'siap_pbm_sarpras_rooms';
const CATEGORY_STORAGE_KEY = 'siap_pbm_sarpras_categories';
const DATA_MIGRATION_KEY = 'siap_pbm_sarpras_v2_normalized';

const normalizeRoomData = (room) => {
  const rawBuilding = (room.building || '').trim();
  const normalizedBuilding =
    rawBuilding.toLowerCase() === 'gedung tutu' ? 'Gedung Utama' : rawBuilding;

  const rawFacilities = (room.facilities || '').trim();
  const normalizedFacilities = rawFacilities
    .replace(/\b(\d+\s*)pc\b/gi, (_, prefix) => `${prefix}PC`)
    .replace(/\bpc\b/g, 'PC');

  const isGuLabCode = /^GU\s*70[1-7]$/i.test((room.code || '').trim());
  const hasPcFacility = /\bPC\b/i.test(normalizedFacilities);
  const normalizedCategory =
    isGuLabCode && hasPcFacility && room.category === 'Ruang kelas'
      ? 'Laboratorium'
      : room.category;

  return {
    ...room,
    building: normalizedBuilding || 'Gedung Utama',
    facilities: normalizedFacilities,
    category: normalizedCategory || 'Ruang kelas',
  };
};

const getStoredRooms = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ROOMS));
      localStorage.setItem(DATA_MIGRATION_KEY, '1');
      return INITIAL_ROOMS;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ROOMS));
      localStorage.setItem(DATA_MIGRATION_KEY, '1');
      return INITIAL_ROOMS;
    }

    if (!localStorage.getItem(DATA_MIGRATION_KEY)) {
      const migrated = parsed.map(normalizeRoomData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      localStorage.setItem(DATA_MIGRATION_KEY, '1');
      return migrated;
    }

    return parsed;
  } catch {
    return INITIAL_ROOMS;
  }
};

const saveRooms = (rooms) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
  } catch (err) {
    console.error('Failed to save sarpras rooms to localStorage', err);
  }
};

const getStoredCategories = () => {
  try {
    const raw = localStorage.getItem(CATEGORY_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        CATEGORY_STORAGE_KEY,
        JSON.stringify(DEFAULT_ROOM_CATEGORIES)
      );
      return [...DEFAULT_ROOM_CATEGORIES];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(
        CATEGORY_STORAGE_KEY,
        JSON.stringify(DEFAULT_ROOM_CATEGORIES)
      );
      return [...DEFAULT_ROOM_CATEGORIES];
    }

    // Ensure new default categories (Studio, Bengkel, Auditorium) exist once
    const migrationFlagKey = `${CATEGORY_STORAGE_KEY}_v2`;
    if (!localStorage.getItem(migrationFlagKey)) {
      const merged = [...parsed];
      DEFAULT_ROOM_CATEGORIES.forEach((cat) => {
        const exists = merged.some(
          (item) => item.toLowerCase() === cat.toLowerCase()
        );
        if (!exists) {
          merged.push(cat);
        }
      });
      localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(merged));
      localStorage.setItem(migrationFlagKey, '1');
      return merged;
    }

    return parsed;
  } catch {
    return [...DEFAULT_ROOM_CATEGORIES];
  }
};

const saveCategories = (categories) => {
  try {
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Failed to save sarpras categories to localStorage', err);
  }
};

export const fetchCategories = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getStoredCategories());
    }, 80);
  });
};

export const addCategory = async (categoryName) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const cleanName = (categoryName || '').trim();
      if (!cleanName) {
        reject(new Error('Nama kategori wajib diisi.'));
        return;
      }
      if (cleanName.toLowerCase() === 'semua kategori') {
        reject(new Error('Nama kategori tidak boleh "Semua Kategori".'));
        return;
      }

      const categories = getStoredCategories();
      const isExist = categories.some(
        (cat) => cat.toLowerCase() === cleanName.toLowerCase()
      );
      if (isExist) {
        reject(new Error(`Kategori "${cleanName}" sudah ada.`));
        return;
      }

      const updated = [...categories, cleanName];
      saveCategories(updated);
      resolve(updated);
    }, 100);
  });
};

export const renameCategory = async (oldName, newName) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const cleanNew = (newName || '').trim();
      if (!cleanNew) {
        reject(new Error('Nama kategori wajib diisi.'));
        return;
      }
      if (cleanNew.toLowerCase() === 'semua kategori') {
        reject(new Error('Nama kategori tidak boleh "Semua Kategori".'));
        return;
      }

      const categories = getStoredCategories();
      const targetIndex = categories.findIndex((cat) => cat === oldName);
      if (targetIndex === -1) {
        reject(new Error('Kategori tidak ditemukan.'));
        return;
      }

      const isDuplicate = categories.some(
        (cat, idx) =>
          idx !== targetIndex && cat.toLowerCase() === cleanNew.toLowerCase()
      );
      if (isDuplicate) {
        reject(new Error(`Kategori "${cleanNew}" sudah digunakan.`));
        return;
      }

      const updatedCategories = categories.map((cat, idx) =>
        idx === targetIndex ? cleanNew : cat
      );
      saveCategories(updatedCategories);

      // Update rooms referencing old category name so filter & table stay consistent
      const rooms = getStoredRooms();
      const updatedRooms = rooms.map((room) =>
        room.category === oldName ? { ...room, category: cleanNew } : room
      );
      saveRooms(updatedRooms);

      resolve(updatedCategories);
    }, 100);
  });
};

export const fetchRooms = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getStoredRooms());
    }, 150);
  });
};

const VALID_STATUS_VALUES = STATUS_OPTIONS.map((s) => s.value);

export const createRoom = async (roomData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const rooms = getStoredRooms();
      const codeTrimmed = (roomData.code || '').trim();

      const isExist = rooms.some(
        (r) => r.code.trim().toLowerCase() === codeTrimmed.toLowerCase()
      );

      if (isExist) {
        reject(
          new Error(
            `Kode ruang "${codeTrimmed}" sudah digunakan. Gunakan kode lain.`
          )
        );
        return;
      }

      const floorNum = Number(roomData.floor);
      const capacityNum = Number(roomData.capacity);
      if (!Number.isInteger(floorNum) || floorNum <= 0) {
        reject(new Error('Lantai harus berupa angka lebih dari 0.'));
        return;
      }
      if (!Number.isInteger(capacityNum) || capacityNum <= 0) {
        reject(new Error('Kapasitas harus berupa angka lebih dari 0.'));
        return;
      }

      const newRoom = {
        id: `room-${Date.now()}`,
        code: codeTrimmed,
        name: (roomData.name || '').trim(),
        category: roomData.category || 'Ruang kelas',
        facilities: (roomData.facilities || '').trim(),
        building: (roomData.building || '').trim(),
        floor: floorNum,
        capacity: capacityNum,
        status: VALID_STATUS_VALUES.includes(roomData.status)
          ? roomData.status
          : 'tersedia',
      };

      const updated = [newRoom, ...rooms];
      saveRooms(updated);
      resolve(newRoom);
    }, 150);
  });
};

export const updateRoom = async (id, roomData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const rooms = getStoredRooms();
      const index = rooms.findIndex((r) => r.id === id);

      if (index === -1) {
        reject(new Error('Data ruang tidak ditemukan.'));
        return;
      }

      const codeTrimmed = (roomData.code || '').trim();
      const isExist = rooms.some(
        (r) =>
          r.id !== id &&
          r.code.trim().toLowerCase() === codeTrimmed.toLowerCase()
      );

      if (isExist) {
        reject(
          new Error(
            `Kode ruang "${codeTrimmed}" sudah digunakan oleh ruang lain.`
          )
        );
        return;
      }

      const floorNum = Number(roomData.floor);
      const capacityNum = Number(roomData.capacity);
      if (!Number.isInteger(floorNum) || floorNum <= 0) {
        reject(new Error('Lantai harus berupa angka lebih dari 0.'));
        return;
      }
      if (!Number.isInteger(capacityNum) || capacityNum <= 0) {
        reject(new Error('Kapasitas harus berupa angka lebih dari 0.'));
        return;
      }

      const updatedRoom = {
        ...rooms[index],
        code: codeTrimmed,
        name: (roomData.name || '').trim(),
        category: roomData.category || rooms[index].category,
        facilities: (roomData.facilities || '').trim(),
        building: (roomData.building || '').trim(),
        floor: floorNum,
        capacity: capacityNum,
        status: VALID_STATUS_VALUES.includes(roomData.status)
          ? roomData.status
          : rooms[index].status,
      };

      rooms[index] = updatedRoom;
      saveRooms(rooms);
      resolve(updatedRoom);
    }, 150);
  });
};

export const downloadSarprasTemplate = (categories = []) => {
  const activeCategories =
    categories.length > 0 ? categories : getStoredCategories();
  const sampleCategory1 = activeCategories[1] || activeCategories[0] || 'Laboratorium';
  const sampleCategory2 = activeCategories[0] || 'Ruang kelas';
  const sampleCategory3 = activeCategories[3] || activeCategories[0] || 'Studio';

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
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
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
                reason:
                  'File Excel kosong atau tidak memiliki baris data.',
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

        const existingRooms = getStoredRooms();
        const existingCodes = new Set(
          existingRooms.map((r) => (r.code || '').trim().toLowerCase())
        );
        const categories = getStoredCategories();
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
          } else {
            const lowerCode = rawCode.toLowerCase();
            if (seenCodesInFile.has(lowerCode)) {
              rowReasons.push(`Kode ruang "${rawCode}" duplikat di dalam file`);
            } else if (existingCodes.has(lowerCode)) {
              rowReasons.push(`Kode ruang "${rawCode}" sudah terdaftar`);
            }
          }

          if (!rawName) {
            rowReasons.push('Nama ruang wajib diisi');
          }

          const matchedCategory = categoryMap.get(rawCategory.toLowerCase());
          if (!rawCategory) {
            rowReasons.push('Kategori wajib diisi');
          } else if (!matchedCategory) {
            rowReasons.push(`Kategori "${rawCategory}" tidak ada di daftar kategori`);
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
            id: `room-${Date.now()}-${i}`,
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

        // Atomic: do not save anything if any row has validation errors
        if (errors.length > 0) {
          resolve({ success: false, errors });
          return;
        }

        const updatedRooms = [...validRows, ...existingRooms];
        saveRooms(updatedRooms);
        resolve({ success: true, count: validRows.length });
      } catch {
        resolve({
          success: false,
          errors: [
            {
              row: 1,
              reason: 'Format file tidak valid atau rusak. Pastikan file berformat .xlsx.',
            },
          ],
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: [
          {
            row: 1,
            reason: 'Gagal membaca file Excel.',
          },
        ],
      });
    };

    reader.readAsArrayBuffer(file);
  });
};
