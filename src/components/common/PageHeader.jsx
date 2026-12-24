import React from 'react';

/**
 * Header standar halaman SIAP-PBM (mengacu pada pola /sekjur/kelola-sdm).
 * Kiri: judul navy + subtitle "{Nama Lengkap} • {Jabatan}".
 * Kanan: tombol aksi atau filter halaman (turun ke bawah judul pada layar kecil).
 */
export function PageHeader({ title, subtitle, actions, className = 'mb-6' }) {
  return (
    <div
      className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${className}`.trim()}
    >
      <div className="min-w-0">
        <h2 className="text-2xl sm:text-[27px] font-bold text-[#0A2352] tracking-tight leading-tight">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-[13px] sm:text-[14px] text-[#51607A] font-medium mt-1">
            {subtitle}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      ) : null}
    </div>
  );
}

export default PageHeader;
