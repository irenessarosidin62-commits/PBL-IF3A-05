import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SekjurNavbar from '../../components/sekjur/SekjurNavbar';
import SekjurSidebar from '../../components/sekjur/SekjurSidebar';

const PemetaanDosenWaliPage = () => {
  const { user } = useAuth();
  const userName = user?.name || 'Qeysha Nadine';
  const userNik = user?.nik || user?.nip || 'sekjur123';
  const userRole =
    user?.role === 'Sekjur' || !user ? 'Sekretaris Jurusan' : user.role;

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('wali');

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex flex-col font-sans text-[#0F1B33]">
      <SekjurNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      <div className="flex-1 flex w-full relative">
        <SekjurSidebar
          isOpen={isSidebarOpen}
          activeMenu={activeMenu}
          onSelectMenu={(menuId) => setActiveMenu(menuId)}
        />

        <main className="flex-1 min-w-0 transition-all duration-300 ease-in-out pl-4 pr-6 sm:pl-6 sm:pr-10 lg:pl-8 lg:pr-12 py-6 sm:py-8 w-full">
          <div className="w-full max-w-[1200px] mx-auto space-y-6">
            <div>
              <h2 className="text-2xl sm:text-[27px] font-bold text-[#0A2352] tracking-tight leading-tight">
                Pemetaan Dosen Wali
              </h2>
              <p className="text-[13px] sm:text-[14px] text-[#51607A] font-medium mt-1">
                {userName} • {userRole} Teknik Informatika • NIP {userNik}
              </p>
            </div>

            <section className="bg-white rounded-[16px] border border-[#D8E0EE] p-8 shadow-[0_2px_12px_rgba(10,35,82,0.03)] text-center">
              <div className="w-12 h-12 rounded-full bg-[#EEF4FF] text-[#1B4FD8] flex items-center justify-center mx-auto mb-3">
                <GraduationCap size={24} />
              </div>
              <h3 className="text-[17px] font-bold text-[#0A2352]">
                Halaman Pemetaan Dosen Wali
              </h3>
              <p className="text-[13.5px] text-[#51607A] max-w-md mx-auto mt-1.5 leading-relaxed">
                Gunakan menu ini untuk memetakan dosen wali per program studi, angkatan, dan kelas.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PemetaanDosenWaliPage;
