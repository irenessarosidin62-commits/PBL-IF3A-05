import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  AlertTriangle,
  XCircle,
  MessageSquareText,
  Sparkles,
  ChevronDown,
  ShieldAlert
} from 'lucide-react';
import {
  KAJUR_DECISION_STATUS,
  KAJUR_LECTURER_NAMES,
  RECOMMENDATION_TYPE_OPTIONS,
  validateKajurDecisionPayload
} from './gapCourseUtils';

const REJECTION_QUICK_REASONS = [
  'Cari dosen lain yang lebih sesuai',
  'Minta dosen mengisi ulang form kompetensi'
];

const buildInitialFormState = (course) => {
  const detail = course?.decisionDetail;
  const initialStatus =
    detail?.status && detail.status !== KAJUR_DECISION_STATUS.MENUNGGU_KEPUTUSAN
      ? detail.status
      : '';

  return {
    status: initialStatus,
    alasanPenolakan: detail?.alasanPenolakan || '',
    catatan: detail?.catatan || '',
    jenisRekomendasi: detail?.jenisRekomendasi || RECOMMENDATION_TYPE_OPTIONS[0],
    keteranganRekomendasi: detail?.keteranganRekomendasi || ''
  };
};

const TinjauKeputusanDialog = ({
  isOpen,
  course,
  lecturerNameMap = KAJUR_LECTURER_NAMES,
  onClose,
  onSave
}) => {
  const [formState, setFormState] = useState(() => buildInitialFormState(course));
  const [errorMessage, setErrorMessage] = useState('');
  const [prevCourseKey, setPrevCourseKey] = useState(
    course ? `${course.code}-${course.decisionDetail?.updatedAt || 'init'}` : ''
  );

  const currentCourseKey = course
    ? `${course.code}-${course.decisionDetail?.updatedAt || 'init'}`
    : '';
  if (currentCourseKey !== prevCourseKey) {
    setPrevCourseKey(currentCourseKey);
    setFormState(buildInitialFormState(course));
    setErrorMessage('');
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !course) return null;

  const needsCompetencyWarning =
    course.status === 'Kurang' || Number(course.dosenKompeten) === 0;

  const handleSelectDecision = (nextStatus) => {
    setFormState((prev) => ({
      ...prev,
      status: nextStatus
    }));
    setErrorMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      status: formState.status,
      alasanPenolakan:
        formState.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR
          ? formState.alasanPenolakan.trim()
          : '',
      catatan:
        formState.status === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN
          ? formState.catatan.trim()
          : '',
      jenisRekomendasi:
        formState.status === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
          ? formState.jenisRekomendasi
          : '',
      keteranganRekomendasi:
        formState.status === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
          ? formState.keteranganRekomendasi.trim()
          : '',
      assignedLecturers: [...(course.ditugaskanSekjur || [])],
      updatedAt: new Date().toISOString()
    };

    const validationError = validateKajurDecisionPayload(payload, course);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    onSave(course, payload);
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0A2352]/60 animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tinjau-keputusan-title"
    >
      <div className="w-full max-w-[620px] max-h-[92vh] flex flex-col bg-white rounded-[18px] shadow-2xl border border-[#D8E0EE] overflow-hidden animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white shrink-0">
          <div>
            <h3
              id="tinjau-keputusan-title"
              className="text-[17px] sm:text-[18px] font-bold text-[#0A2352]"
            >
              Tinjau Keputusan Penugasan
            </h3>
            <p className="text-[12.5px] text-[#51607A] mt-0.5">
              Pilih keputusan dan berikan keterangan yang diperlukan untuk tindak lanjut sistem.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#64748B] hover:text-[#0A2352] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup dialog tinjau keputusan"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="px-5 sm:px-6 py-4 overflow-y-auto space-y-4 flex-1">
            {/* Course & Assignment Summary */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11.5px] font-bold text-[#0A2352] bg-[#EEF2FF] border border-[#CBD5E1] px-2.5 py-0.5 rounded-[6px]">
                    {course.code}
                  </span>
                  <span className="text-[12px] text-[#51607A] font-medium">
                    Semester {course.semester} • {course.sks} SKS
                  </span>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                    course.status === 'Cukup'
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FEE2E2] text-[#B91C1C]'
                  }`}
                >
                  Status: {course.status}
                </span>
              </div>

              <div className="text-[14.5px] font-bold text-[#0F1B33]">
                {course.mataKuliah}
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-[12px] text-[#51607A]">
                  Dosen Kompeten:{' '}
                  <span
                    className={`font-bold ${
                      Number(course.dosenKompeten) === 0
                        ? 'text-[#DC2626]'
                        : 'text-[#0F1B33]'
                    }`}
                  >
                    {course.dosenKompeten} Dosen
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] text-[#51607A] mr-0.5">
                    Ditugaskan Sekjur:
                  </span>
                  {course.ditugaskanSekjur.map((code) => (
                    <span
                      key={code}
                      title={
                        lecturerNameMap[code] ||
                        KAJUR_LECTURER_NAMES[code] ||
                        code
                      }
                      className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#EEF2FF] border border-[#CBD5E1] text-[#0A2352] font-semibold text-[11.5px]"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Required Competency Warning for Kurang / 0 Dosen Kompeten */}
            {needsCompetencyWarning && (
              <div className="bg-[#FEF3C7] border border-[#FCD34D] rounded-[12px] p-3.5 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-bold text-[#92400E]">
                    Perhatian Analisis Gap ({course.status})
                  </p>
                  <p className="text-[12.5px] text-[#92400E] mt-0.5 leading-relaxed">
                    Dosen belum kompeten, mohon berikan alasan atau catatan sebelum mengambil keputusan.
                  </p>
                </div>
              </div>
            )}

            {/* Decision Options */}
            <div className="space-y-3">
              <p className="text-[13px] font-bold text-[#0A2352]">
                Pilih Keputusan Kajur
              </p>

              {/* Option A: Tolak */}
              <div
                className={`rounded-[12px] border transition-all ${
                  formState.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR
                    ? 'border-[#DC2626] bg-[#FEF2F2]/50 shadow-xs'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <label className="flex items-start gap-3 p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="kajur-decision"
                    value={KAJUR_DECISION_STATUS.DITOLAK_KAJUR}
                    checked={formState.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR}
                    onChange={() =>
                      handleSelectDecision(KAJUR_DECISION_STATUS.DITOLAK_KAJUR)
                    }
                    className="mt-1 h-4 w-4 accent-[#DC2626] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                      <span className="text-[13.5px] font-bold text-[#0F1B33]">
                        Tolak
                      </span>
                    </div>
                    <p className="text-[12px] text-[#51607A] mt-0.5">
                      Usulan penugasan ditolak dan dikembalikan kepada Sekjur untuk diperbaiki. Status menjadi <span className="font-semibold text-[#B91C1C]">Ditolak Kajur</span>.
                    </p>
                  </div>
                </label>

                {formState.status === KAJUR_DECISION_STATUS.DITOLAK_KAJUR && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-[#FECACA]/70 space-y-2">
                    <label
                      htmlFor="alasan-penolakan-input"
                      className="block text-[12px] font-bold text-[#991B1B]"
                    >
                      Alasan Penolakan <span className="text-[#DC2626]">*</span>
                    </label>
                    <textarea
                      id="alasan-penolakan-input"
                      rows={3}
                      value={formState.alasanPenolakan}
                      onChange={(e) => {
                        setFormState((prev) => ({
                          ...prev,
                          alasanPenolakan: e.target.value
                        }));
                        setErrorMessage('');
                      }}
                      placeholder="Contoh: Cari dosen lain yang lebih sesuai atau Minta dosen mengisi ulang form kompetensi"
                      className="w-full rounded-[9px] border border-[#FCA5A5] bg-white px-3 py-2 text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626]"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#64748B]">Saran cepat:</span>
                      {REJECTION_QUICK_REASONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => {
                            setFormState((prev) => ({
                              ...prev,
                              alasanPenolakan: suggestion
                            }));
                            setErrorMessage('');
                          }}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Option B: Setuju dengan Catatan */}
              <div
                className={`rounded-[12px] border transition-all ${
                  formState.status === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN
                    ? 'border-[#16A34A] bg-[#F0FDF4]/60 shadow-xs'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <label className="flex items-start gap-3 p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="kajur-decision"
                    value={KAJUR_DECISION_STATUS.DISETUJUI_CATATAN}
                    checked={formState.status === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN}
                    onChange={() =>
                      handleSelectDecision(KAJUR_DECISION_STATUS.DISETUJUI_CATATAN)
                    }
                    className="mt-1 h-4 w-4 accent-[#16A34A] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <MessageSquareText className="w-4 h-4 text-[#16A34A] shrink-0" />
                      <span className="text-[13.5px] font-bold text-[#0F1B33]">
                        Setuju dengan Catatan
                      </span>
                    </div>
                    <p className="text-[12px] text-[#51607A] mt-0.5">
                      Dosen dianggap mampu mengampu mata kuliah, tetapi tetap perlu dibahas dalam rapat jurusan. Status menjadi <span className="font-semibold text-[#15803D]">Disetujui dengan Catatan</span>.
                    </p>
                  </div>
                </label>

                {formState.status === KAJUR_DECISION_STATUS.DISETUJUI_CATATAN && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-[#BBF7D0]/80 space-y-2">
                    <label
                      htmlFor="catatan-rapat-input"
                      className="block text-[12px] font-bold text-[#166534]"
                    >
                      Catatan Persetujuan / Rapat Jurusan{' '}
                      <span className="text-[#DC2626]">*</span>
                    </label>
                    <textarea
                      id="catatan-rapat-input"
                      rows={3}
                      value={formState.catatan}
                      onChange={(e) => {
                        setFormState((prev) => ({
                          ...prev,
                          catatan: e.target.value
                        }));
                        setErrorMessage('');
                      }}
                      placeholder="Tuliskan catatan khusus atau poin yang perlu dibahas dalam rapat jurusan..."
                      className="w-full rounded-[9px] border border-[#86EFAC] bg-white px-3 py-2 text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]"
                    />
                  </div>
                )}
              </div>

              {/* Option C: Setuju dan Masukkan ke Rekomendasi Pengembangan */}
              <div
                className={`rounded-[12px] border transition-all ${
                  formState.status === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
                    ? 'border-[#0A2352] bg-[#EFF6FF]/60 shadow-xs'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <label className="flex items-start gap-3 p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="kajur-decision"
                    value={KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN}
                    checked={
                      formState.status === KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
                    }
                    onChange={() =>
                      handleSelectDecision(
                        KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN
                      )
                    }
                    className="mt-1 h-4 w-4 accent-[#0A2352] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                      <span className="text-[13.5px] font-bold text-[#0F1B33]">
                        Setuju dan Masukkan ke Rekomendasi Pengembangan
                      </span>
                    </div>
                    <p className="text-[12px] text-[#51607A] mt-0.5">
                      Usulan disetujui sekaligus dicatat ke halaman Rekomendasi Pengembangan (tindak lanjut di luar aplikasi). Status menjadi <span className="font-semibold text-[#92400E]">Masuk Rekomendasi Pengembangan</span>.
                    </p>
                  </div>
                </label>

                {formState.status ===
                  KAJUR_DECISION_STATUS.REKOMENDASI_PENGEMBANGAN && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#BFDBFE] space-y-3">
                    <div>
                      <label
                        htmlFor="jenis-rekomendasi-select"
                        className="block text-[12px] font-bold text-[#0A2352] mb-1"
                      >
                        Jenis Rekomendasi Pengembangan{' '}
                        <span className="text-[#DC2626]">*</span>
                      </label>
                      <div className="relative">
                        <select
                          id="jenis-rekomendasi-select"
                          value={formState.jenisRekomendasi}
                          onChange={(e) => {
                            setFormState((prev) => ({
                              ...prev,
                              jenisRekomendasi: e.target.value
                            }));
                            setErrorMessage('');
                          }}
                          className="w-full h-[38px] pl-3 pr-8 bg-white border border-[#93C5FD] rounded-[9px] text-[13px] text-[#0F1B33] font-medium appearance-none focus:outline-none focus:border-[#0A2352] focus:ring-1 focus:ring-[#0A2352] cursor-pointer"
                        >
                          {RECOMMENDATION_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#51607A] pointer-events-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="keterangan-rekomendasi-input"
                        className="block text-[12px] font-bold text-[#0A2352] mb-1"
                      >
                        Keterangan Rekomendasi <span className="text-[#DC2626]">*</span>
                      </label>
                      <textarea
                        id="keterangan-rekomendasi-input"
                        rows={3}
                        value={formState.keteranganRekomendasi}
                        onChange={(e) => {
                          setFormState((prev) => ({
                            ...prev,
                            keteranganRekomendasi: e.target.value
                          }));
                          setErrorMessage('');
                        }}
                        placeholder="Contoh: Usulkan pelatihan sertifikasi terkait atau rekrutmen dosen pengampu semester berikutnya..."
                        className="w-full rounded-[9px] border border-[#93C5FD] bg-white px-3 py-2 text-[13px] text-[#0F1B33] placeholder-[#94A3B8] focus:outline-none focus:border-[#0A2352] focus:ring-1 focus:ring-[#0A2352]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] text-[12.5px] font-medium rounded-[10px] px-3.5 py-2.5 flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-[#DC2626] shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Footer Action Buttons */}
          <div className="px-5 sm:px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] px-4 bg-white border border-[#CBD5E1] rounded-[9px] text-[13px] font-semibold text-[#51607A] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-[38px] px-5 bg-[#0A2352] hover:bg-[#071A3D] text-white rounded-[9px] text-[13px] font-bold transition-colors shadow-xs cursor-pointer"
            >
              Simpan Keputusan
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

export default TinjauKeputusanDialog;
