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
