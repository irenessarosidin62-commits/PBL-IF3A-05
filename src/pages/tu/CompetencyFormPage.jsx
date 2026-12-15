import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Send, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import TuLayout from '../../components/tu/TuLayout';
import DeleteFormDialog from '../../components/tu/DeleteFormDialog';
import Toast from '../../components/common/Toast';
import { useAuth } from '../../context/AuthContext';
import { fetchForms, deleteForm, publishForm } from '../../services/competencyService';
import { FORM_STATUS, extractJurusanFromUnit, getProdiByJurusan } from '../../constants/competencyConstants';

const CompetencyFormPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userJurusan = extractJurusanFromUnit(user?.unit);
  const prodiList = getProdiByJurusan(userJurusan);

  const [forms, setForms] = useState([]);
  const [selectedProdi, setSelectedProdi] = useState('Semua Prodi');
  const [isProdiOpen, setIsProdiOpen] = useState(false);
  const prodiRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog & Toast states
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (prodiRef.current && !prodiRef.current.contains(e.target)) {
        setIsProdiOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchForms({ jurusan: userJurusan, prodi: selectedProdi });
      setForms(data);
    } catch (err) {
      showToast(err?.message || 'Gagal memuat formulir kompetensi.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [userJurusan, selectedProdi]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteForm(deleteTarget.id);
      showToast('Formulir berhasil dihapus.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus formulir.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePublish = async (form) => {
    try {
      await publishForm(form.id);
      showToast(`Formulir periode ${form.academicYear} berhasil dipublikasikan ke Dosen.`);
      loadData();
    } catch (err) {
      showToast(err.message || 'Gagal mempublikasikan formulir.', 'error');
    }
  };

  const handleViewRecap = (form) => {
    navigate('/tu/rekap', {
      state: {
        prodi: form.prodi || prodiList[0],
        academicYear: form.academicYear,
        semester: form.semester,
        curriculum: form.curriculum
      }
    });
  };

  const prodiOptions = ['Semua Prodi', ...prodiList];

  return (
    <TuLayout>
      {/* Title & Action Button Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[26px] sm:text-[28px] font-bold text-navy leading-tight">
            Formulir Kompetensi
          </h2>
          <p className="text-[14px] sm:text-[15px] text-slate mt-1 font-normal">
            Kelola form matriks kompetensi Jurusan <span className="font-semibold text-ink">{userJurusan}</span> per program studi, lalu publikasikan ke Dosen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto shrink-0">
          {/* Prodi Filter */}
          <div className="relative" ref={prodiRef}>
            <button
              type="button"
              onClick={() => setIsProdiOpen((prev) => !prev)}
              className={`h-[44px] min-w-[240px] max-w-[300px] bg-white border rounded-[10px] px-3.5 flex items-center justify-between text-[13px] font-semibold text-ink transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-royal-blue/30 ${
                isProdiOpen ? 'border-royal-blue' : 'border-line'
              }`}
              aria-expanded={isProdiOpen}
              aria-label="Filter program studi"
            >
              <span className="truncate">{selectedProdi}</span>
              {isProdiOpen ? (
                <ChevronUp size={16} className="text-ink shrink-0 ml-2" />
              ) : (
                <ChevronDown size={16} className="text-slate shrink-0 ml-2" />
              )}
            </button>

            {isProdiOpen && (
              <div
                className="absolute right-0 mt-1.5 w-full min-w-[280px] bg-white border border-line rounded-[12px] p-1.5 shadow-lg z-30 animate-fade-in space-y-1 max-h-72 overflow-y-auto"
                role="listbox"
              >
                {prodiOptions.map((opt) => {
                  const isSelected = selectedProdi === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedProdi(opt);
                        setIsProdiOpen(false);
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

          <button
            type="button"
            onClick={() => navigate('/tu/buat')}
            className="h-[44px] px-5 bg-royal-blue hover:bg-[#153eb5] active:scale-[0.98] text-white font-bold text-[14px] rounded-[10px] transition-all duration-200 cursor-pointer shrink-0 shadow-xs focus:outline-none focus:ring-2 focus:ring-royal-blue"
          >
            + Buat Form
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className={`bg-white rounded-[14px] border border-line overflow-hidden shadow-2xs transition-opacity duration-150 ${isLoading ? 'opacity-60 pointer-events-none' : 'opacity-100'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead>
              <tr className="border-b border-line bg-white text-slate">
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap">
                  Program Studi
                </th>
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap">
                  Tahun akademik
                </th>
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap">
                  Semester
                </th>
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap">
                  Kurikulum
                </th>
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold whitespace-nowrap">
                  Mata kuliah
                </th>
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold text-center whitespace-nowrap">
                  Status
                </th>
                <th scope="col" className="py-3.5 px-5 text-[13px] font-bold text-center whitespace-nowrap">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {forms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-[14px] text-slate">
                    Belum ada formulir kompetensi untuk program studi yang dipilih.
                  </td>
                </tr>
              ) : forms.map((row) => {
                const isDraft = row.status === FORM_STATUS.DRAFT;

                return (
                  <tr key={row.id} className="hover:bg-slate/5 transition-colors duration-150">
                    {/* Program Studi */}
                    <td className="py-4 px-5 text-[14px] font-semibold text-navy">
                      {row.prodi || prodiList[0]}
                    </td>

                    {/* Tahun akademik */}
                    <td className="py-4 px-5 text-[14px] font-semibold text-ink">
                      {row.academicYear}
                    </td>

                    {/* Semester */}
                    <td className="py-4 px-5 text-[14px] text-slate font-medium">
                      {row.semester}
                    </td>

                    {/* Kurikulum */}
                    <td className="py-4 px-5 text-[14px] text-slate font-medium">
                      {row.curriculum}
                    </td>

                    {/* Mata kuliah */}
                    <td className="py-4 px-5 text-[14px] text-slate font-medium">
                      {row.courseCount} mata kuliah
                    </td>

                    {/* Status */}
                    <td className="py-4 px-5 text-center">
                      {isDraft ? (
                        <span className="inline-flex px-3 py-1 bg-disabled-bg text-slate text-[12px] font-semibold rounded-full">
                          Draf
                        </span>
                      ) : (
                        <span className="inline-flex px-3 py-1 bg-success-bg text-success-text text-[12px] font-semibold rounded-full">
                          Dipublikasikan
                        </span>
                      )}
                    </td>

                    {/* Aksi */}
                    <td className="py-4 px-5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* Tombol Ubah */}
                        <button
                          type="button"
                          disabled={!isDraft}
                          onClick={() => navigate('/tu/buat', { state: { editForm: row } })}
                          className={`h-[34px] w-[34px] border border-line rounded-[8px] bg-white transition-all duration-150 inline-flex items-center justify-center ${
                            isDraft
                              ? 'text-navy hover:bg-slate/5 active:scale-[0.96] cursor-pointer focus:outline-none focus:ring-2 focus:ring-royal-blue'
                              : 'opacity-40 cursor-not-allowed text-slate'
                          }`}
                          title={isDraft ? 'Ubah formulir' : 'Formulir sudah dipublikasikan'}
                          aria-label={isDraft ? 'Ubah formulir' : 'Formulir sudah dipublikasikan'}
                        >
                          <Pencil size={15} />
                        </button>

                        {/* Tombol Hapus */}
                        <button
                          type="button"
                          disabled={!isDraft}
                          onClick={() => setDeleteTarget(row)}
                          className={`h-[34px] w-[34px] border border-line rounded-[8px] bg-white transition-all duration-150 inline-flex items-center justify-center ${
                            isDraft
                              ? 'text-danger hover:bg-danger/5 active:scale-[0.96] cursor-pointer focus:outline-none focus:ring-2 focus:ring-danger'
                              : 'opacity-40 cursor-not-allowed text-danger/50'
                          }`}
                          title={isDraft ? 'Hapus formulir' : 'Formulir sudah dipublikasikan'}
                          aria-label={isDraft ? 'Hapus formulir' : 'Formulir sudah dipublikasikan'}
                        >
                          <Trash2 size={15} />
                        </button>

                        {/* Tombol Publikasikan ke Dosen (Draf) / Lihat rekap (Dipublikasikan) */}
                        {isDraft ? (
                          <button
                            type="button"
                            onClick={() => handlePublish(row)}
                            className="h-[34px] w-[34px] border border-line rounded-[8px] bg-white hover:bg-tint active:scale-[0.96] text-royal-blue transition-all duration-150 inline-flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-royal-blue"
                            title="Publikasikan ke Dosen"
                            aria-label="Publikasikan ke Dosen"
                          >
                            <Send size={15} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleViewRecap(row)}
                            className="h-[34px] w-[34px] border border-line rounded-[8px] bg-white hover:bg-slate/5 active:scale-[0.96] text-navy hover:text-royal-blue transition-all duration-150 inline-flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-royal-blue"
                            title="Lihat rekap"
                            aria-label="Lihat rekap"
                          >
                            <Eye size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Note below table */}
      <p className="text-[13px] text-slate mt-4 font-normal">
        Ubah dan Hapus hanya tersedia saat status Draf. Hapus meminta konfirmasi lebih dulu.
      </p>

      {/* Delete Confirmation Dialog */}
      <DeleteFormDialog
        isOpen={Boolean(deleteTarget)}
        form={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      />

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </TuLayout>
  );
};

export default CompetencyFormPage;
