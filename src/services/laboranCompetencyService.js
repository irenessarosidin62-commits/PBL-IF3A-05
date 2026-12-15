import { apiRequest } from './apiClient';

const LABORAN_OPTS = { roleLabel: 'Laboran' };

export const isCourseInSemester = (course, semester) => {
  const semNum = Number(course.semester);
  return semester === 'Ganjil' ? semNum % 2 !== 0 : semNum % 2 === 0;
};

export const fetchLaboranCompetencyPeriod = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
} = {}) => {
  const params = new URLSearchParams({ academicYear, semester });
  const data = await apiRequest(
    `/api/laboran/competencies?${params.toString()}`,
    {},
    LABORAN_OPTS
  );
  return {
    prodis: data.prodis || [],
    coursesByProdi: data.coursesByProdi || {},
    skippedProdis: data.skippedProdis || {},
    submittedAt: data.submittedAt || null,
    deadlineInfo: data.deadlineInfo || null,
  };
};

export const saveDraftLaboranCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  coursesByProdi,
  skippedProdis,
}) => {
  return apiRequest(
    '/api/laboran/competencies/draft',
    {
      method: 'PUT',
      body: JSON.stringify({
        academicYear,
        semester,
        coursesByProdi,
        skippedProdis,
      }),
    },
    LABORAN_OPTS
  );
};

export const submitLaboranCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  prodis,
  coursesByProdi,
  skippedProdis,
}) => {
  return apiRequest(
    '/api/laboran/competencies/submit',
    {
      method: 'POST',
      body: JSON.stringify({
        academicYear,
        semester,
        prodis,
        coursesByProdi,
        skippedProdis,
      }),
    },
    LABORAN_OPTS
  );
};
