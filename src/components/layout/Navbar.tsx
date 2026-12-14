import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Printer, 
  UserCheck, 
  Calendar, 
  HelpCircle,
  Database,
  ShieldCheck,
  Menu
} from 'lucide-react';
import { NavTab } from './Sidebar';
import { SchoolProfile, UserAccount } from '../../types/bk';
import { FirebaseUser } from '../../utils/firebase';

interface NavbarProps {
  activeTab: NavTab;
  activeSubTab?: string;
  schoolProfile: SchoolProfile;
  currentUser: UserAccount;
  onOpenSwitchUser: () => void;
  onQuickPrint: () => void;
  isSupabaseConfigured: boolean;
  firebaseUser?: FirebaseUser | null;
  onToggleMobileSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  activeSubTab,
  schoolProfile,
  currentUser,
  onOpenSwitchUser,
  onQuickPrint,
  isSupabaseConfigured,
  firebaseUser,
  onToggleMobileSidebar
}) => {
  const tabTitles: Record<NavTab, { title: string; category: string; menuName: string }> = {
    dashboard: { title: 'Statistik & Ringkasan Bimbingan Konseling', category: 'Beranda', menuName: 'Dashboard' },
    students: { title: 'Buku Induk Pribadi Siswa & Sosiometri', category: 'Data Pokok', menuName: 'Data Kesiswaan' },
    attendance: { title: 'Kehadiran Harian Siswa (Sakit, Izin, Alpa)', category: 'Kehadiran', menuName: 'Absensi Siswa' },
    services: { title: 'Buku Agenda & Layanan Konseling', category: 'Modul Inti', menuName: 'Layanan BK' },
    cases: { title: 'Penanganan Kasus, Panggilan Ortu & Kunjungan Rumah', category: 'Layanan Khusus', menuName: 'Kasus & Panggilan' },
    planning: { title: 'Program Tahunan (PROTA), Semester (PROMES) & RPL', category: 'Kurikulum', menuName: 'Perencanaan BK' },
    assessment: { title: 'Instrumen Kebutuhan Siswa (AUM / IKMS / DCM)', category: 'Analisis', menuName: 'Asesmen Kebutuhan' },
    reports: { title: 'Laporan Pelaksanaan Program (LAPELPROG)', category: 'Akuntabilitas', menuName: 'Laporan LAPELPROG' },
    settings: { title: 'Konfigurasi Aplikasi & Kop Surat Resmi', category: 'Sistem', menuName: 'Pengaturan' }
  };

  const subTitles: Record<string, string> = {
    // students
    roster: 'Buku Induk & Biodata Siswa',
    sociometry: 'Sosiometri & Relasi Sosial Siswa',
    // attendance
    daily: 'Input Absensi Harian Siswa',
    monthly: 'Rekapitulasi Bulanan Absensi Siswa (H / S / I / A)',
    recap: 'Rekapitulasi Kehadiran (Sakit, Izin, Alpa)',
    // services
    agenda: 'Buku Agenda Harian Guru BK',
    individual: 'Layanan Konseling Individual',
    group: 'Layanan Konseling Kelompok',
    classical: 'Layanan Bimbingan Klasikal',
    // cases
    cases: 'Buku Catatan Kasus Siswa',
    notices: 'Surat Panggilan Orang Tua / Wali',
    homevisit: 'Berita Acara Kunjungan Rumah (Home Visit)',
    guestbook: 'Buku Tamu & Konsultasi Orang Tua',
    // planning
    rpl: 'Rencana Pelaksanaan Layanan (RPL BK)',
    protapromes: 'Program Tahunan (PROTA) & Semester (PROMES)',
    weekly: 'Jadwal Pelayanan Mingguan',
    // assessment
    summary: 'Hasil & Analisis Kebutuhan Siswa',
    input: 'Input Instrumen Asesmen (AUM / IKMS / DCM)',
    // reports
    lapelprog: 'Rekapitulasi Kinerja LAPELPROG',
    export: 'Ekspor Excel & Dokumen Resmi PDF',
    // settings
    profile: 'Identitas Sekolah & Logo Kop Surat Resmi',
    officials: 'Pejabat Penandatangan Dokumen BK',
    backup: 'Cadangan & Hapus Data Bawaan (Kosongkan Database)',
    cloud: 'Koneksi Cloud Firebase Firestore',
    sheets: 'Cloud Data Google Spreadsheet (Simpan & Tarik Data)'
  };

  const currentInfo = tabTitles[activeTab];
  const activeSubTitle = activeSubTab ? subTitles[activeSubTab] : null;

  const todayStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between gap-4 md:gap-6 shrink-0 no-print select-none">
      {/* Left Area: Mobile Menu Toggle + Breadcrumbs & Active Title */}
      <div className="flex items-center gap-3 min-w-0">
        {onToggleMobileSidebar && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleMobileSidebar}
            className="md:hidden p-2 -ml-1 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            title="Buka Menu Aplikasi"
            aria-label="Buka Menu Aplikasi"
          >
            <Menu className="w-5 h-5 text-slate-700" />
          </motion.button>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden sm:inline truncate max-w-[140px]">{schoolProfile.schoolName}</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <span className="text-slate-600 font-medium truncate">{currentInfo.menuName}</span>
            {activeSubTitle && (
              <motion.div
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-1 min-w-0"
              >
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60 truncate max-w-[160px]">
                  {activeSubTitle}
                </span>
              </motion.div>
            )}
          </div>
          <AnimatePresence mode="wait">
            <motion.h2 
              key={activeSubTitle || currentInfo.title}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="text-sm md:text-base font-bold text-slate-900 truncate tracking-tight mt-0.5"
            >
              {activeSubTitle || currentInfo.title}
            </motion.h2>
          </AnimatePresence>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Firebase Cloud Status */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenSwitchUser}
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors shadow-2xs ${
            firebaseUser 
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100' 
              : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
          }`}
          title="Status Sinkronisasi Firebase Firestore Cloud"
        >
          <span className={`w-2 h-2 rounded-full ${firebaseUser ? 'bg-emerald-600 animate-pulse' : 'bg-amber-500'}`}></span>
          <span className="truncate max-w-[190px]">
            {firebaseUser ? `Firebase Online (${firebaseUser.displayName?.split(' ')[0] || 'Aktif'})` : 'Firebase Siap · Masuk'}
          </span>
        </motion.button>

        {/* Date */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600 px-2.5 py-1 rounded bg-slate-100">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span>{todayStr}</span>
        </div>

        {/* Quick Print Page */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onQuickPrint}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-colors shadow-2xs"
          title="Cetak Halaman Ini ke PDF / Printer Resmi"
        >
          <Printer className="w-4 h-4 text-slate-600" />
          <span className="hidden sm:inline">Cetak PDF</span>
        </motion.button>

        {/* Counselor Account Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenSwitchUser}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors border border-slate-200"
          title="Ganti Akun Guru BK / Kepala Sekolah"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="max-w-[130px] truncate">{currentUser.name.split(',')[0]}</span>
        </motion.button>
      </div>
    </header>
  );
};
