import { apiRequest } from './apiClient';
import { isCourseAllowedForProdiAndSemester } from '../constants/laboranCompetencyConstants';

const LABORAN_OPTS = { roleLabel: 'Laboran' };

export const isCourseInSemester = (course, semester, prodiName = '') => {
  if (prodiName) {
    return isCourseAllowedForProdiAndSemester(prodiName, course?.semester, semester);
  }
  const semNum = Number(course?.semester);
  return semester === 'Ganjil' ? semNum % 2 !== 0 : semNum % 2 === 0;
};

export const fetchLaboranCompetencyPeriod = async ({
  academicYear,
  semester,
} = {}) => {
  const params = new URLSearchParams();
  if (academicYear) params.set('academicYear', academicYear);
  if (semester) params.set('semester', semester);
  const queryStr = params.toString();

  const data = await apiRequest(
    `/api/laboran/competencies${queryStr ? `?${queryStr}` : ''}`,
    {},
    LABORAN_OPTS
  );
  return {
    activePeriod: data.activePeriod || { academicYear: '2026/2027', semester: 'Ganjil' },
    prodis: data.prodis || [],
    coursesByProdi: data.coursesByProdi || {},
    skippedProdis: data.skippedProdis || {},
    visitedProdis: data.visitedProdis || {},
    submittedAt: data.submittedAt || null,
    deadlineInfo: data.deadlineInfo || null,
    previousPeriodInfo: data.previousPeriodInfo || { hasData: false },
  };
};

export const applyPreviousLaboranCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
}) => {
  return apiRequest(
    '/api/laboran/competencies/use-previous',
    {
      method: 'POST',
      body: JSON.stringify({ academicYear, semester }),
    },
    LABORAN_OPTS
  );
};

export const saveDraftLaboranCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  coursesByProdi,
  visitedProdis,
}) => {
  return apiRequest(
    '/api/laboran/competencies/draft',
    {
      method: 'PUT',
      body: JSON.stringify({
        academicYear,
        semester,
        coursesByProdi,
        visitedProdis,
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
  visitedProdis,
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
        visitedProdis,
      }),
    },
    LABORAN_OPTS
  );
};
