import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Landing from './pages/Landing';
import Forbidden from './pages/Forbidden';
import NotFound from './pages/NotFound';
import BerandaDosen from './pages/BerandaDosen';
import UserManagementPage from './pages/admin/UserManagementPage';
import CurriculumPage from './pages/kps/CurriculumPage';
import CompetencyFormPage from './pages/tu/CompetencyFormPage';
import CreateCompetencyFormPage from './pages/tu/CreateCompetencyFormPage';
import CompetencyRecapPage from './pages/tu/CompetencyRecapPage';
import SarprasPage from './pages/laboran/SarprasPage';
import LaboranCompetencyPage from './pages/laboran/LaboranCompetencyPage';
import RekapKompetensiPage from './pages/kajur/RekapKompetensiPage';
import AnalisisGapPage from './pages/kajur/AnalisisGapPage';
import RekomendasiPenugasanPage from './pages/kajur/RekomendasiPenugasanPage';
import AnalisisGapSekjurPage from './pages/sekjur/AnalisisGapSekjurPage';
import DistribusiIBPPRPage from './pages/sekjur/DistribusiIBPPRPage';
import KelolaSdmSekjurPage from './pages/sekjur/KelolaSdmSekjurPage';
import RekapKompetensiSekjurPage from './pages/sekjur/RekapKompetensiSekjurPage';
import DistribusiBebanPage from './pages/sekjur/DistribusiBebanPage';
import PemetaanDosenWaliPage from './pages/sekjur/PemetaanDosenWaliPage';
import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  useEffect(() => {
    let isLocked = false;
    let lockedScrollX = 0;
    let lockedScrollY = 0;

    const getVisibleBackdropModals = () => {
      const overlays = document.querySelectorAll('.fixed.inset-0');
      const visible = [];
      for (const el of overlays) {
        const style = window.getComputedStyle(el);
        if (style.display !== 'none' && style.visibility !== 'hidden' && style.pointerEvents !== 'none') {
          visible.push(el);
        }
      }
      return visible;
    };

    const isScrollableInsideModal = (target, deltaY = 0) => {
      if (!(target instanceof Element)) return false;
      const modalOverlay = target.closest('.fixed.inset-0');
      if (!modalOverlay) return false;

      let node = target;
      while (node && node !== modalOverlay) {
        const style = window.getComputedStyle(node);
        const canScrollY =
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          node.scrollHeight > node.clientHeight;
        if (canScrollY) {
          if (deltaY === 0) return true;
          const atTop = node.scrollTop <= 0 && deltaY < 0;
          const atBottom =
            node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
          if (!atTop && !atBottom) return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const handleWheel = (e) => {
      if (!isLocked) return;
      if (!isScrollableInsideModal(e.target, e.deltaY)) {
        e.preventDefault();
      }
    };

    const handleTouchMove = (e) => {
      if (!isLocked) return;
      if (!isScrollableInsideModal(e.target, 0)) {
        e.preventDefault();
      }
    };

    const handleWindowScroll = () => {
      if (!isLocked) return;
      if (window.scrollX !== lockedScrollX || window.scrollY !== lockedScrollY) {
        window.scrollTo(lockedScrollX, lockedScrollY);
      }
    };

    const syncScrollLock = () => {
      const shouldLock = getVisibleBackdropModals().length > 0;
      if (shouldLock && !isLocked) {
        lockedScrollX = window.scrollX;
        lockedScrollY = window.scrollY;
        document.documentElement.classList.add('modal-scroll-locked');
        document.body.classList.add('modal-scroll-locked');
        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('scroll', handleWindowScroll, { passive: true });
        isLocked = true;
      } else if (!shouldLock && isLocked) {
        document.documentElement.classList.remove('modal-scroll-locked');
        document.body.classList.remove('modal-scroll-locked');
        window.removeEventListener('wheel', handleWheel);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('scroll', handleWindowScroll);
        isLocked = false;
      }
    };

    syncScrollLock();

    const observer = new MutationObserver(syncScrollLock);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
    window.addEventListener('resize', syncScrollLock);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncScrollLock);
      if (isLocked) {
        document.documentElement.classList.remove('modal-scroll-locked');
        document.body.classList.remove('modal-scroll-locked');
        window.removeEventListener('wheel', handleWheel);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('scroll', handleWindowScroll);
      }
    };
  }, []);

  return (
    <AuthProvider>
      <div className="font-sans text-primary bg-background min-h-screen">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="/404" element={<NotFound />} />

          {/* Protected Routes per Role */}
          <Route element={<ProtectedRoute allowedRole="Admin" />}>
            <Route path="/admin" element={<UserManagementPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Tata Usaha" />}>
            <Route path="/tu" element={<Navigate to="/tu/formulir-kompetensi" replace />} />
            <Route path="/tu/formulir" element={<Navigate to="/tu/formulir-kompetensi" replace />} />
            <Route path="/tu/formulir-kompetensi" element={<CompetencyFormPage />} />
            <Route path="/tu/buat" element={<Navigate to="/tu/formulir-kompetensi/buat" replace />} />
            <Route path="/tu/formulir-kompetensi/buat" element={<CreateCompetencyFormPage />} />
            <Route path="/tu/rekap" element={<Navigate to="/tu/rekap-kompetensi" replace />} />
            <Route path="/tu/rekap-kompetensi" element={<CompetencyRecapPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="KPS" />}>
            <Route path="/kps" element={<CurriculumPage />} />
            <Route path="/data-kurikulum" element={<CurriculumPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Laboran" />}>
            <Route path="/laboran" element={<Navigate to="/laboran/sarana-dan-prasarana" replace />} />
            <Route path="/laboran/sarpras" element={<Navigate to="/laboran/sarana-dan-prasarana" replace />} />
            <Route path="/laboran/sarana-dan-prasarana" element={<SarprasPage />} />
            <Route path="/laboran/kompetensi" element={<Navigate to="/laboran/formulir-kompetensi" replace />} />
            <Route path="/laboran/formulir-kompetensi" element={<LaboranCompetencyPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Sekjur" />}>
            <Route path="/sekjur" element={<Navigate to="/sekjur/kelola-sdm-jurusan" replace />} />
            <Route path="/sekjur/kelola-sdm" element={<Navigate to="/sekjur/kelola-sdm-jurusan" replace />} />
            <Route path="/sekjur/kelola-sdm-jurusan" element={<KelolaSdmSekjurPage />} />
            <Route path="/sekjur/rekap-kompetensi" element={<RekapKompetensiSekjurPage />} />
            <Route path="/sekjur/distribusi-beban" element={<Navigate to="/sekjur/distribusi-beban-pengajar" replace />} />
            <Route path="/sekjur/distribusi-beban-pengajar" element={<DistribusiBebanPage />} />
            <Route path="/sekjur/pemetaan-dosen-wali" element={<PemetaanDosenWaliPage />} />
            <Route path="/sekjur/analisis-gap" element={<AnalisisGapSekjurPage />} />
            <Route path="/sekjur/distribusi-ibppr" element={<DistribusiIBPPRPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Kajur" />}>
            <Route path="/kajur" element={<Navigate to="/kajur/rekap-kompetensi" replace />} />
            <Route path="/kajur/rekap-kompetensi" element={<RekapKompetensiPage />} />
            <Route path="/kajur/analisis-gap" element={<AnalisisGapPage />} />
            <Route path="/kajur/rekomendasi" element={<Navigate to="/kajur/rekomendasi-penugasan" replace />} />
            <Route path="/kajur/rekomendasi-penugasan" element={<RekomendasiPenugasanPage />} />
            <Route path="/rekap-kompetensi-kajur" element={<Navigate to="/kajur/rekap-kompetensi" replace />} />
            <Route path="/analisis-gap-kajur" element={<Navigate to="/kajur/analisis-gap" replace />} />
            <Route path="/rekomendasi-penugasan-kajur" element={<Navigate to="/kajur/rekomendasi-penugasan" replace />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="Dosen" />}>
            <Route path="/dosen" element={<BerandaDosen />} />
            <Route path="/beranda-dosen" element={<BerandaDosen />} />
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
