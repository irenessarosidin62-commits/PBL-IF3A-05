import * as XLSX from 'xlsx';
import { getProdiByJurusan } from '../../constants/competencyConstants.js';

export const STORAGE_KEY_DOSEN_WALI = 'siap_pbm_pemetaan_dosen_wali_v1';

const PRODI_CODE_BY_NAME = {
  'D3 Teknik Informatika': 'IF',
  'Teknik Informatika': 'IF',
  'D4 Teknologi Rekayasa Perangkat Lunak': 'TRPL',
  'Teknik Rekayasa Perangkat Lunak': 'TRPL',
  'D4 Animasi': 'AN',
  'Animasi': 'AN',
  'D4 Rekayasa Keamanan Siber': 'RKS',
  'Rekayasa Keamanan Siber': 'RKS',
  'D4 Teknologi Rekayasa Multimedia': 'TRM',
  'Teknologi Rekayasa Multimedia': 'TRM',
  'D3 Teknologi Geomatika': 'GM',
  'D4 Teknik Geomatika': 'GM',
  'Teknik Geomatika': 'GM',
  'D4 Teknologi Permainan': 'TP',
  'S2 Teknik Komputer': 'TK'
};

export const getWaliProdiOptions = (jurusan = 'Teknik Informatika') =>
  getProdiByJurusan(jurusan).map((name) => ({
    name,
    code:
      PRODI_CODE_BY_NAME[name] ||
      name
        .replace(/^(D2|D3|D4|S2)\s+/i, '')
        .split(/\s+/)
        .map((w) => w[0] || '')
        .join('')
        .toUpperCase()
        .slice(0, 4)
  }));

export const WALI_PRODI_OPTIONS = getWaliProdiOptions('Teknik Informatika');

export const PRODI_CODE_MAP = {
  ...PRODI_CODE_BY_NAME,
  ...Object.fromEntries(WALI_PRODI_OPTIONS.map((p) => [p.name, p.code]))
};

export const normalizeProdiForMatch = (prodiName = '') => {
  const clean = String(prodiName).trim().toLowerCase();
  if (!clean) return '';
  if (PRODI_CODE_MAP[prodiName]) return PRODI_CODE_MAP[prodiName].toLowerCase();
  const matchedKey = Object.keys(PRODI_CODE_MAP).find(
    (k) => k.toLowerCase() === clean
  );
  if (matchedKey) return PRODI_CODE_MAP[matchedKey].toLowerCase();
  return clean.replace(/^(d2|d3|d4|s2)\s+/i, '');
};

export const isSameProdi = (prodiA, prodiB) => {
  if (!prodiA || !prodiB) return false;
  return normalizeProdiForMatch(prodiA) === normalizeProdiForMatch(prodiB);
};

export const ANGKATAN_OPTIONS = ['2026', '2025', '2024', '2023'];
export const KELAS_WALI_OPTIONS = ['A', 'B', 'C', 'D', 'A Malam', 'B Malam'];

export const INITIAL_DOSEN_WALI_LIST = [
  {
    id: 1,
    name: 'Swono Sibagariang, S.Kom., M.Kom.',
    nip: '116034',
    homeProdi: 'Teknik Informatika',
    kompetensiCount: 6,
    isCandidate: true,
    classes: [
      {
        id: 'IF-2024-A',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2024',
        kelas: 'A',
        label: 'IF 2024 • Kelas A',
        finished2026: false
      },
      {
        id: 'IF-2024-B',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2024',
        kelas: 'B',
        label: 'IF 2024 • Kelas B',
        finished2026: false
      },
      {
        id: 'IF-2025-C',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2025',
        kelas: 'C',
        label: 'IF 2025 • Kelas C',
        finished2026: false
      },
      {
        id: 'TRM-2025-B',
        prodi: 'Teknologi Rekayasa Multimedia',
        prodiCode: 'TRM',
        angkatan: '2025',
        kelas: 'B',
        label: 'TRM 2025 • Kelas B',
        finished2026: false
      }
    ]
  },
  {
    id: 2,
    name: 'Yeni Rokhayati, S.S.T., M.Sc.',
    nip: '112093',
    homeProdi: 'Teknik Informatika',
    kompetensiCount: 5,
    isCandidate: true,
    classes: [
      {
        id: 'IF-2023-D-selesai-2026',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2023',
        kelas: 'D',
        label: 'IF 2023 • Kelas D • selesai 2026',
        finished2026: true
      },
      {
        id: 'TRM-2024-B-Malam',
        prodi: 'Teknologi Rekayasa Multimedia',
        prodiCode: 'TRM',
        angkatan: '2024',
        kelas: 'B Malam',
        label: 'TRM 2024 • Kelas B Malam',
        finished2026: false
      }
    ]
  },
  {
    id: 3,
    name: 'Dwi Amalia Purnamasari, S.T., M.Kom.',
    nip: '115012',
    homeProdi: 'Teknik Informatika',
    kompetensiCount: 4,
    isCandidate: true,
    classes: [
      {
        id: 'IF-2025-A',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2025',
        kelas: 'A',
        label: 'IF 2025 • Kelas A',
        finished2026: false
      },
      {
        id: 'IF-2025-B',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2025',
        kelas: 'B',
        label: 'IF 2025 • Kelas B',
        finished2026: false
      }
    ]
  },
  {
    id: 4,
    name: 'Dr. Ahmad Hamim Thohari, S.T., M.T.',
    nip: '113045',
    homeProdi: 'Teknik Informatika',
    kompetensiCount: 5,
    isCandidate: true,
    classes: [
      {
        id: 'IF-2023-A-selesai-2026',
        prodi: 'Teknik Informatika',
        prodiCode: 'IF',
        angkatan: '2023',
        kelas: 'A',
        label: 'IF 2023 • Kelas A • selesai 2026',
        finished2026: true
      },
      {
        id: 'AN-2025-A',
        prodi: 'Animasi',
        prodiCode: 'AN',
        angkatan: '2025',
        kelas: 'A',
        label: 'AN 2025 • Kelas A',
        finished2026: false
      }
    ]
  },
  {
    id: 5,
    name: 'Nadya Satya Handayani, M.Kom.',
    nip: '114088',
    homeProdi: 'Teknik Informatika',
    kompetensiCount: 4,
    isCandidate: true,
    classes: []
  },
  {
    id: 6,
    name: 'Sri Rahayu, S.Pd., M.Ed.',
    nip: '117078',
    homeProdi: 'Rekayasa Keamanan Siber',
    kompetensiCount: 3,
    isCandidate: true,
    classes: []
  },
  {
    id: 7,
    name: 'Arif Basofi, S.Kom., M.T.',
    nip: '118021',
    homeProdi: 'Teknik Rekayasa Perangkat Lunak',
    kompetensiCount: 2,
    isCandidate: false,
    classes: []
  }
];

export const loadStoredDosenWali = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DOSEN_WALI);
    if (!raw) return INITIAL_DOSEN_WALI_LIST;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_DOSEN_WALI_LIST;
    }
    return parsed;
  } catch {
    return INITIAL_DOSEN_WALI_LIST;
  }
};

export const saveStoredDosenWali = (list) => {
  localStorage.setItem(STORAGE_KEY_DOSEN_WALI, JSON.stringify(list));
};

export const getLecturerAssignedProdis = (lecturer, visibleClasses = lecturer.classes) => {
  const prodisFromClasses = [];
  const seen = new Set();

  // Prioritize active classes first, then graduated classes
  const sortedClasses = [...(visibleClasses || [])].sort(
    (a, b) => Number(Boolean(a.finished2026)) - Number(Boolean(b.finished2026))
  );

  sortedClasses.forEach((cls) => {
    if (cls?.prodi && !seen.has(cls.prodi)) {
      seen.add(cls.prodi);
      prodisFromClasses.push(cls.prodi);
    }
  });

  if (prodisFromClasses.length > 0) {
    return prodisFromClasses;
  }

  return lecturer?.homeProdi ? [lecturer.homeProdi] : [];
};

export const getLecturerStatusInfo = (lecturer, visibleClasses = lecturer.classes) => {
  const activeCount = (visibleClasses || []).filter((c) => !c.finished2026).length;

  if (activeCount >= 4) {
    return {
      label: `Padat • ${activeCount} kelas`,
      variant: 'padat',
      activeCount
    };
  }
  if (activeCount >= 1) {
    return {
      label: `Aktif • ${activeCount} kelas`,
      variant: 'aktif',
      activeCount
    };
  }
  if (lecturer.isCandidate) {
    return {
      label: 'Kandidat',
      variant: 'kandidat',
      activeCount: 0
    };
  }
  return {
    label: 'Belum ditetapkan',
    variant: 'inactive',
    activeCount: 0
  };
};

export const computeDosenWaliSummary = (lecturers = [], selectedProdi = 'Semua Prodi') => {
  let activeDosenCount = 0;
  let activeClassesCount = 0;
  let kandidatCount = 0;
  let finished2026Count = 0;

  lecturers.forEach((dosen) => {
    const scopedClasses =
      selectedProdi === 'Semua Prodi'
        ? dosen.classes || []
        : (dosen.classes || []).filter((c) => isSameProdi(c.prodi, selectedProdi));

    const active = scopedClasses.filter((c) => !c.finished2026);
    const finished = scopedClasses.filter((c) => c.finished2026);

    if (active.length > 0) {
      activeDosenCount += 1;
      activeClassesCount += active.length;
    } else if (dosen.isCandidate) {
      if (selectedProdi === 'Semua Prodi' || isSameProdi(dosen.homeProdi, selectedProdi)) {
        kandidatCount += 1;
      }
    }

    finished2026Count += finished.length;
  });

  return {
    activeDosenCount,
    activeClassesCount,
    kandidatCount,
    finished2026Count
  };
};

export const assignDosenWaliClass = (
  lecturers,
  { prodi, angkatan, kelas, lecturerId }
) => {
  const prodiCode = PRODI_CODE_MAP[prodi] || prodi.slice(0, 3).toUpperCase();
  const safeKelasSlug = String(kelas).trim().replace(/\s+/g, '-');
  const classId = `${prodiCode}-${angkatan}-${safeKelasSlug}`;
  const classLabel = `${prodiCode} ${angkatan} • Kelas ${kelas}`;

  const targetLecturer = lecturers.find((l) => Number(l.id) === Number(lecturerId));
  if (!targetLecturer) {
    return { success: false, error: 'Dosen wali tidak ditemukan.' };
  }

  const alreadyHas = (targetLecturer.classes || []).some(
    (c) => c.id === classId && !c.finished2026
  );
  if (alreadyHas) {
    return {
      success: false,
      error: `Kelas ${classLabel} sudah diampu oleh ${targetLecturer.name}.`
    };
  }

  let transferredFrom = null;

  const updated = lecturers.map((dosen) => {
    const existingOther = (dosen.classes || []).find(
      (c) => c.id === classId && !c.finished2026
    );
    if (existingOther && Number(dosen.id) !== Number(lecturerId)) {
      transferredFrom = dosen.name;
    }

    const filteredClasses = (dosen.classes || []).filter(
      (c) => !(c.id === classId && !c.finished2026)
    );

    if (Number(dosen.id) === Number(lecturerId)) {
      return {
        ...dosen,
        isCandidate: true,
        classes: [
          ...filteredClasses,
          {
            id: classId,
            prodi,
            prodiCode,
            angkatan,
            kelas,
            label: classLabel,
            finished2026: false
          }
        ]
      };
    }

    return {
      ...dosen,
      classes: filteredClasses
    };
  });

  return {
    success: true,
    updated,
    classLabel,
    targetName: targetLecturer.name,
    transferredFrom
  };
};

export const removeDosenWaliClass = (lecturers, lecturerId, classId) =>
  lecturers.map((dosen) => {
    if (Number(dosen.id) !== Number(lecturerId)) return dosen;
    return {
      ...dosen,
      classes: (dosen.classes || []).filter((c) => c.id !== classId)
    };
  });

export const exportDosenWaliToExcel = (lecturers = [], { selectedTahun, selectedProdi }) => {
  const headers = ['Nama Dosen', 'NIP', 'Prodi', 'Kompetensi', 'Kelas Wali Aktif', 'Kelas Selesai 2026', 'Status'];

  const rows = lecturers.map((dosen) => {
    const scoped =
      selectedProdi === 'Semua Prodi'
        ? dosen.classes || []
        : (dosen.classes || []).filter((c) => isSameProdi(c.prodi, selectedProdi));

    const prodis = getLecturerAssignedProdis(dosen, scoped);
    const activeLabels = scoped.filter((c) => !c.finished2026).map((c) => c.label);
    const finishedLabels = scoped.filter((c) => c.finished2026).map((c) => c.label);
    const status = getLecturerStatusInfo(dosen, scoped);

    return [
      dosen.name,
      dosen.nip,
      prodis.length > 0 ? prodis.join(', ') : '-',
      `${dosen.kompetensiCount} bidang`,
      activeLabels.length > 0 ? activeLabels.join(', ') : '-',
      finishedLabels.length > 0 ? finishedLabels.join(', ') : '-',
      status.label
    ];
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = [
    { wch: 36 },
    { wch: 14 },
    { wch: 34 },
    { wch: 14 },
    { wch: 44 },
    { wch: 34 },
    { wch: 20 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pemetaan Dosen Wali');

  const safeProdi = String(selectedProdi || 'Semua_Prodi').replace(/\s+/g, '_');
  const safeTahun = String(selectedTahun || '2026-2027').replace('/', '-');
  XLSX.writeFile(wb, `Pemetaan_Dosen_Wali_${safeProdi}_${safeTahun}.xlsx`);
};

export const downloadDosenWaliTemplate = () => {
  const rows = [
    ['NIP', 'Nama Dosen', 'Prodi', 'Angkatan', 'Kelas'],
    ['114088', 'Nadya Satya Handayani, M.Kom.', 'Teknik Informatika', '2026', 'A'],
    ['117078', 'Sri Rahayu, S.Pd., M.Ed.', 'Rekayasa Keamanan Siber', '2026', 'B']
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 14 },
    { wch: 36 },
    { wch: 32 },
    { wch: 12 },
    { wch: 14 }
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pemetaan Dosen Wali');
  XLSX.writeFile(wb, 'Templat_Pemetaan_Dosen_Wali.xlsx');
};

const resolveProdiName = (rawProdi) => {
  const clean = String(rawProdi || '').trim();
  if (!clean) return null;
  const byFullOption = WALI_PRODI_OPTIONS.find(
    (p) => p.name.toLowerCase() === clean.toLowerCase()
  );
  if (byFullOption) return byFullOption.name;
  const byCode = WALI_PRODI_OPTIONS.find(
    (p) => p.code.toLowerCase() === clean.toLowerCase()
  );
  if (byCode) return byCode.name;
  const byNormalized = WALI_PRODI_OPTIONS.find((p) => isSameProdi(p.name, clean));
  if (byNormalized) return byNormalized.name;
  const byKnownShort = Object.keys(PRODI_CODE_MAP).find(
    (k) => k.toLowerCase() === clean.toLowerCase()
  );
  if (byKnownShort) return byKnownShort;
  return null;
};

export const parseDosenWaliExcelFile = (file, existingLecturers = []) =>
  new Promise((resolve) => {
    if (!file) {
      resolve({
        success: false,
        errors: [{ row: 1, reason: 'Berkas belum dipilih.' }]
      });
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls')) {
      resolve({
        success: false,
        errors: [{ row: 1, reason: 'Format file harus .xlsx atau .xls.' }]
      });
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          resolve({
            success: false,
            errors: [{ row: 1, reason: 'File Excel tidak memiliki sheet.' }]
          });
          return;
        }

        const ws = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (!rows || rows.length < 2) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason: 'File Excel kosong atau tidak memiliki baris data.'
              }
            ]
          });
          return;
        }

        const headers = rows[0].map((h) =>
          h ? String(h).trim().toLowerCase() : ''
        );
        const nipIdx = headers.findIndex((h) => h.includes('nip'));
        const namaIdx = headers.findIndex(
          (h) => h.includes('nama') || h.includes('dosen')
        );
        const prodiIdx = headers.findIndex((h) => h.includes('prodi'));
        const angkatanIdx = headers.findIndex((h) => h.includes('angkatan'));
        const kelasIdx = headers.findIndex(
          (h) => h === 'kelas' || h.includes('kelas')
        );

        if (
          (nipIdx === -1 && namaIdx === -1) ||
          prodiIdx === -1 ||
          angkatanIdx === -1 ||
          kelasIdx === -1
        ) {
          resolve({
            success: false,
            errors: [
              {
                row: 1,
                reason:
                  'Format kolom tidak sesuai. Gunakan kolom: NIP (atau Nama Dosen), Prodi, Angkatan, Kelas.'
              }
            ]
          });
          return;
        }

        const validAssignments = [];
        const duplicateRows = [];
        const errors = [];
        const fileSeenKeys = new Set();

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (
            !row ||
            row.length === 0 ||
            row.every(
              (cell) => cell === undefined || cell === null || String(cell).trim() === ''
            )
          ) {
            continue;
          }

          const rowNum = i + 1;
          const rawNip =
            nipIdx !== -1 && row[nipIdx] !== undefined
              ? String(row[nipIdx]).trim()
              : '';
          const rawNama =
            namaIdx !== -1 && row[namaIdx] !== undefined
              ? String(row[namaIdx]).trim()
              : '';
          const rawProdi =
            row[prodiIdx] !== undefined ? String(row[prodiIdx]).trim() : '';
          const rawAngkatan =
            row[angkatanIdx] !== undefined ? String(row[angkatanIdx]).trim() : '';
          const rawKelas =
            row[kelasIdx] !== undefined ? String(row[kelasIdx]).trim() : '';

          const matchedLecturer = existingLecturers.find(
            (d) =>
              (rawNip && String(d.nip).trim() === rawNip) ||
              (rawNama && d.name.toLowerCase() === rawNama.toLowerCase())
          );

          if (!matchedLecturer) {
            errors.push({
              row: rowNum,
              reason: `Dosen dengan NIP "${rawNip || '-'}" / Nama "${rawNama || '-'}" tidak ditemukan.`
            });
            continue;
          }

          const resolvedProdi = resolveProdiName(rawProdi);
          if (!resolvedProdi) {
            errors.push({
              row: rowNum,
              reason: `Prodi "${rawProdi}" tidak dikenali.`
            });
            continue;
          }

          if (!/^\d{4}$/.test(rawAngkatan)) {
            errors.push({
              row: rowNum,
              reason: `Angkatan "${rawAngkatan}" harus berupa 4 digit tahun (contoh: 2026).`
            });
            continue;
          }

          if (!rawKelas) {
            errors.push({
              row: rowNum,
              reason: 'Kolom Kelas wajib diisi (contoh: A, B, B Malam).'
            });
            continue;
          }

          const prodiCode = PRODI_CODE_MAP[resolvedProdi];
          const classId = `${prodiCode}-${rawAngkatan}-${rawKelas.replace(/\s+/g, '-')}`;
          const classLabel = `${prodiCode} ${rawAngkatan} • Kelas ${rawKelas}`;
          const dedupeKey = `${matchedLecturer.id}||${classId}`;

          if (fileSeenKeys.has(dedupeKey)) {
            duplicateRows.push({
              lecturerName: matchedLecturer.name,
              prodi: resolvedProdi,
              classLabel,
              reason: 'Duplikat di dalam file'
            });
            continue;
          }
          fileSeenKeys.add(dedupeKey);

          const alreadyAssigned = (matchedLecturer.classes || []).some(
            (c) => c.id === classId && !c.finished2026
          );
          if (alreadyAssigned) {
            duplicateRows.push({
              lecturerName: matchedLecturer.name,
              prodi: resolvedProdi,
              classLabel,
              reason: 'Sudah diampu dosen terkait'
            });
            continue;
          }

          validAssignments.push({
            lecturerId: matchedLecturer.id,
            lecturerName: matchedLecturer.name,
            nip: matchedLecturer.nip,
            prodi: resolvedProdi,
            angkatan: rawAngkatan,
            kelas: rawKelas,
            classLabel
          });
        }

        if (errors.length > 0) {
          resolve({ success: false, errors });
          return;
        }

        if (validAssignments.length === 0 && duplicateRows.length === 0) {
          resolve({
            success: false,
            errors: [{ row: 2, reason: 'Tidak ada baris data yang dapat diimpor.' }]
          });
          return;
        }

        resolve({
          success: true,
          validAssignments,
          duplicateRows
        });
      } catch {
        resolve({
          success: false,
          errors: [
            {
              row: 1,
              reason: 'Gagal membaca file Excel. Pastikan format .xlsx/.xls valid.'
            }
          ]
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: [{ row: 1, reason: 'Terjadi kesalahan saat membaca file.' }]
      });
    };

    reader.readAsArrayBuffer(file);
  });

