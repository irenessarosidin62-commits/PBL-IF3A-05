import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Upload, FileSpreadsheet, Loader2, AlertTriangle } from 'lucide-react';
import {
  WALI_PRODI_OPTIONS,
  ANGKATAN_OPTIONS,
  KELAS_WALI_OPTIONS,
  downloadDosenWaliTemplate,
  parseDosenWaliExcelFile
} from './pemetaanDosenWaliUtils';

export const TetapkanDosenWaliDialog = ({
  isOpen,
  onClose,
  lecturers = [],
  onSubmit
}) => {
  const [prodi, setProdi] = useState('Teknik Informatika');
  const [angkatan, setAngkatan] = useState('2026');
  const [kelas, setKelas] = useState('A');
  const [dosenId, setDosenId] = useState(() => String(lecturers[4]?.id || lecturers[0]?.id || '5'));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = onSubmit({
      prodi,
      angkatan,
      kelas,
      lecturerId: Number(dosenId)
    });

    if (result && !result.success) {
      setError(result.error || 'Penetapan dosen wali gagal.');
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2352]/60 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tetapkan-wali-dialog-title"
    >
      <div className="bg-white rounded-[16px] border border-[#D8E0EE] shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3
              id="tetapkan-wali-dialog-title"
              className="text-[17px] font-bold text-[#0A2352] leading-tight"
            >
              Tetapkan Dosen Wali
            </h3>
            <p className="text-[12.5px] text-[#51607A] mt-0.5">
              Pilih program studi, angkatan, kelas, dan dosen wali yang ditugaskan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#51607A] hover:text-[#0A2352] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            {error && (
              <div className="px-3.5 py-2.5 bg-[#FEE4E2] border border-[#FECACA] rounded-[10px] text-[12.5px] font-medium text-[#B42318]">
                {error}
              </div>
            )}

            {/* 1. Prodi */}
            <div>
              <label
                htmlFor="modal-wali-prodi"
                className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
              >
                Prodi
              </label>
              <select
                id="modal-wali-prodi"
                value={prodi}
                onChange={(e) => {
                  setProdi(e.target.value);
                  setError('');
                }}
                className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] cursor-pointer"
              >
                {WALI_PRODI_OPTIONS.map((p) => (
                  <option key={p.code} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 2 & 3. Angkatan + Kelas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="modal-wali-angkatan"
                  className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
                >
                  Angkatan
                </label>
                <select
                  id="modal-wali-angkatan"
                  value={angkatan}
                  onChange={(e) => {
                    setAngkatan(e.target.value);
                    setError('');
                  }}
                  className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] cursor-pointer"
                >
                  {ANGKATAN_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-wali-kelas"
                  className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
                >
                  Kelas
                </label>
                <select
                  id="modal-wali-kelas"
                  value={kelas}
                  onChange={(e) => {
                    setKelas(e.target.value);
                    setError('');
                  }}
                  className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] cursor-pointer"
                >
                  {KELAS_WALI_OPTIONS.map((kls) => (
                    <option key={kls} value={kls}>
                      {kls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4. Dosen Wali */}
            <div>
              <label
                htmlFor="modal-wali-dosen"
                className="block text-[13px] font-bold text-[#0F1B33] mb-1.5"
              >
                Dosen Wali
              </label>
              <select
                id="modal-wali-dosen"
                value={dosenId}
                onChange={(e) => {
                  setDosenId(e.target.value);
                  setError('');
                }}
                className="w-full h-[42px] px-3.5 bg-white border border-[#CBD5E1] rounded-[10px] text-[13.5px] font-medium text-[#0F1B33] focus:outline-none focus:border-[#1B4FD8] focus:ring-[3px] focus:ring-[#D6DFF8] cursor-pointer"
              >
                {lecturers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (NIP: {d.nip})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="h-[42px] px-5 border border-[#D8E0EE] text-[#0F1B33] hover:bg-white font-semibold text-[13.5px] rounded-[10px] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-[42px] px-5 bg-[#1B4FD8] hover:bg-[#153EB5] text-white font-bold text-[13.5px] rounded-[10px] shadow-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Check size={16} strokeWidth={2.5} />
              <span>Tetapkan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const DosenWaliImportDialog = ({
  isOpen,
  onClose,
  lecturers = [],
  onConfirmImport
}) => {
  const [step, setStep] = useState('select'); // 'select' | 'preview' | 'error'
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [errorList, setErrorList] = useState([]);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateAndSetFile = (file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls')) {
      setFileError('Format file tidak didukung. Gunakan file .xlsx atau .xls.');
      setSelectedFile(null);
      return;
    }
    setFileError('');
    setSelectedFile(file);
  };

  const handlePreview = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    const result = await parseDosenWaliExcelFile(selectedFile, lecturers);
    setIsProcessing(false);

    if (result.success) {
      setPreviewData(result);
      setStep('preview');
    } else {
      setErrorList(result.errors || []);
      setStep('error');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setFileError('');
    setPreviewData(null);
    setErrorList([]);
    setStep('select');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirm = () => {
    if (!previewData) return;
    onConfirmImport(previewData.validAssignments);
    onClose();
  };

  const validCount = previewData?.validAssignments.length || 0;
  const dupCount = previewData?.duplicateRows.length || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2352]/60 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wali-import-dialog-title"
    >
      <div
        className={`bg-white rounded-[16px] border border-[#D8E0EE] shadow-2xl w-full ${
          step === 'preview' ? 'max-w-2xl' : 'max-w-[520px]'
        } overflow-hidden`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3
              id="wali-import-dialog-title"
              className="text-[18px] font-bold text-[#0A2352] leading-tight"
            >
              Import Pemetaan Dosen Wali
            </h3>
            <p className="text-[12.5px] text-[#51607A] mt-0.5">
              Unggah file Excel (.xlsx / .xls) untuk menetapkan kelas wali secara massal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#51607A] hover:text-[#0A2352] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup dialog import"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEP 1: SELECT */}
        {step === 'select' && (
          <div className="p-6">
            <p className="text-[13px] text-[#51607A] mb-4 leading-relaxed">
              Format kolom wajib: <span className="font-semibold text-[#0F1B33]">NIP</span> (atau Nama Dosen),{' '}
              <span className="font-semibold text-[#0F1B33]">Prodi</span>,{' '}
              <span className="font-semibold text-[#0F1B33]">Angkatan</span>, dan{' '}
              <span className="font-semibold text-[#0F1B33]">Kelas</span>.
            </p>

            <div
              onDrop={(e) => {
                e.preventDefault();
                validateAndSetFile(e.dataTransfer.files?.[0]);
              }}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-[#1B4FD8]/40 bg-[#F0F5FF] rounded-[12px] p-7 text-center cursor-pointer hover:bg-[#E8EFFE] transition-colors mb-3"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => validateAndSetFile(e.target.files?.[0])}
                className="hidden"
              />
              <div className="w-11 h-11 rounded-full bg-white border border-[#D6DFF8] text-[#1B4FD8] flex items-center justify-center mx-auto mb-3 shadow-2xs">
                {selectedFile ? <FileSpreadsheet size={20} /> : <Upload size={20} />}
              </div>
              <p className="text-[14px] text-[#0F1B33] font-medium">
                {selectedFile ? (
                  <span className="font-bold text-[#1B4FD8]">{selectedFile.name}</span>
                ) : (
                  <>
                    Tarik file Excel ke sini atau{' '}
                    <span className="text-[#1B4FD8] font-bold hover:underline">
                      pilih file (.xlsx / .xls)
                    </span>
                  </>
                )}
              </p>
            </div>

            {fileError && (
              <div className="mb-3 px-3.5 py-2.5 bg-[#FEE4E2] border border-[#FECACA] rounded-[10px] text-[12.5px] font-medium text-[#B42318]">
                {fileError}
              </div>
            )}

            <div className="mb-6">
              <button
                type="button"
                onClick={downloadDosenWaliTemplate}
                className="text-[13px] font-semibold text-[#1B4FD8] hover:underline cursor-pointer"
              >
                Unduh templat Excel (.xlsx)
              </button>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="h-[42px] px-5 border border-[#D8E0EE] rounded-[10px] text-[#0F1B33] font-semibold text-[13.5px] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handlePreview}
                disabled={!selectedFile || isProcessing}
                className="h-[42px] px-5 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing && <Loader2 size={16} className="animate-spin" />}
                <span>Pratinjau Data</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PREVIEW */}
        {step === 'preview' && previewData && (
          <div className="p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-bold bg-[#DDF5E6] text-[#0E5A2B]">
                {validCount} penugasan baru siap diimpor
              </span>
              {dupCount > 0 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-bold bg-[#FFE9BF] text-[#6B4400]">
                  {dupCount} duplikat dilewati otomatis
                </span>
              )}
            </div>

            <div className="max-h-[320px] overflow-y-auto space-y-3 mb-6">
              {validCount > 0 ? (
                <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12.5px]">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#51607A] text-[11px] uppercase">
                          <th className="py-2.5 px-3">Dosen</th>
                          <th className="py-2.5 px-3">Prodi</th>
                          <th className="py-2.5 px-3">Kelas Wali</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {previewData.validAssignments.map((item, idx) => (
                          <tr key={`${item.lecturerId}-${item.classLabel}-${idx}`}>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-[#0F1B33]">{item.lecturerName}</div>
                              <div className="text-[11px] text-[#51607A]">NIP: {item.nip}</div>
                            </td>
                            <td className="py-2.5 px-3 font-medium text-[#0A2352]">{item.prodi}</td>
                            <td className="py-2.5 px-3">
                              <span className="inline-block px-2 py-0.5 rounded bg-[#EFF4FF] text-[#1E3A8A] font-semibold text-[11.5px]">
                                {item.classLabel}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#EEF1F6] rounded-[12px] text-[13px] text-[#51607A] text-center font-medium">
                  Seluruh data dalam file sudah diampu oleh dosen terkait.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={handleReset}
                className="h-[42px] px-4 border border-[#D8E0EE] rounded-[10px] text-[#0F1B33] font-semibold text-[13.5px] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Ganti File
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={validCount === 0}
                className="h-[42px] px-5 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check size={16} strokeWidth={2.5} />
                <span>Konfirmasi Import ({validCount})</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ERROR */}
        {step === 'error' && (
          <div className="p-6">
            <div className="bg-[#FFE9BF] border border-[#F59E0B]/30 rounded-[12px] p-4 flex items-start gap-3 text-[13px] text-[#6B4400] font-medium leading-relaxed mb-4">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>
                Terdapat {errorList.length} kesalahan pada file Excel. Perbaiki baris berikut lalu unggah ulang.
              </span>
            </div>

            <div className="border border-[#E2E8F0] rounded-[12px] p-3 max-h-56 overflow-y-auto space-y-2 mb-6">
              {errorList.map((err, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[12.5px] py-1.5 px-2.5">
                  <span className="font-bold text-[#0A2352] shrink-0">
                    Baris {err.row}:
                  </span>
                  <span className="text-[#B42318] font-medium">{err.reason}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={onClose}
                className="h-[42px] px-5 border border-[#D8E0EE] rounded-[10px] text-[#0F1B33] font-semibold text-[13.5px] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-[42px] px-5 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] transition-colors cursor-pointer"
              >
                Unggah Ulang
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
