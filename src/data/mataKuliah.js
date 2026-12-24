// Single source of truth data mata kuliah resmi Teknik Informatika
// Digunakan oleh halaman Tata Usaha (TU), Laboran, dan Kurikulum KPS
import { TI_ALL_COURSES } from '../constants/tiCoursesCatalog';

export const MATA_KULIAH = TI_ALL_COURSES.map((c, idx) => ({
  id: `ti-${idx + 1}`,
  code: c.code,
  name: c.name,
  semester: c.semester,
  sks: c.sks,
  teori: c.teori,
  praktik: c.praktik,
  kurikulum: 'Kurikulum 2026',
  tahunAjaran: ['2025/2026', '2026/2027'],
  prodi: c.prodi,
  deskripsi: c.description,
  sortOrder: idx + 1,
}));

const normalizeProdiName = (prodi) =>
  prodi === 'Teknik Informatika' ? 'D3 Teknik Informatika' : prodi;

// Helper untuk filter mata kuliah berdasarkan Tahun ajaran, Semester, dan Kurikulum
export const getFilteredMataKuliah = ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  curriculum = 'Kurikulum 2026',
  prodi = 'D3 Teknik Informatika'
} = {}) => {
  const targetProdi = normalizeProdiName(prodi);
  return MATA_KULIAH.filter((mk) => {
    // Kurikulum matching
    if (curriculum && mk.kurikulum !== curriculum) {
      return false;
    }

    // Prodi matching
    if (targetProdi && targetProdi !== 'Semua Prodi' && mk.prodi !== targetProdi) {
      return false;
    }

    // Tahun ajaran matching
    if (academicYear && mk.tahunAjaran && !mk.tahunAjaran.includes(academicYear)) {
      return false;
    }

    // Semester matching:
    // Ganjil: semester 1, 3, 5, 7
    // Genap: semester 2, 4, 6, 8
    const isOddSemester = Number(mk.semester) % 2 !== 0;
    if (semester === 'Ganjil' && !isOddSemester) {
      return false;
    }
    if (semester === 'Genap' && isOddSemester) {
      return false;
    }

    return true;
  });
};
