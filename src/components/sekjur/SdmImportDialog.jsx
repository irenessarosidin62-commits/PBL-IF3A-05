import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Upload, X, FileSpreadsheet, Loader2, Check, AlertTriangle } from 'lucide-react';
import {
  downloadSdmImportTemplate,
  parseSdmExcelFile
} from './sdmExcelUtils';

const SdmImportDialog = ({
  isOpen,
  onClose,
  existingProdiList = [],
  existingTuList = [],
  onConfirmImport
}) => {
  // steps: 'select' | 'preview' | 'error'
  const [step, setStep] = useState('select');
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
    const result = await parseSdmExcelFile(
      selectedFile,
      existingProdiList,
      existingTuList
    );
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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirm = () => {
    if (!previewData) return;
    onConfirmImport({
      prodiItems: previewData.prodiValid,
      tuItems: previewData.tuValid
    });
    onClose();
  };

  const validTotal =
    (previewData?.prodiValid.length || 0) + (previewData?.tuValid.length || 0);
  const duplicateTotal =
    (previewData?.prodiDuplicates.length || 0) +
    (previewData?.tuDuplicates.length || 0);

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
      aria-labelledby="sdm-import-dialog-title"
    >
      <div
        className={`my-auto bg-white rounded-[16px] border border-[#D8E0EE] shadow-2xl w-full ${
          step === 'preview' ? 'max-w-2xl' : 'max-w-[520px]'
        } overflow-hidden animate-scale-up`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3
              id="sdm-import-dialog-title"
              className="text-[18px] font-bold text-[#0A2352] leading-tight"
            >
              Import Data SDM Jurusan (Excel)
            </h3>
            <p className="text-[12.5px] text-[#51607A] mt-0.5">
              Unggah file .xlsx atau .xls untuk data Prodi & KPS serta Tenaga Administrasi (TU)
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
            <p className="text-[13px] text-[#51607A] mb-4 leading-relaxed">
              Mendukung 2 sheet: <span className="font-semibold text-[#0F1B33]">Prodi dan KPS</span> (Kode, Program Studi, KPS) dan{' '}
              <span className="font-semibold text-[#0F1B33]">Tenaga Administrasi (TU)</span> (Penempatan, Nama, Status).
            </p>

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
                onClick={downloadSdmImportTemplate}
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
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-bold bg-[#DDF5E6] text-[#0E5A2B]">
                {validTotal} data baru siap ditambahkan
              </span>
              {duplicateTotal > 0 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[12.5px] font-bold bg-[#FFE9BF] text-[#6B4400]">
                  {duplicateTotal} duplikat dilewati otomatis
                </span>
              )}
            </div>

            <p className="text-[12.5px] text-[#51607A] mb-4">
              Data yang sudah ada tidak akan ditimpa. Periksa pratinjau berikut sebelum konfirmasi import.
            </p>

            <div className="max-h-[340px] overflow-y-auto space-y-4 pr-1 mb-6">
              {previewData.prodiValid.length > 0 && (
                <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden">
                  <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E2E8F0] text-[12.5px] font-bold text-[#0A2352]">
                    Prodi dan KPS ({previewData.prodiValid.length} data baru)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12.5px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[#51607A] text-[11px] uppercase">
                          <th className="py-2 px-3">Kode</th>
                          <th className="py-2 px-3">Program Studi</th>
                          <th className="py-2 px-3">KPS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {previewData.prodiValid.map((row, idx) => (
                          <tr key={`${row.kode}-${idx}`}>
                            <td className="py-2 px-3 font-bold text-[#1B4FD8]">{row.kode}</td>
                            <td className="py-2 px-3 font-semibold text-[#0F1B33]">{row.nama}</td>
                            <td className="py-2 px-3 text-[#51607A]">{row.kps}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {previewData.tuValid.length > 0 && (
                <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden">
                  <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E2E8F0] text-[12.5px] font-bold text-[#0A2352]">
                    Tenaga Administrasi (TU) ({previewData.tuValid.length} data baru)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12.5px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[#51607A] text-[11px] uppercase">
                          <th className="py-2 px-3">Penempatan</th>
                          <th className="py-2 px-3">Nama</th>
                          <th className="py-2 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {previewData.tuValid.map((row, idx) => (
                          <tr key={`${row.penempatan}-${idx}`}>
                            <td className="py-2 px-3 font-semibold text-[#0F1B33]">{row.penempatan}</td>
                            <td className="py-2 px-3 text-[#51607A]">{row.nama}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  row.status === 'Aktif'
                                    ? 'bg-[#DDF5E6] text-[#0E5A2B]'
                                    : 'bg-[#EEF1F6] text-[#51607A]'
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {duplicateTotal > 0 && (
                <div className="border border-[#FDE68A] bg-[#FFFBEB] rounded-[12px] p-3.5 text-[12px] text-[#92400E]">
                  <p className="font-bold mb-1">Data duplikat yang dilewati ({duplicateTotal}):</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {previewData.prodiDuplicates.map((d, i) => (
                      <li key={`dp-${i}`}>
                        Prodi {d.kode} ({d.nama}) — {d.reason}
                      </li>
                    ))}
                    {previewData.tuDuplicates.map((d, i) => (
                      <li key={`dt-${i}`}>
                        {d.penempatan} ({d.nama}) — {d.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {validTotal === 0 && (
                <div className="p-4 bg-[#EEF1F6] rounded-[12px] text-[13px] text-[#51607A] text-center font-medium">
                  Semua data pada file Excel sudah terdaftar di sistem (tidak ada data baru untuk ditambahkan).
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
                disabled={validTotal === 0}
                className="h-[42px] px-5 bg-[#FFB020] hover:bg-[#EAA11A] text-[#0A2352] font-bold text-[13.5px] rounded-[10px] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check size={16} strokeWidth={2.5} />
                <span>Konfirmasi Import ({validTotal})</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: VALIDATION ERROR */}
        {step === 'error' && (
          <div className="p-6">
            <div className="bg-[#FFE9BF] border border-[#F59E0B]/30 rounded-[12px] p-4 flex items-start gap-3 text-[13px] text-[#6B4400] font-medium leading-relaxed mb-4">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>
                Terdapat kesalahan pada file Excel ({errorList.length} masalah). Tidak ada data yang disimpan. Perbaiki file lalu unggah ulang.
              </span>
            </div>

            <div className="border border-[#E2E8F0] rounded-[12px] p-3 max-h-56 overflow-y-auto space-y-2 mb-6">
              {errorList.map((err, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-[12.5px] py-1.5 px-2.5 rounded hover:bg-slate-50"
                >
                  <span className="font-bold text-[#0A2352] shrink-0">
                    [{err.sheet}] Baris {err.row}:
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

  return typeof document !== 'undefined'
    ? createPortal(dialogContent, document.body)
    : dialogContent;
};

export default SdmImportDialog;
