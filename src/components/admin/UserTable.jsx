import React from 'react';
import { Pencil, Trash2, Loader2, UserX } from 'lucide-react';
import { USER_STATUS, PAGE_SIZE, getRoleLabel } from '../../constants/userConstants';

const UserTable = ({
  users,
  currentPage = 1,
  isLoading,
  onEdit,
  onDelete,
  onResetFilters
}) => {
  // Only show full placeholder loader on initial empty load
  if (isLoading && (!users || users.length === 0)) {
    return (
      <div className="bg-white border border-line rounded-[14px] p-12 flex flex-col items-center justify-center text-slate min-h-[360px]">
        <Loader2 size={32} className="animate-spin text-royal-blue mb-3" />
        <p className="text-[14px] font-medium">Memuat data pengguna...</p>
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="bg-white border border-line rounded-[14px] p-12 flex flex-col items-center justify-center text-center min-h-[300px]">
        <div className="w-12 h-12 rounded-full bg-slate/10 flex items-center justify-center text-slate mb-3.5">
          <UserX size={24} />
        </div>
        <p className="text-[15px] font-semibold text-ink mb-1">
          Pengguna tidak ditemukan.
        </p>
        <p className="text-[13px] text-slate mb-4">
          Ubah kata kunci atau saringan peran.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="text-[13px] font-bold text-royal-blue hover:underline cursor-pointer"
        >
          Hapus saringan
        </button>
      </div>
    );
  }

  return (
    <div className={`w-full bg-white rounded-[14px] border border-line overflow-hidden shadow-2xs relative transition-opacity duration-150 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-line bg-white">
              <th scope="col" className="py-4 px-4 text-[13px] font-bold text-slate whitespace-nowrap text-center w-14">
                No.
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap">
                Nama lengkap
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap">
                Nama pengguna
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap">
                Surel
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap text-center">
                Peran
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap">
                Jurusan
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap text-center">
                Status akun
              </th>
              <th scope="col" className="py-4 px-5 text-[13px] font-bold text-slate whitespace-nowrap text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {users.map((row, index) => (
              <tr
                key={row.id}
                className="hover:bg-[#F9FBFF] transition-colors"
              >
                {/* No. */}
                <td className="py-4 px-4 text-[14px] font-semibold text-slate text-center whitespace-nowrap">
                  {(currentPage - 1) * PAGE_SIZE + index + 1}
                </td>

                {/* Nama lengkap + NIP/NIK */}
                <td className="py-4 px-5">
                  <div className="text-[14px] font-semibold text-ink leading-tight">
                    {row.name}
                  </div>
                  <div className="text-[12px] text-slate font-medium mt-0.5">
                    {row.nipNik}
                  </div>
                </td>

                {/* Nama pengguna */}
                <td className="py-4 px-5 text-[14px] text-ink font-medium">
                  {row.username}
                </td>

                {/* Surel */}
                <td className="py-4 px-5 text-[14px] text-ink">
                  <a
                    href={`mailto:${row.email}`}
                    className="hover:text-royal-blue underline decoration-slate/30 underline-offset-2 transition-colors"
                  >
                    {row.email}
                  </a>
                </td>

                {/* Peran */}
                <td className="py-4 px-5 text-center">
                  <span className="text-[13px] font-semibold text-royal-blue whitespace-nowrap">
                    {getRoleLabel(row.role)}
                  </span>
                </td>

                {/* Jurusan */}
                <td className="py-4 px-5 text-[13px] font-medium text-ink whitespace-nowrap">
                  {row.jurusan || '—'}
                </td>

                {/* Status akun */}
                <td className="py-4 px-5 text-center">
                  {row.status === USER_STATUS.ACTIVE ? (
                    <span className="inline-flex px-3 py-1 bg-success-bg text-success-text text-[13px] font-semibold rounded-full">
                      Aktif
                    </span>
                  ) : (
                    <span className="inline-flex px-3 py-1 bg-disabled-bg text-slate text-[13px] font-semibold rounded-full">
                      Nonaktif
                    </span>
                  )}
                </td>

                {/* Aksi */}
                <td className="py-4 px-5 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="h-[34px] w-[34px] border border-line rounded-[8px] bg-white text-navy hover:bg-slate/5 transition-colors inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-royal-blue cursor-pointer"
                      title="Ubah data pengguna"
                      aria-label="Ubah data pengguna"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      className="h-[34px] w-[34px] border border-line rounded-[8px] bg-white text-danger hover:bg-danger/5 transition-colors inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-danger cursor-pointer"
                      title="Hapus data pengguna"
                      aria-label="Hapus data pengguna"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
