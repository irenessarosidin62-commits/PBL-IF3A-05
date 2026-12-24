import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import CurriculumNavbar from '../../components/curriculum/CurriculumNavbar';
import CurriculumFilterBar from '../../components/curriculum/CurriculumFilterBar';
import CurriculumTable from '../../components/curriculum/CurriculumTable';
import CurriculumDetailDialog from '../../components/curriculum/CurriculumDetailDialog';
import CurriculumImportDialog from '../../components/curriculum/CurriculumImportDialog';
import CurriculumFormDialog from '../../components/curriculum/CurriculumFormDialog';
import CurriculumDeleteDialog from '../../components/curriculum/CurriculumDeleteDialog';
import Toast from '../../components/common/Toast';
import PageHeader from '../../components/common/PageHeader';
import { ImporExcelButton } from '../../components/common/ExcelButton';
import { getUserPageSubtitle } from '../../utils/userDisplay';
import {
  extractJurusanFromUnit,
  getProdiByJurusan
} from '../../constants/competencyConstants';
import {
  fetchCurriculum,
  createCourse,
  updateCourse,
  deleteCourse,
  migrateLocalCurriculumIfNeeded,
} from '../../services/curriculumService';
import { getAllowedSemestersForProdi } from '../../constants/laboranCompetencyConstants';

const CurriculumPage = () => {
  const { user } = useAuth();

  const userJurusan =
    user?.jurusan || extractJurusanFromUnit(user?.unit || user?.prodi) || 'Teknik Informatika';
  const prodiList = getProdiByJurusan(userJurusan);
  const userProdi = user?.prodi || prodiList[0] || 'D3 Teknik Informatika';

  // Filters state
  const [selectedTahun, setSelectedTahun] = useState('2026/2027');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedProdi, setSelectedProdi] = useState(() =>
    prodiList.includes(user?.prodi) ? user.prodi : (prodiList[0] || 'Semua Prodi')
  );
  const [cardSemesterFilter, setCardSemesterFilter] = useState('Semua Semester');
  const [searchQuery, setSearchQuery] = useState('');
  const [localSearch, setLocalSearch] = useState('');

  // Derive available semester options based on selected prodi jenjang & header semester (Ganjil/Genap)
  const availableCardSemesters =
    selectedProdi && selectedProdi !== 'Semua Prodi'
      ? getAllowedSemestersForProdi(selectedProdi, selectedSemester)
      : selectedSemester === 'Ganjil'
        ? [1, 3, 5, 7]
        : selectedSemester === 'Genap'
          ? [2, 4, 6, 8]
          : [1, 2, 3, 4, 5, 6, 7, 8];

  // Reset card semester filter when top-level semester or prodi changes
  useEffect(() => {
    setCardSemesterFilter('Semua Semester');
  }, [selectedSemester, selectedProdi]);

  // Course list state
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialogs state
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailCourse, setDetailCourse] = useState(null);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formConflict, setFormConflict] = useState(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast state
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(localSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch]);

  // Pindahkan data tambahan localStorage -> MySQL sekali saja (tanpa menghapus data yang ada)
  const [isMigrationDone, setIsMigrationDone] = useState(false);
  useEffect(() => {
    migrateLocalCurriculumIfNeeded()
      .then((res) => {
        if (res.insertedCount > 0) {
          showToast(`${res.insertedCount} data kurikulum lokal berhasil dipindahkan ke database.`);
        }
      })
      .finally(() => setIsMigrationDone(true));
  }, []);

  // Load curriculum data
  const loadCourses = useCallback(async () => {
    if (!isMigrationDone) return;
    setIsLoading(true);
    try {
      const data = await fetchCurriculum({
        search: searchQuery,
        semester: selectedSemester,
        cardSemester: cardSemesterFilter,
        prodi: selectedProdi,
        academicYear: selectedTahun
      });
      setCourses(data);
    } catch {
      showToast('Gagal memuat data kurikulum', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [isMigrationDone, searchQuery, selectedSemester, cardSemesterFilter, selectedProdi, selectedTahun]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Handle Detail
  const handleOpenDetail = (course) => {
    setDetailCourse(course);
    setIsDetailOpen(true);
  };

  // Handle Add & Edit
  const handleOpenAdd = () => {
    setFormMode('add');
    setSelectedCourse(null);
    setFormConflict(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (course) => {
    setIsDetailOpen(false);
    setFormMode('edit');
    setSelectedCourse(course);
    setFormConflict(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    setIsSubmittingForm(true);
    setFormConflict(null);
    try {
      if (formMode === 'add') {
        await createCourse({
          ...formData,
          academicYear: selectedTahun,
          jurusan: userJurusan,
          prodi:
            formData.prodi ||
            (selectedProdi !== 'Semua Prodi' ? selectedProdi : userProdi) ||
            prodiList[0]
        });
        showToast('Data kurikulum berhasil ditambahkan!');
      } else {
        await updateCourse(selectedCourse.id, formData);
        showToast('Data kurikulum berhasil diperbarui!');
      }
      setIsFormOpen(false);
      loadCourses();
    } catch (err) {
      if (err?.data?.code === 'EQUIVALENCE_CONFLICT') {
        setFormConflict({
          message: err.message,
          conflicts: err.data.conflicts || [],
        });
        showToast('Terdapat bentrok nilai pada kelompok setara. Periksa rincian pada form.', 'error');
      } else {
        showToast(err.message || 'Terjadi kesalahan saat menyimpan data.', 'error');
      }
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // Handle Delete
  const handleOpenDelete = (course) => {
    setIsDetailOpen(false);
    setCourseToDelete(course);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async (id) => {
    setIsDeleting(true);
    try {
      await deleteCourse(id);
      showToast('Mata kuliah berhasil dihapus!');
      setIsDeleteOpen(false);
      loadCourses();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus mata kuliah.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Import Success
  const handleImportSuccess = (count) => {
    showToast(`${count} data kurikulum berhasil diimpor!`);
    loadCourses();
  };

  return (
    <div className="min-h-screen bg-[#F0F4F9] text-ink font-sans flex flex-col">
      {/* 1. Header & Navigation */}
      <CurriculumNavbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1140px] w-full mx-auto px-4 sm:px-8 py-7 sm:py-9 animate-page-enter">
        {/* 2. Header Halaman & 3. Dropdown Filter */}
        <PageHeader
          title="Data Kurikulum"
          subtitle={getUserPageSubtitle(user, 'Kepala Program Studi')}
          actions={
            <CurriculumFilterBar
              selectedTahun={selectedTahun}
              onTahunChange={setSelectedTahun}
              selectedSemester={selectedSemester}
              onSemesterChange={setSelectedSemester}
            />
          }
        />

        {/* 4. Kartu Data Kurikulum */}
        <div className="bg-white rounded-[20px] border border-[#D8E0EE] p-6 sm:p-8 shadow-[0_4px_24px_rgba(10,35,82,0.04)]">
          {/* Pencarian, Filter Semester & Tombol Aksi */}
          <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
            {/* Input Pencarian */}
            <div className="relative w-full md:flex-1">
              <input
                type="text"
                placeholder="Cari mata kuliah"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full h-[42px] bg-white border border-[#CBD5E1] rounded-[9px] px-4 text-[14px] text-ink placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1B4FD8] focus:ring-2 focus:ring-[#1B4FD8]/15 transition"
              />
            </div>

            {/* Dropdown Program Studi dalam Card */}
            <div className="relative w-full md:w-auto shrink-0">
              <select
                value={selectedProdi}
                onChange={(e) => setSelectedProdi(e.target.value)}
                className="h-[42px] w-full md:w-[240px] appearance-none bg-white border border-[#CBD5E1] rounded-[9px] pl-4 pr-9 text-[14px] font-medium text-[#0F1B33] cursor-pointer hover:border-[#1B4FD8] focus:outline-none focus:border-[#1B4FD8] focus:ring-1 focus:ring-[#1B4FD8] transition truncate"
              >
                <option value="Semua Prodi">Semua Program Studi</option>
                {prodiList.map((prodiName) => (
                  <option key={prodiName} value={prodiName}>{prodiName}</option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>

            {/* Dropdown Semester dalam Card */}
            <div className="relative w-full md:w-auto shrink-0">
              <select
                value={cardSemesterFilter}
                onChange={(e) => setCardSemesterFilter(e.target.value)}
                className="h-[42px] w-full md:w-auto appearance-none bg-white border border-[#CBD5E1] rounded-[9px] pl-4 pr-9 text-[14px] font-medium text-[#0F1B33] cursor-pointer hover:border-[#1B4FD8] focus:outline-none focus:border-[#1B4FD8] focus:ring-1 focus:ring-[#1B4FD8] transition"
              >
                <option value="Semua Semester">Semua Semester</option>
                {availableCardSemesters.map((sem) => (
                  <option key={sem} value={String(sem)}>Semester {sem}</option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>

            {/* Tombol Impor Excel */}
            <ImporExcelButton
              className="w-full md:w-auto"
              onClick={() => setIsImportOpen(true)}
            />

            {/* Tombol + Tambah Mata Kuliah */}
            <button
              type="button"
              onClick={handleOpenAdd}
              className="w-full md:w-auto h-[42px] px-5 bg-[#0045C7] hover:bg-[#0038A8] text-white font-bold text-[14px] rounded-[9px] transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
            >
              + Tambah Mata Kuliah
            </button>
          </div>

          {/* 5. Tabel Data Kurikulum */}
          <CurriculumTable
            courses={courses}
            onDetail={handleOpenDetail}
            isLoading={isLoading}
          />
        </div>
      </main>

      {/* Dialog Detail */}
      <CurriculumDetailDialog
        isOpen={isDetailOpen}
        course={detailCourse}
        onClose={() => setIsDetailOpen(false)}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Dialogs Form, Delete & Import */}
      <CurriculumImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={handleImportSuccess}
        selectedProdi={
          selectedProdi !== 'Semua Prodi'
            ? selectedProdi
            : userProdi || 'D3 Teknik Informatika'
        }
      />

      <CurriculumFormDialog
        isOpen={isFormOpen}
        mode={formMode}
        initialData={selectedCourse}
        currentProdi={
          selectedProdi !== 'Semua Prodi' ? selectedProdi : userProdi
        }
        academicYear={selectedTahun}
        serverConflict={formConflict}
        onClose={() => {
          setIsFormOpen(false);
          setFormConflict(null);
        }}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmittingForm}
      />

      <CurriculumDeleteDialog
        isOpen={isDeleteOpen}
        course={courseToDelete}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {/* Toast Alert */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
};

export default CurriculumPage;
