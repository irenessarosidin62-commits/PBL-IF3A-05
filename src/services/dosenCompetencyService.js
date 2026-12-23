import { apiRequest } from './apiClient';

const DOSEN_OPTS = { roleLabel: 'Dosen' };

export const isCourseInSemester = (course, semester) => {
  const semNum = Number(course.semester);
  return semester === 'Ganjil' ? semNum % 2 !== 0 : semNum % 2 === 0;
};

export const fetchDosenCompetencyPeriod = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
} = {}) => {
  const params = new URLSearchParams({ academicYear, semester });
  const data = await apiRequest(
    `/api/dosen/competencies?${params.toString()}`,
    {},
    DOSEN_OPTS
  );
  return {
    dosenProfile: data.dosenProfile || null,
    prodis: data.prodis || [],
    coursesByProdi: data.coursesByProdi || {},
    skippedProdis: data.skippedProdis || {},
    waliScores: data.waliScores || {},
    submittedAt: data.submittedAt || null,
    deadlineInfo: data.deadlineInfo || null,
  };
};

export const saveDraftDosenCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  coursesByProdi,
  skippedProdis,
  waliScores,
}) => {
  return apiRequest(
    '/api/dosen/competencies/draft',
    {
      method: 'PUT',
      body: JSON.stringify({
        academicYear,
        semester,
        coursesByProdi,
        skippedProdis,
        waliScores,
      }),
    },
    DOSEN_OPTS
  );
};

export const submitDosenCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  coursesByProdi,
  skippedProdis,
  waliScores,
}) => {
  return apiRequest(
    '/api/dosen/competencies/submit',
    {
      method: 'POST',
      body: JSON.stringify({
        academicYear,
        semester,
        coursesByProdi,
        skippedProdis,
        waliScores,
      }),
    },
    DOSEN_OPTS
  );
};
