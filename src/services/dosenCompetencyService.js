import { apiRequest } from './apiClient';
import { isCourseAllowedForProdiAndSemester } from '../constants/laboranCompetencyConstants';

const DOSEN_OPTS = { roleLabel: 'Dosen' };

export const isCourseInSemester = (course, semester, prodiName = '') => {
  if (prodiName) {
    return isCourseAllowedForProdiAndSemester(prodiName, course?.semester, semester);
  }
  const semNum = Number(course?.semester);
  return semester === 'Ganjil' ? semNum % 2 !== 0 : semNum % 2 === 0;
};

export const fetchDosenCompetencyPeriod = async ({
  academicYear,
  semester,
} = {}) => {
  const params = new URLSearchParams();
  if (academicYear) params.set('academicYear', academicYear);
  if (semester) params.set('semester', semester);
  const queryStr = params.toString();

  const data = await apiRequest(
    `/api/dosen/competencies${queryStr ? `?${queryStr}` : ''}`,
    {},
    DOSEN_OPTS
  );
  return {
    activePeriod: data.activePeriod || { academicYear: '2026/2027', semester: 'Ganjil' },
    dosenProfile: data.dosenProfile || null,
    prodis: data.prodis || [],
    coursesByProdi: data.coursesByProdi || {},
    skippedProdis: data.skippedProdis || {},
    visitedProdis: data.visitedProdis || {},
    waliScores: data.waliScores || {},
    submittedAt: data.submittedAt || null,
    deadlineInfo: data.deadlineInfo || null,
    previousPeriodInfo: data.previousPeriodInfo || { hasData: false },
  };
};

export const applyPreviousDosenCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
}) => {
  return apiRequest(
    '/api/dosen/competencies/use-previous',
    {
      method: 'POST',
      body: JSON.stringify({ academicYear, semester }),
    },
    DOSEN_OPTS
  );
};

export const saveDraftDosenCompetencies = async ({
  academicYear = '2026/2027',
  semester = 'Ganjil',
  coursesByProdi,
  visitedProdis,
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
        visitedProdis,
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
  visitedProdis,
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
        visitedProdis,
        waliScores,
      }),
    },
    DOSEN_OPTS
  );
};
