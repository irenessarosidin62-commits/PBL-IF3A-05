import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, AlertCircle, Loader2 } from 'lucide-react';
import TuLayout from '../../components/tu/TuLayout';
import AdvisorImportDialog from '../../components/tu/AdvisorImportDialog';
import Toast from '../../components/common/Toast';
import DatePicker from '../../components/common/DatePicker';
import DeskripsiMataKuliahPopup from '../../components/common/DeskripsiMataKuliahPopup';
import { useAuth } from '../../context/AuthContext';
import {
  ACADEMIC_YEARS,
  SEMESTERS,
  CURRICULUMS,
  ADVISOR_ASPECTS,
  extractJurusanFromUnit,
  getProdiByJurusan
} from '../../constants/competencyConstants';
import { createForm, updateForm, fetchKpsCoursesForForm } from '../../services/competencyService';

// Custom dropdown for Tahun Ajaran, Semester, Kurikulum
const FilterDropdown = ({ label, placeholder, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full min-w-0" ref={ref}>
      <label className="block text-[12px] font-semibold text-ink mb-1.5">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-[44px] bg-white border rounded-[10px] px-3.5 flex items-center justify-between text-[13px] font-semibold text-ink transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-royal-blue/30 ${
          isOpen ? 'border-royal-blue' : 'border-line'
        }`}
        aria-expanded={isOpen}
      >
        <span className={value ? 'text-ink truncate' : 'text-slate/60 truncate'}>
          {value || placeholder}
        </span>
        {isOpen ? (
          <ChevronUp size={16} className="text-ink shrink-0 ml-1.5" />
        ) : (
          <ChevronDown size={16} className="text-slate shrink-0 ml-1.5" />
        )}
      </button>

      {isOpen && (
        <div
          className="absolute left-0 mt-1.5 min-w-full w-max max-w-[320px] bg-white border border-line rounded-[12px] p-1.5 shadow-lg z-30 animate-fade-in space-y-1 max-h-72 overflow-y-auto"
          role="listbox"
        >
          {options.map((opt) => {
            const isSelected = value === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-[13px] rounded-[8px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-tint border border-royal-blue text-ink font-semibold'
                    : 'text-slate hover:text-ink hover:bg-slate/5 font-normal border border-transparent'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const CreateCompetencyFormPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const userJurusan = extractJurusanFromUnit(user?.unit);
  const prodiList = getProdiByJurusan(userJurusan);
  const defaultProdi = prodiList[0];

  // Form filter states
  const [prodi, setProdi] = useState(defaultProdi);
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [semester, setSemester] = useState('Ganjil');
  const [curriculum, setCurriculum] = useState('Kurikulum 2026');
  const [startDate, setStartDate] = useState('01/10/2026');
  const [endDate, setEndDate] = useState('30/10/2026');

  // Form generated courses state (loaded automatically from KPS curriculum data)
  const [editFormId, setEditFormId] = useState(null);
  const [isFormFormed, setIsFormFormed] = useState(true);
  const [generatedCourses, setGeneratedCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Section B Advisor Competency aspects (default fixed, can be updated via Excel import)
  const [advisorAspects, setAdvisorAspects] = useState(ADVISOR_ASPECTS);
  const [isAdvisorImportOpen, setIsAdvisorImportOpen] = useState(false);

  // Active popup course description (code of open popup, null if closed)
  const [activeCourseDesc, setActiveCourseDesc] = useState(null);

  // Accordion open state for Section B (key: aspect code, default all closed)
  const [openAccordions, setOpenAccordions] = useState({});

  // Toast
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const loadKpsCourses = useCallback(async ({ pr, year, sem, curr, fallbackCourses = null }) => {
    setIsLoadingCourses(true);
    try {
      const courses = await fetchKpsCoursesForForm({
        jurusan: userJurusan,
        prodi: pr,
        academicYear: year,
        semester: sem,
        curriculum: curr
      });
      if (courses.length === 0 && Array.isArray(fallbackCourses) && fallbackCourses.length > 0) {
        setGeneratedCourses(fallbackCourses);
      } else {
        setGeneratedCourses(courses);
      }
      setIsFormFormed(true);
      return courses;
    } catch (err) {
      if (Array.isArray(fallbackCourses)) {
        setGeneratedCourses(fallbackCourses);
      } else {
        showToast(err?.message || 'Gagal memuat mata kuliah KPS.', 'error');
      }
      return [];
    } finally {
      setIsLoadingCourses(false);
    }
  }, [userJurusan]);

  // Load courses on mount or when navigated with editForm
  useEffect(() => {
    if (location.state?.editForm) {
      const f = location.state.editForm;
      const nextProdi = f.prodi || defaultProdi;
      const nextYear = f.academicYear || '2026/2027';
      const nextSem = f.semester || 'Ganjil';
      const nextCurr = f.curriculum || 'Kurikulum 2026';
      setEditFormId(f.id || null);
      setProdi(nextProdi);
      setAcademicYear(nextYear);
      setSemester(nextSem);
      setCurriculum(nextCurr);
      setStartDate(f.startDate || '01/10/2026');
      setEndDate(f.endDate || '30/10/2026');
      loadKpsCourses({
        pr: nextProdi,
        year: nextYear,
        sem: nextSem,
        curr: nextCurr,
        fallbackCourses: f.courses || []
      });
    } else {
      loadKpsCourses({
        pr: defaultProdi,
        year: '2026/2027',
        sem: 'Ganjil',
        curr: 'Kurikulum 2026'
      });
    }
  }, [location.state, defaultProdi, loadKpsCourses]);

  const toggleAccordion = (code) => {
    setOpenAccordions((prev) => ({
      ...prev,
      [code]: !prev[code]
    }));
  };

  // Handle "Bentuk Form" click
  const handleGenerateForm = async () => {
    setValidationError('');
    setActiveCourseDesc(null);

    if (!academicYear) {
      setValidationError('Tahun ajaran wajib dipilih.');
      return;
    }
    if (!semester) {
      setValidationError('Semester wajib dipilih.');
      return;
    }
    if (!curriculum) {
      setValidationError('Kurikulum wajib dipilih.');
      return;
    }
    if (!startDate || !startDate.trim()) {
      setValidationError('Mulai pengisian wajib diisi.');
      return;
    }
    if (!endDate || !endDate.trim()) {
      setValidationError('Batas pengisian wajib diisi.');
      return;
    }

    // Date logic comparison dd/mm/yyyy
    const parseDate = (dStr) => {
      const parts = dStr.split(/[/.-]/);
      if (parts.length === 3) {
        return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
      }
      return new Date(dStr);
    };

    const sDate = parseDate(startDate);
    const eDate = parseDate(endDate);

    if (isNaN(sDate.getTime()) || isNaN(eDate.getTime())) {
      setValidationError('Format tanggal tidak valid. Gunakan format dd/mm/yyyy.');
      return;
    }

    if (eDate < sDate) {
      setValidationError('Batas pengisian tidak boleh lebih awal dari mulai pengisian.');
      return;
    }

    // Ambil mata kuliah dari data kurikulum yang dikelola KPS di backend
    const courses = await loadKpsCourses({
      pr: prodi,
      year: academicYear,
      sem: semester,
      curr: curriculum
    });

    if (courses.length > 0) {
      showToast(`Form berhasil dibentuk dari data kurikulum KPS ${prodi} semester ${semester.toLowerCase()}.`);
    } else {
      showToast(`Tidak ada mata kuliah KPS untuk prodi ${prodi} (${curriculum} semester ${semester.toLowerCase()}).`, 'warning');
    }
  };

  // Handle "Simpan draf" click
  const handleSaveDraft = async () => {
    setValidationError('');

    if (!isFormFormed || generatedCourses.length === 0) {
      setValidationError('Pilih program studi, periode, dan kurikulum, lalu tekan Bentuk Form terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        jurusan: userJurusan,
        prodi,
        academicYear,
        semester,
        curriculum,
        startDate,
        endDate,
        courses: generatedCourses
      };
      if (editFormId) {
        await updateForm(editFormId, payload);
      } else {
        await createForm(payload);
      }
      showToast('Formulir kompetensi berhasil disimpan sebagai draf.');
      setTimeout(() => {
        navigate('/tu');
      }, 500);
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan draf.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <TuLayout>
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-[26px] sm:text-[28px] font-bold text-navy leading-tight">
          Buat Form Kompetensi
        </h2>
        <p className="text-[14px] sm:text-[15px] text-slate mt-1 font-normal">
          Pilih program studi, periode, dan kurikulum pada Jurusan <span className="font-semibold text-ink">{userJurusan}</span> untuk membentuk form dari mata kuliah KPS.
        </p>
      </div>

      {/* Validation alert if any */}
      {validationError && (
        <div className="mb-5 p-3.5 bg-danger/10 border border-danger/30 rounded-[10px] text-danger text-[13px] font-semibold flex items-center gap-2">
          <AlertCircle size={17} className="shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Filter Row: SATU BARIS FILTER & DATE TERSTRUKTUR GRID */}
      <div className="bg-white rounded-[14px] border border-line p-5 shadow-2xs mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.5fr_0.9fr_0.75fr_1.1fr_1fr_1fr_auto] items-end gap-3">
          {/* Program Studi */}
          <div className="w-full min-w-0">
            <FilterDropdown
              label="Program Studi"
              placeholder="Pilih program studi"
              options={prodiList}
              value={prodi}
              onChange={(val) => {
                setProdi(val);
                loadKpsCourses({ pr: val, year: academicYear, sem: semester, curr: curriculum });
              }}
            />
          </div>

          {/* Tahun ajaran */}
          <div className="w-full min-w-0">
            <FilterDropdown
              label="Tahun ajaran"
              placeholder="Pilih tahun ajaran"
              options={ACADEMIC_YEARS}
              value={academicYear}
              onChange={(val) => {
                setAcademicYear(val);
                loadKpsCourses({ pr: prodi, year: val, sem: semester, curr: curriculum });
              }}
            />
          </div>

          {/* Semester */}
          <div className="w-full min-w-0">
            <FilterDropdown
              label="Semester"
              placeholder="Pilih semester"
              options={SEMESTERS}
              value={semester}
              onChange={(val) => {
                setSemester(val);
                loadKpsCourses({ pr: prodi, year: academicYear, sem: val, curr: curriculum });
              }}
            />
          </div>

          {/* Kurikulum */}
          <div className="w-full min-w-0">
            <FilterDropdown
              label="Kurikulum"
              placeholder="Pilih kurikulum"
              options={CURRICULUMS}
              value={curriculum}
              onChange={(val) => {
                setCurriculum(val);
                loadKpsCourses({ pr: prodi, year: academicYear, sem: semester, curr: val });
              }}
            />
          </div>

          {/* Mulai pengisian */}
          <div className="w-full min-w-0">
            <label htmlFor="input-start-date" className="block text-[12px] font-semibold text-ink mb-1.5">
              Mulai pengisian
            </label>
            <DatePicker
              id="input-start-date"
              label="Mulai pengisian"
              value={startDate}
              onChange={(val) => {
                setStartDate(val);
                setValidationError('');
              }}
              placeholder="dd/mm/yyyy"
              align="left"
            />
          </div>

          {/* Batas pengisian */}
          <div className="w-full min-w-0">
            <label htmlFor="input-end-date" className="block text-[12px] font-semibold text-ink mb-1.5">
              Batas pengisian
            </label>
            <DatePicker
              id="input-end-date"
              label="Batas pengisian"
              value={endDate}
              onChange={(val) => {
                setEndDate(val);
                setValidationError('');
              }}
              placeholder="dd/mm/yyyy"
              align="right"
            />
          </div>

          {/* Tombol Bentuk Form */}
          <div className="w-full xl:w-auto shrink-0">
            <button
              type="button"
              onClick={handleGenerateForm}
              className="w-full xl:w-auto h-[44px] px-6 bg-royal-blue hover:bg-[#153eb5] active:scale-[0.98] text-white font-bold text-[14px] rounded-[10px] transition-all duration-200 cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-royal-blue whitespace-nowrap"
            >
              Bentuk Form
            </button>
          </div>
        </div>
      </div>

      {/* SECTION A: Kompetensi Dosen Pengajar */}
      <div className="bg-white rounded-[14px] border border-line p-6 shadow-2xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-line">
          <h3 className="text-[16px] font-bold text-navy">
            A. Kompetensi dosen pengajar
          </h3>
          <span className="text-[13px] text-slate font-medium">
            Dinilai per mata kuliah, skala 0–8
          </span>
        </div>

        {/* Empty State vs Formed Table */}
        {isLoadingCourses ? (
          <div className="py-12 px-4 flex flex-col items-center justify-center text-slate border border-dashed border-line rounded-[12px] bg-ice/40 my-2">
            <Loader2 size={24} className="animate-spin text-royal-blue mb-2" />
            <p className="text-[14px] font-medium">Memuat mata kuliah dari kurikulum KPS...</p>
          </div>
        ) : !isFormFormed ? (
          <div className="py-12 px-4 text-center text-slate border border-dashed border-line rounded-[12px] bg-ice/40 my-2">
            <p className="text-[14px] font-medium">
              Pilih periode dan kurikulum, lalu tekan Bentuk Form
            </p>
          </div>
        ) : generatedCourses.length === 0 ? (
          <div className="py-12 px-4 text-center text-slate border border-dashed border-line rounded-[12px] bg-ice/40 my-2">
            <p className="text-[14px] font-semibold text-navy">
              Tidak ada mata kuliah untuk periode dan kurikulum yang dipilih.
            </p>
            <p className="text-[12px] text-slate mt-1">
              Kurikulum 2026 saat ini memuat data mata kuliah untuk semester Ganjil (semester 1 dan 3).
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-line text-slate">
                  <th scope="col" className="py-3 px-4 text-[13px] font-bold text-left align-middle whitespace-nowrap">
                    Kode
                  </th>
                  <th scope="col" className="py-3 px-4 text-[13px] font-bold text-left align-middle">
                    Mata kuliah
                  </th>
                  <th scope="col" className="py-3 px-4 text-[13px] font-bold text-center align-middle whitespace-nowrap">
                    Semester
                  </th>
                  <th scope="col" className="py-3 px-4 text-[13px] font-bold text-center align-middle whitespace-nowrap">
                    SKS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {generatedCourses.map((c, idx) => {
                  const isNearBottom = idx >= generatedCourses.length - 2;
                  return (
                    <tr key={c.code} className="hover:bg-slate/5 transition-colors">
                      <td className="py-3.5 px-4 text-[14px] font-bold text-navy align-middle whitespace-nowrap">
                        {c.code}
                      </td>
                      <td className="py-3.5 px-4 text-[14px] font-semibold text-ink align-middle">
                        <div className="inline-flex items-center gap-2">
                          <span>{c.name}</span>
                          <DeskripsiMataKuliahPopup
                            course={c}
                            isOpen={activeCourseDesc === c.code}
                            onToggle={() =>
                              setActiveCourseDesc((prev) => (prev === c.code ? null : c.code))
                            }
                            onClose={() => setActiveCourseDesc(null)}
                            isNearBottom={isNearBottom}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[14px] text-slate text-center font-medium align-middle whitespace-nowrap">
                        {c.semester}
                      </td>
                      <td className="py-3.5 px-4 text-[14px] text-slate text-center font-medium align-middle whitespace-nowrap">
                        {c.sks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[13px] text-slate mt-4 font-normal">
          Daftar diambil otomatis dari data kurikulum yang dikelola KPS. Dosen mengisi nilai 0-8 untuk tiap mata kuliah.
        </p>
      </div>

      {/* SECTION B: Kompetensi Dosen Wali */}
      <div className="bg-white rounded-[14px] border border-line p-6 shadow-2xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-line">
          <div>
            <h3 className="text-[16px] font-bold text-navy">
              B. Kompetensi dosen wali
            </h3>
            <p className="text-[13px] text-slate mt-1 font-normal">
              Tidak per mata kuliah. Dosen memilih satu level (1–5) untuk tiap aspek.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAdvisorImportOpen(true)}
            className="h-[36px] px-4 bg-amber hover:bg-[#FFBA3D] active:scale-[0.98] text-amber-ink font-bold text-[13px] rounded-[8px] transition-all duration-200 cursor-pointer self-start sm:self-auto shrink-0 shadow-xs focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Import Excel
          </button>
        </div>

        {/* 6 Accordions */}
        <div className="space-y-3.5 mt-4">
          {advisorAspects.map((aspect) => {
            const isOpen = Boolean(openAccordions[aspect.code]);

            return (
              <div
                key={aspect.code}
                className="border border-line rounded-[12px] overflow-hidden bg-white transition-all"
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(aspect.code)}
                  className="w-full py-3.5 px-4 flex items-center justify-between text-left hover:bg-slate/5 transition-colors cursor-pointer focus:outline-none focus:bg-slate/5"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-md bg-tint text-royal-blue font-bold text-[13px] flex items-center justify-center shrink-0">
                      {aspect.code}
                    </span>
                    <span className="text-[14px] font-bold text-ink">
                      {aspect.title}
                    </span>
                    <span className="text-[12px] text-slate bg-disabled-bg px-2 py-0.5 rounded font-medium">
                      5 level
                    </span>
                  </div>

                  <ChevronDown
                    size={18}
                    className={`text-slate transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Accordion Body */}
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 border-t border-line/60 bg-white animate-accordion-down origin-top">
                    <ol className="space-y-2 mt-2 text-[13px] text-ink leading-relaxed">
                      {aspect.levels.map((lvl, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="font-bold text-slate w-4 shrink-0">
                            {idx + 1}.
                          </span>
                          <span className="font-normal text-ink">
                            {lvl}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 pb-6">
        <p className="text-[13px] text-slate font-medium text-center sm:text-left">
          Ganjil memuat semester 1, 3, 5, 7 dan Genap semester 2, 4, 6, 8.
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/tu')}
            className="h-[44px] px-6 border border-line rounded-[10px] text-ink font-semibold text-[14px] bg-white hover:bg-slate/5 active:scale-[0.98] transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-royal-blue"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSaveDraft}
            className="h-[44px] px-6 bg-royal-blue hover:bg-[#153eb5] active:scale-[0.98] text-white font-bold text-[14px] rounded-[10px] transition-all duration-200 cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-royal-blue disabled:opacity-60"
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan draf'}
          </button>
        </div>
      </div>

      {/* Import Excel Dialog for Section B (Kompetensi Dosen Wali) */}
      <AdvisorImportDialog
        isOpen={isAdvisorImportOpen}
        onClose={() => setIsAdvisorImportOpen(false)}
        onSuccess={(importedAspects, count) => {
          setAdvisorAspects(importedAspects);
          showToast(`${count} aspek kompetensi dosen wali berhasil diimpor.`);
        }}
      />

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </TuLayout>
  );
};

export default CreateCompetencyFormPage;
