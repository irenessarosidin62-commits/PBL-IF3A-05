import React from 'react';
import { Upload, Download } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'h-[38px] px-4 text-[13px]',
  md: 'h-[42px] px-4 text-[13.5px]',
  lg: 'h-[44px] px-5 text-[14px]',
};

/**
 * Tombol standar Impor / Ekspor Excel SIAP-PBM.
 * Latar kuning (#FFB020), teks navy tebal (#0A2352), sudut membulat, ikon di kiri teks.
 */
export function ExcelButton({
  variant = 'export',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const isImport = variant === 'import';
  const Icon = isImport ? Upload : Download;
  const label = isImport ? 'Impor Excel' : 'Ekspor Excel';
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 ${sizeClass} bg-[#FFB020] hover:bg-[#EAA11A] active:scale-[0.98] text-[#0A2352] font-bold rounded-[10px] shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-[#FFB020] disabled:opacity-50 disabled:cursor-not-allowed ${className}`.trim()}
      {...props}
    >
      <Icon size={16} strokeWidth={2.3} className="shrink-0" />
      <span>{label}</span>
    </button>
  );
}

export function ImporExcelButton(props) {
  return <ExcelButton variant="import" {...props} />;
}

export function EksporExcelButton(props) {
  return <ExcelButton variant="export" {...props} />;
}

export default ExcelButton;
