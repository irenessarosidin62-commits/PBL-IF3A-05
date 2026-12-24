import React from 'react';
import { Pencil, Building2 } from 'lucide-react';
import {
  SARPRAS_PAGE_SIZE,
  getStatusMeta,
} from '../../constants/sarprasConstants';

const SarprasTable = ({
  rooms = [],
  onEdit,
  showActions = true,
  isLoading = false,
  currentPage = 1,
  pageSize = SARPRAS_PAGE_SIZE,
}) => {
  return (
    <div className="w-full bg-white rounded-[14px] border border-line overflow-hidden shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px] lg:min-w-0">
          <thead>
            <tr className="border-b border-line bg-white text-slate">
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3 text-[12.5px] font-bold text-center whitespace-nowrap w-11"
              >
                No
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] font-bold whitespace-nowrap"
              >
                Kode ruang
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] font-bold whitespace-nowrap"
              >
                Nama ruang
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] font-bold whitespace-nowrap"
              >
                Kategori
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] font-bold whitespace-nowrap"
              >
                Fasilitas
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3 text-[12.5px] font-bold text-center whitespace-nowrap"
              >
                Kapasitas
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] font-bold whitespace-nowrap"
              >
                Lokasi
              </th>
              <th
                scope="col"
                className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] font-bold text-center whitespace-nowrap"
              >
                Status
              </th>
              {showActions && (
                <th
                  scope="col"
                  className="py-3.5 px-2.5 xl:px-3 text-[12.5px] font-bold text-center whitespace-nowrap"
                >
                  Aksi
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {isLoading ? (
              <tr>
                <td
                  colSpan={showActions ? 9 : 8}
                  className="py-12 text-center text-slate text-[14px]"
                >
                  Memuat data sarana dan prasarana...
                </td>
              </tr>
            ) : rooms.length === 0 ? (
              <tr>
                <td
                  colSpan={showActions ? 9 : 8}
                  className="py-12 text-center text-slate"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Building2 size={32} className="text-slate/40" />
                    <p className="text-[14px] font-medium text-slate">
                      Tidak ada data sarana dan prasarana yang cocok dengan filter atau pencarian.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              rooms.map((room, index) => {
                const statusMeta = getStatusMeta(room.status);
                const locationText = `${room.building || 'Gedung Utama'}, lantai ${room.floor || 1}`;
                const rowNumber = (currentPage - 1) * pageSize + index + 1;

                return (
                  <tr
                    key={room.id}
                    className="hover:bg-slate/5 transition-colors duration-150"
                  >
                    {/* No */}
                    <td className="py-3.5 px-2.5 xl:px-3 text-[13.5px] text-slate font-medium text-center whitespace-nowrap">
                      {rowNumber}
                    </td>

                    {/* Kode ruang */}
                    <td className="py-3.5 px-2.5 xl:px-3.5 text-[13.5px] font-semibold text-ink whitespace-nowrap">
                      {room.code}
                    </td>

                    {/* Nama ruang */}
                    <td className="py-3.5 px-2.5 xl:px-3.5 text-[13.5px] text-ink font-normal leading-snug">
                      {room.name}
                    </td>

                    {/* Kategori */}
                    <td className="py-3.5 px-2.5 xl:px-3.5 whitespace-nowrap">
                      <span className="inline-flex px-2.5 py-1 bg-tint text-royal-blue text-[12px] font-semibold rounded-full">
                        {room.category}
                      </span>
                    </td>

                    {/* Fasilitas */}
                    <td className="py-3.5 px-2.5 xl:px-3.5 text-[12.5px] text-slate leading-relaxed max-w-[230px]">
                      {room.facilities || '—'}
                    </td>

                    {/* Kapasitas */}
                    <td className="py-3.5 px-2.5 xl:px-3 text-[13.5px] text-slate text-center font-medium whitespace-nowrap">
                      {room.capacity}
                    </td>

                    {/* Lokasi */}
                    <td className="py-3.5 px-2.5 xl:px-3.5 text-[13px] text-slate leading-snug">
                      {locationText}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-2.5 xl:px-3.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded-full ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>

                    {/* Aksi: Icon-only */}
                    {showActions && (
                      <td className="py-3.5 px-2.5 xl:px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onEdit(room)}
                          className="w-8 h-8 xl:w-9 xl:h-9 border border-line rounded-[8px] bg-white text-navy hover:bg-tint hover:text-royal-blue hover:border-royal-blue/40 transition-colors inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue cursor-pointer"
                          title={`Ubah data ruang ${room.code}`}
                          aria-label={`Ubah data ruang ${room.code}`}
                        >
                          <Pencil size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SarprasTable;
