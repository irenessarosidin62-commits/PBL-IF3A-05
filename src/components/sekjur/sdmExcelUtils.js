import * as XLSX from 'xlsx';

const SHEET_PRODI = 'Prodi dan KPS';
const SHEET_TU = 'Tenaga Administrasi (TU)';

const findHeaderIndex = (headers, candidates) =>
  headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

const isBlankRow = (row) =>
  !row ||
  row.length === 0 ||
  row.every((cell) => cell === undefined || cell === null || String(cell).trim() === '');

const normalizeTuKey = (penempatan, nama) =>
  `${String(penempatan).trim().toLowerCase()}||${String(nama).trim().toLowerCase()}`;

export const exportSdmToExcel = (prodiList = [], tuList = []) => {
  const prodiHeaders = ['Kode', 'Program Studi', 'KPS'];
  const prodiRows = prodiList.map((item) => [
    item.kode || '',
    item.nama || '',
    item.kps || ''
  ]);

  const tuHeaders = ['Penempatan', 'Nama', 'Status'];
  const tuRows = tuList.map((item) => [
    item.penempatan || '',
    item.nama || '',
    item.status || 'Aktif'
  ]);

  const wsProdi = XLSX.utils.aoa_to_sheet([prodiHeaders, ...prodiRows]);
  wsProdi['!cols'] = [{ wch: 12 }, { wch: 36 }, { wch: 38 }];

  const wsTu = XLSX.utils.aoa_to_sheet([tuHeaders, ...tuRows]);
  wsTu['!cols'] = [{ wch: 24 }, { wch: 30 }, { wch: 14 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsProdi, SHEET_PRODI);
  XLSX.utils.book_append_sheet(wb, wsTu, SHEET_TU);

  XLSX.writeFile(wb, 'Data_SDM_Jurusan.xlsx');
};

export const downloadSdmImportTemplate = () => {
  const prodiSheet = XLSX.utils.aoa_to_sheet([
    ['Kode', 'Program Studi', 'KPS'],
    ['RKS', 'Rekayasa Keamanan Siber', 'Dr. Budi Santoso, M.Kom.']
  ]);
  prodiSheet['!cols'] = [{ wch: 12 }, { wch: 36 }, { wch: 34 }];

  const tuSheet = XLSX.utils.aoa_to_sheet([
    ['Penempatan', 'Nama', 'Status'],
    ['TU Prodi TKO', 'Irenessa Rosidin', 'Aktif']
  ]);
  tuSheet['!cols'] = [{ wch: 24 }, { wch: 28 }, { wch: 14 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, prodiSheet, SHEET_PRODI);
  XLSX.utils.book_append_sheet(wb, tuSheet, SHEET_TU);

  XLSX.writeFile(wb, 'Templat_Import_SDM_Jurusan.xlsx');
};

const parseProdiSheet = (rows, existingProdiList, sheetLabel) => {
  const headers = rows[0].map((h) => (h ? String(h).trim().toLowerCase() : ''));
  const kodeIdx = findHeaderIndex(headers, ['kode']);
  const namaIdx = findHeaderIndex(headers, ['program studi', 'prodi', 'nama prodi']);
  const kpsIdx = findHeaderIndex(headers, ['kps', 'ketua program studi']);

  if (kodeIdx === -1 || namaIdx === -1) {
    return {
      validRows: [],
      duplicateRows: [],
      errors: [
        {
          sheet: sheetLabel,
          row: 1,
          reason: 'Kolom wajib Prodi tidak ditemukan. Pastikan ada kolom: Kode, Program Studi, KPS.'
        }
      ]
    };
  }

  const existingCodes = new Set(
    existingProdiList.map((p) => String(p.kode).trim().toUpperCase())
  );
  const fileCodes = new Set();
  const validRows = [];
  const duplicateRows = [];
  const errors = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (isBlankRow(row)) continue;

    const rowNum = i + 1;
    const rawKode = row[kodeIdx] !== undefined ? String(row[kodeIdx]).trim().toUpperCase() : '';
    const rawNama = row[namaIdx] !== undefined ? String(row[namaIdx]).trim() : '';
    const rawKps =
      kpsIdx !== -1 && row[kpsIdx] !== undefined ? String(row[kpsIdx]).trim() : '';

    if (!rawKode) {
      errors.push({ sheet: sheetLabel, row: rowNum, reason: 'Kode prodi wajib diisi.' });
      continue;
    }

    if (!rawNama) {
      errors.push({ sheet: sheetLabel, row: rowNum, reason: 'Nama program studi wajib diisi.' });
      continue;
    }

    if (fileCodes.has(rawKode)) {
      duplicateRows.push({
        kode: rawKode,
        nama: rawNama,
        kps: rawKps || 'Belum ditetapkan',
        reason: `Duplikat kode "${rawKode}" di dalam file`
      });
      continue;
    }

    fileCodes.add(rawKode);

    if (existingCodes.has(rawKode)) {
      duplicateRows.push({
        kode: rawKode,
        nama: rawNama,
        kps: rawKps || 'Belum ditetapkan',
        reason: `Kode "${rawKode}" sudah ada di sistem`
      });
      continue;
    }

    validRows.push({
      kode: rawKode,
      nama: rawNama,
      kps: rawKps || 'Belum ditetapkan'
    });
  }

  return { validRows, duplicateRows, errors };
};

const parseTuSheet = (rows, existingTuList, sheetLabel) => {
  const headers = rows[0].map((h) => (h ? String(h).trim().toLowerCase() : ''));
  const penempatanIdx = findHeaderIndex(headers, ['penempatan', 'unit', 'prodi']);
  const namaIdx = findHeaderIndex(headers, ['nama', 'nama tu']);
  const statusIdx = findHeaderIndex(headers, ['status']);

  if (penempatanIdx === -1 || namaIdx === -1) {
    return {
      validRows: [],
      duplicateRows: [],
      errors: [
        {
          sheet: sheetLabel,
          row: 1,
          reason: 'Kolom wajib TU tidak ditemukan. Pastikan ada kolom: Penempatan, Nama, Status.'
        }
      ]
    };
  }

  const existingKeys = new Set(
    existingTuList.map((t) => normalizeTuKey(t.penempatan, t.nama))
  );
  const fileKeys = new Set();
  const validRows = [];
  const duplicateRows = [];
  const errors = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (isBlankRow(row)) continue;

    const rowNum = i + 1;
    const rawPenempatan =
      row[penempatanIdx] !== undefined ? String(row[penempatanIdx]).trim() : '';
    const rawNama = row[namaIdx] !== undefined ? String(row[namaIdx]).trim() : '';
    const rawStatus =
      statusIdx !== -1 && row[statusIdx] !== undefined
        ? String(row[statusIdx]).trim()
        : 'Aktif';

    if (!rawPenempatan) {
      errors.push({ sheet: sheetLabel, row: rowNum, reason: 'Penempatan TU wajib diisi.' });
      continue;
    }

    if (!rawNama) {
      errors.push({ sheet: sheetLabel, row: rowNum, reason: 'Nama TU wajib diisi.' });
      continue;
    }

    let normalizedStatus = 'Aktif';
    if (rawStatus) {
      const low = rawStatus.toLowerCase();
      if (low === 'aktif') {
        normalizedStatus = 'Aktif';
      } else if (low === 'nonaktif' || low === 'non-aktif' || low === 'tidak aktif') {
        normalizedStatus = 'Nonaktif';
      } else {
        errors.push({
          sheet: sheetLabel,
          row: rowNum,
          reason: `Status "${rawStatus}" tidak valid. Gunakan "Aktif" atau "Nonaktif".`
        });
        continue;
      }
    }

    const key = normalizeTuKey(rawPenempatan, rawNama);
    if (fileKeys.has(key)) {
      duplicateRows.push({
        penempatan: rawPenempatan,
        nama: rawNama,
        status: normalizedStatus,
        reason: 'Duplikat di dalam file'
      });
      continue;
    }

    fileKeys.add(key);

    if (existingKeys.has(key)) {
      duplicateRows.push({
        penempatan: rawPenempatan,
        nama: rawNama,
        status: normalizedStatus,
        reason: 'Sudah ada di sistem'
      });
      continue;
    }

    validRows.push({
      penempatan: rawPenempatan,
      nama: rawNama,
      status: normalizedStatus
    });
  }

  return { validRows, duplicateRows, errors };
};

export const parseSdmExcelFile = (file, existingProdiList = [], existingTuList = []) =>
  new Promise((resolve) => {
    if (!file) {
      resolve({
        success: false,
        errors: [{ sheet: '-', row: 1, reason: 'Berkas belum dipilih.' }]
      });
      return;
    }

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.xlsx') && !lowerName.endsWith('.xls')) {
      resolve({
        success: false,
        errors: [{ sheet: '-', row: 1, reason: 'Format file harus .xlsx atau .xls.' }]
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
            errors: [{ sheet: '-', row: 1, reason: 'File Excel tidak memiliki sheet.' }]
          });
          return;
        }

        const prodiValid = [];
        const prodiDuplicates = [];
        const tuValid = [];
        const tuDuplicates = [];
        const allErrors = [];
        let recognizedSheets = 0;

        workbook.SheetNames.forEach((sheetName) => {
          const ws = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
          if (!rows || rows.length === 0 || isBlankRow(rows[0])) return;

          const headers = rows[0].map((h) => (h ? String(h).trim().toLowerCase() : ''));
          const lowerSheet = sheetName.toLowerCase();

          const looksLikeProdi =
            lowerSheet.includes('prodi') ||
            lowerSheet.includes('kps') ||
            (headers.some((h) => h.includes('kode')) &&
              headers.some((h) => h.includes('program studi') || h.includes('prodi')));

          const looksLikeTu =
            lowerSheet.includes('tu') ||
            lowerSheet.includes('administrasi') ||
            headers.some((h) => h.includes('penempatan'));

          if (looksLikeProdi) {
            recognizedSheets += 1;
            const res = parseProdiSheet(rows, existingProdiList, sheetName);
            prodiValid.push(...res.validRows);
            prodiDuplicates.push(...res.duplicateRows);
            allErrors.push(...res.errors);
          } else if (looksLikeTu) {
            recognizedSheets += 1;
            const res = parseTuSheet(rows, existingTuList, sheetName);
            tuValid.push(...res.validRows);
            tuDuplicates.push(...res.duplicateRows);
            allErrors.push(...res.errors);
          }
        });

        if (recognizedSheets === 0) {
          resolve({
            success: false,
            errors: [
              {
                sheet: workbook.SheetNames[0],
                row: 1,
                reason:
                  'Struktur kolom Excel tidak dikenali. Gunakan sheet "Prodi dan KPS" (Kode, Program Studi, KPS) dan/atau "Tenaga Administrasi (TU)" (Penempatan, Nama, Status).'
              }
            ]
          });
          return;
        }

        if (allErrors.length > 0) {
          resolve({
            success: false,
            errors: allErrors
          });
          return;
        }

        const totalDataRows =
          prodiValid.length + prodiDuplicates.length + tuValid.length + tuDuplicates.length;

        if (totalDataRows === 0) {
          resolve({
            success: false,
            errors: [
              {
                sheet: workbook.SheetNames[0],
                row: 2,
                reason: 'Tidak ada baris data yang dapat diimpor di dalam file.'
              }
            ]
          });
          return;
        }

        resolve({
          success: true,
          prodiValid,
          prodiDuplicates,
          tuValid,
          tuDuplicates
        });
      } catch {
        resolve({
          success: false,
          errors: [
            {
              sheet: '-',
              row: 1,
              reason: 'Gagal membaca berkas Excel. Pastikan file .xlsx atau .xls tidak rusak.'
            }
          ]
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        errors: [{ sheet: '-', row: 1, reason: 'Terjadi kesalahan saat membaca file.' }]
      });
    };

    reader.readAsArrayBuffer(file);
  });
