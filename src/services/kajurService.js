import { apiRequest } from './apiClient';

const KAJUR_OPTS = { roleLabel: 'Kajur' };

export const fetchKajurAnalisisGap = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
} = {}) => {
  const params = new URLSearchParams({ academicYear, semester });
  const data = await apiRequest(
    `/api/kajur/analisis-gap?${params.toString()}`,
    {},
    KAJUR_OPTS
  );
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    academicYear: data.academicYear || academicYear,
    semester: data.semester || semester,
    lecturers: data.lecturers || [],
    rooms: data.rooms || [],
    courses: data.courses || [],
  };
};

export const saveKajurAnalisisGapDecision = async ({
  courseId,
  academicYear = '2026/2027',
  semester = 'Ganjil',
  status,
  alasanPenolakan = '',
  catatan = '',
  jenisRekomendasi = '',
  keteranganRekomendasi = '',
  assignedLecturers = [],
}) => {
  const data = await apiRequest(
    '/api/kajur/analisis-gap/decision',
    {
      method: 'PUT',
      body: JSON.stringify({
        courseId,
        academicYear,
        semester,
        status,
        alasanPenolakan,
        catatan,
        jenisRekomendasi,
        keteranganRekomendasi,
        assignedLecturers,
      }),
    },
    KAJUR_OPTS
  );
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    academicYear: data.academicYear || academicYear,
    semester: data.semester || semester,
    lecturers: data.lecturers || [],
    rooms: data.rooms || [],
    courses: data.courses || [],
  };
};
