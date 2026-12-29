import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Upload,
  X,
  FileSpreadsheet,
  Loader2,
  Check,
  AlertTriangle
} from 'lucide-react';
import {
  downloadDistribusiImportTemplate,
  parseDistribusiExcelFile,
  getClassDisplayLabel
} from './distribusiBebanUtils';

const DistribusiImportDialog = ({
  isOpen,
  onClose,
  courses = [],
  templateCourses = [],
  lecturers,
  onConfirmImport
}) => {
  const [step, setStep] = useState('select'); // 'select' | 'preview' | 'error'
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [allowOverwrite, setAllowOverwrite] = useState(false);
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
      setFileError(
        'Format file tidak didukung. Gunakan file Excel (.xlsx atau .xls).'
      );
      setSelectedFile(null);
      return;
    }
    setFileError('');
    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    validateAndSetFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    validateAndSetFile(e.dataTransfer.files?.[0]);
  };

  const handlePreview = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    const result = await parseDistribusiExcelFile(selectedFile, courses, lecturers);
    setIsProcessing(false);

    if (result.success) {
      setPreviewData(result);
      setAllowOverwrite(false);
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
    setAllowOverwrite(false);
    setErrorList([]);
    setStep('select');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirm = () => {
    if (!previewData) return;
    onConfirmImport(previewData.validItems, { allowOverwrite });
    onClose();
  };

  const summary = previewData?.summary || {
    courseCount: 0,
    totalNewAssignments: 0,
    totalConflicts: 0,
    totalUnchanged: 0
  };
  const duplicateRows = previewData?.duplicateRows || [];
  const totalApplicable =
    summary.totalNewAssignments + (allowOverwrite ? summary.totalConflicts : 0);

  const dialogContent = (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-[#0A2352]/60 animate-backdrop-fade font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="distribusi-import-dialog-title"
    >
      <div
        className={`my-auto bg-white rounded-[16px] border border-[#D8E0EE] shadow-2xl w-full ${
          step === 'preview' ? 'max-w-3xl' : 'max-w-[540px]'
        } overflow-hidden animate-scale-up`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3
              id="distribusi-import-dialog-title"
              className="text-[18px] font-bold text-[#0A2352] leading-tight"
            >
              Import Distribusi Beban Pengajar (Excel)
            </h3>
            <p className="text-[12.5px] text-[#51607A] mt-0.5">
              Unggah file .xlsx atau .xls untuk mengisi Koordinator dan slot Teori/Praktikum per kelas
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

        {/* STEP 1: SELECT FILE */}
        {step === 'select' && (
          <div className="p-6">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3.5 mb-4 text-[12.5px] text-[#51607A] space-y-1.5 leading-relaxed">
              <p className="font-bold text-[#0A2352]">
                Format kolom Excel yang didukung:
              </p>
              <p>
                Kolom wajib: <span className="font-semibold text-[#0F1B33]">Kode Mata Kuliah</span>. Kolom opsional:{' '}
                <span className="font-semibold text-[#0F1B33]">Semester</span>,{' '}
                <span className="font-semibold text-[#0F1B33]">Dosen Koordinator</span>, serta kolom slot kelas seperti{' '}
                <span className="font-semibold text-[#0F1B33]">Kelas A - Teori</span>,{' '}
                <span className="font-semibold text-[#0F1B33]">Kelas A - Praktikum</span> s.d.{' '}
                <span className="font-semibold text-[#0F1B33]">Kelas Batamindo - Praktikum</span>.
              </p>
              <p className="text-[11.5px]">
                Isi tiap slot dengan maksimal 1 kode/nama dosen (contoh: <span className="font-semibold text-[#0F1B33]">YR</span> atau <span className="font-semibold text-[#0F1B33]">DW</span>). File hasil Ekspor Excel dapat langsung disesuaikan dan diimpor kembali.
              </p>
            </div>

            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-[#1B4FD8]/40 bg-[#F0F5FF] rounded-[12px] p-7 text-center cursor-pointer hover:bg-[#E8EFFE] transition-colors mb-3"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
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
                onClick={() =>
                  downloadDistribusiImportTemplate(
                    templateCourses.length > 0 ? templateCourses : courses
                  )
                }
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

        {/* STEP 2: PREVIEW & CONFIRM */}
        {step === 'preview' && previewData && (
          <div className="p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-bold bg-[#DDF5E6] text-[#0E5A2B]">
                {summary.totalNewAssignments} slot baru
              </span>
              {summary.totalConflicts > 0 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-bold bg-[#FEF3C7] text-[#92400E]">
                  {summary.totalConflicts} penugasan sudah terisi (butuh konfirmasi)
                </span>
              )}
              {summary.totalUnchanged > 0 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-semibold bg-[#F1F5F9] text-[#51607A]">
                  {summary.totalUnchanged} slot sama (dilewati)
                </span>
              )}
              {duplicateRows.length > 0 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-semibold bg-[#FFE9BF] text-[#6B4400]">
                  {duplicateRows.length} baris duplikat dilewati
                </span>
              )}
            </div>

            {summary.totalConflicts > 0 && (
              <div className="mb-4 p-3.5 bg-[#FFFBEB] border border-[#FCD34D] rounded-[12px] text-[12.5px] text-[#92400E] space-y-2">
                <p className="font-semibold">
                  Terdapat {summary.totalConflicts} slot/koordinator yang sudah terisi sebelumnya. Secara default data lama tidak akan ditimpa.
                </p>
                <label className="inline-flex items-center gap-2 font-bold text-[#0F1B33] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allowOverwrite}
                    onChange={(e) => setAllowOverwrite(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0A2352] cursor-pointer"
                  />
                  <span>Konfirmasi: timpa penugasan yang sudah ada dengan data dari Excel</span>
                </label>
              </div>
            )}

            <div className="max-h-[300px] overflow-y-auto border border-[#E2E8F0] rounded-[12px] mb-5">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#51607A] text-[11px] uppercase sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3.5">Mata Kuliah</th>
                    <th className="py-2.5 px-3.5">Slot Baru</th>
                    <th className="py-2.5 px-3.5">Konflik / Timpa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] bg-white">
                  {previewData.validItems.map((item) => {
                    const newLabels = [];
                    if (item.koordinatorNew) {
                      newLabels.push(`Koord: ${item.koordinatorNew}`);
                    }
                    item.newSlots.forEach((s) => {
                      newLabels.push(
                        `${getClassDisplayLabel(s.classKey)} (${
                          s.slotType === 'teori' ? 'Teori' : 'Praktikum'
                        }): ${s.lecturerCode}`
                      );
                    });

                    const conflictLabels = [];
                    if (item.koordinatorConflict) {
                      conflictLabels.push(
                        `Koord: ${item.koordinatorConflict.existing} → ${item.koordinatorConflict.incoming}`
                      );
                    }
                    item.conflictSlots.forEach((s) => {
                      conflictLabels.push(
                        `${getClassDisplayLabel(s.classKey)} (${
                          s.slotType === 'teori' ? 'Teori' : 'Praktikum'
                        }): ${s.existing} → ${s.incoming}`
                      );
                    });

                    return (
                      <tr key={item.courseId} className="align-top">
                        <td className="py-2.5 px-3.5">
                          <div className="font-bold text-[#0A2352]">
                            {item.code} • Sem {item.semester}
                          </div>
                          <div className="text-[#0F1B33] font-medium">
                            {item.name}
                          </div>
                        </td>
                        <td className="py-2.5 px-3.5">
                          {newLabels.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {newLabels.map((lbl, idx) => (
                                <span
                                  key={idx}
                                  className="inline-block px-2 py-0.5 rounded bg-[#DDF5E6] text-[#0E5A2B] font-semibold text-[11.5px]"
                                >
                                  {lbl}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[#94A3B8]">-</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5">
                          {conflictLabels.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {conflictLabels.map((lbl, idx) => (
                                <span
                                  key={idx}
                                  className={`inline-block px-2 py-0.5 rounded font-semibold text-[11.5px] ${
                                    allowOverwrite
                                      ? 'bg-[#FEF3C7] text-[#92400E]'
                                      : 'bg-[#F1F5F9] text-[#64748B] line-through'
                                  }`}
                                >
                                  {lbl}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[#94A3B8]">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={handleReset}
                className="text-[13px] font-semibold text-[#51607A] hover:text-[#0A2352] cursor-pointer"
              >
                Pilih file lain
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-[42px] px-5 border border-[#D8E0EE] rounded-[10px] text-[#0F1B33] font-semibold text-[13.5px] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={totalApplicable === 0}
                  className="h-[42px] px-5 bg-[#0A2352] hover:bg-[#071A3D] text-white font-bold text-[13.5px] rounded-[10px] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check size={16} strokeWidth={2.5} />
                  <span>Konfirmasi Impor ({totalApplicable} slot)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: VALIDATION ERROR */}
        {step === 'error' && (
          <div className="p-6">
            <div className="flex items-center gap-2.5 text-[#B42318] mb-3">
              <AlertTriangle size={20} />
              <h4 className="text-[15px] font-bold">
                Validasi File Excel Gagal ({errorList.length} masalah)
              </h4>
            </div>
            <p className="text-[13px] text-[#51607A] mb-3">
              Perbaiki baris berikut pada file Excel lalu unggah kembali. Tidak ada data yang diubah.
            </p>
            <div className="max-h-56 overflow-y-auto border border-[#FECACA] bg-[#FEF2F2] rounded-[10px] p-3 space-y-1.5 text-[12.5px] text-[#991B1B] mb-5">
              {errorList.map((err, idx) => (
                <div key={idx}>
                  <span className="font-bold">Baris {err.row}:</span> {err.reason}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={onClose}
                className="h-[42px] px-5 border border-[#D8E0EE] rounded-[10px] text-[#0F1B33] font-semibold text-[13.5px] hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-[42px] px-5 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] cursor-pointer"
              >
                Pilih File Lain
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(dialogContent, document.body)
    : dialogContent;
};

export default DistribusiImportDialog;
