import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  AlertTriangle, 
  CalendarRange, 
  ClipboardCheck, 
  FileText, 
  Settings, 
  GraduationCap,
  ChevronDown,
  ChevronRight,
  CircleDot,
  FileSpreadsheet,
  Network,
  CalendarDays,
  User,
  UserCheck,
  Megaphone,
  Mail,
  Home,
  BookMarked,
  Layers,
  Clock,
  Sparkles,
  BarChart3,
  Building2,
  Database,
  Cloud,
  ShieldCheck,
  X,
  CalendarCheck,
  ClipboardList
} from 'lucide-react';
import { SchoolProfile, UserAccount } from '../../types/bk';

export type NavTab = 
  | 'dashboard' 
  | 'students' 
  | 'attendance'
  | 'services' 
  | 'cases' 
  | 'planning' 
  | 'assessment' 
  | 'reports' 
  | 'settings';

export interface SubMenuItem {
  id: string;
  label: string;
  shortLabel?: string;
  icon?: any;
  badge?: string | number;
}

export interface MenuItem {
  id: NavTab;
  label: string;
  category: string;
  icon: any;
  badge?: string | number;
  subItems?: SubMenuItem[];
}

interface SidebarProps {
  activeTab: NavTab;
  activeSubTab?: string;
  onSelectTab: (tab: NavTab, subTab?: string) => void;
  schoolProfile: SchoolProfile;
  currentUser: UserAccount;
  totalPendingCases: number;
  todayAgendasCount: number;
  todayAbsentCount?: number;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  activeSubTab,
  onSelectTab,
  schoolProfile,
  currentUser,
  totalPendingCases,
  todayAgendasCount,
  todayAbsentCount = 0,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const menuList: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      category: 'Beranda',
      icon: LayoutDashboard,
      badge: todayAgendasCount > 0 ? `${todayAgendasCount} Agenda` : undefined
    },
    {
      id: 'students',
      label: 'Data Kesiswaan',
      category: 'Data Pokok',
      icon: Users,
      subItems: [
        { id: 'roster', label: 'Buku Induk & Biodata Siswa', icon: User },
        { id: 'sociometry', label: 'Sosiometri Siswa', icon: Network }
      ]
    },
    {
      id: 'attendance',
      label: 'Absensi Siswa',
      category: 'Kehadiran',
      icon: CalendarCheck,
      badge: todayAbsentCount > 0 ? `${todayAbsentCount} Absen` : undefined,
      subItems: [
        { id: 'daily', label: 'Input Absensi Harian', icon: CalendarCheck },
        { id: 'monthly', label: 'Rekapitulasi Bulanan', icon: CalendarDays },
        { id: 'recap', label: 'Rekapitulasi (Sakit/Izin/Alpa)', icon: ClipboardList }
      ]
    },
    {
      id: 'services',
      label: 'Layanan Konseling',
      category: 'Modul Inti',
      icon: BookOpen,
      subItems: [
        { id: 'agenda', label: 'Agenda Harian BK', icon: CalendarDays },
        { id: 'individual', label: 'Konseling Individu', icon: UserCheck },
        { id: 'group', label: 'Konseling Kelompok', icon: Users },
        { id: 'classical', label: 'Bimbingan Klasikal', icon: Megaphone }
      ]
    },
    {
      id: 'cases',
      label: 'Penanganan Kasus',
      category: 'Layanan Khusus',
      icon: AlertTriangle,
      badge: totalPendingCases > 0 ? `${totalPendingCases} Kasus` : undefined,
      subItems: [
        { id: 'cases', label: 'Buku Catatan Kasus', icon: AlertTriangle, badge: totalPendingCases > 0 ? totalPendingCases : undefined },
        { id: 'notices', label: 'Surat Panggilan Orang Tua', icon: Mail },
        { id: 'homevisit', label: 'Kunjungan Rumah (Home Visit)', icon: Home },
        { id: 'guestbook', label: 'Buku Tamu & Konsultasi', icon: BookMarked }
      ]
    },
    {
      id: 'planning',
      label: 'Perencanaan BK',
      category: 'Kurikulum',
      icon: CalendarRange,
      subItems: [
        { id: 'rpl', label: 'Rencana Pelaksanaan Layanan (RPL)', icon: Sparkles },
        { id: 'protapromes', label: 'PROTA & PROMES BK', icon: Layers },
        { id: 'weekly', label: 'Jadwal Pelayanan Mingguan', icon: Clock }
      ]
    },
    {
      id: 'assessment',
      label: 'Asesmen Kebutuhan',
      category: 'Analisis',
      icon: ClipboardCheck,
      subItems: [
        { id: 'summary', label: 'Hasil Analisis Kebutuhan', icon: BarChart3 },
        { id: 'input', label: 'Input Instrumen (AUM/IKMS/DCM)', icon: ClipboardCheck }
      ]
    },
    {
      id: 'reports',
      label: 'Laporan (LAPELPROG)',
      category: 'Akuntabilitas',
      icon: FileText,
      subItems: [
        { id: 'summary', label: 'Rekapitulasi Semester', icon: FileText },
        { id: 'export', label: 'Ekspor Excel & Dokumen Cetak', icon: FileSpreadsheet }
      ]
    },
    {
      id: 'settings',
      label: 'Pengaturan & Profil',
      category: 'Sistem',
      icon: Settings,
      subItems: [
        { id: 'profile', label: 'Identitas Sekolah & Logo Kop', icon: Building2 },
        { id: 'officials', label: 'Pejabat Penandatangan', icon: ShieldCheck },
        { id: 'backup', label: 'Cadangan & Hapus Data Bawaan', icon: Database },
        { id: 'cloud', label: 'Koneksi Cloud Firebase', icon: Cloud },
        { id: 'sheets', label: 'Cloud Google Spreadsheet', icon: FileSpreadsheet }
      ]
    }
  ];

  // State to track expanded accordion menus
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(() => ({
    [activeTab]: true,
    students: false,
    attendance: false,
    services: false,
    cases: false,
    planning: false,
    assessment: false,
    reports: false,
    settings: false
  }));

  // Automatically expand active menu whenever activeTab changes
  useEffect(() => {
    setExpandedMenus((prev) => ({
      ...prev,
      [activeTab]: true
    }));
  }, [activeTab]);

  const toggleMenu = (menuId: NavTab, hasSubItems: boolean, firstSubId?: string) => {
    if (!hasSubItems) {
      onSelectTab(menuId);
      onCloseMobile?.();
      return;
    }

    // Toggle menu accordion open/close
    setExpandedMenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));

    // If switching to a new menu, activate it with its first sub-menu item
    if (activeTab !== menuId) {
      onSelectTab(menuId, firstSubId);
    }
  };

  const handleSubItemClick = (menuId: NavTab, subId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectTab(menuId, subId);
    onCloseMobile?.();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 md:hidden transition-opacity"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800 select-none no-print shadow-2xl transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/40">
          <div className="flex items-center gap-3 overflow-hidden min-w-0">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shrink-0 overflow-hidden border border-emerald-500/30"
            >
              {schoolProfile.logoUrl ? (
                <img 
                  src={schoolProfile.logoUrl} 
                  alt="Logo Sekolah" 
                  className="w-full h-full object-contain p-1 bg-white rounded-lg" 
                />
              ) : (
                <GraduationCap className="w-5 h-5" />
              )}
            </motion.div>
            <div className="overflow-hidden min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-white truncate">
                  Guru BK 2
                </span>
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-500/30">
                  SMPN
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {schoolProfile.schoolName}
              </p>
            </div>
          </div>

          {/* Close button on mobile screens */}
          {onCloseMobile && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onCloseMobile}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
              title="Tutup Menu"
              aria-label="Tutup Menu"
            >
              <X className="w-5 h-5" />
            </motion.button>
          )}
        </div>

      {/* Navigation Header Title */}
      <div className="px-4 pt-3.5 pb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
        <span>Menu & Sub-Menu BK</span>
        <span className="text-[10px] font-normal text-slate-500 lowercase">{menuList.length} modul</span>
      </div>

      {/* Navigation Menus & Sub-Menus Links */}
      <div className="flex-1 py-1 px-3 space-y-1 overflow-y-auto">
        {menuList.map((item) => {
          const Icon = item.icon;
          const isCurrentActiveMenu = activeTab === item.id;
          const hasSubItems = !!(item.subItems && item.subItems.length > 0);
          const isExpanded = !!expandedMenus[item.id];
          const firstSubId = hasSubItems ? item.subItems![0].id : undefined;

          return (
            <div key={item.id} className="rounded-lg transition-colors">
              {/* Main Menu Button */}
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleMenu(item.id, hasSubItems, firstSubId)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-all group ${
                  isCurrentActiveMenu
                    ? 'bg-slate-800 text-white font-bold shadow-2xs border border-slate-700/80'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                    isCurrentActiveMenu
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200 group-hover:bg-slate-700'
                  }`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate tracking-tight">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium ${
                        isCurrentActiveMenu
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {hasSubItems && (
                    <motion.div 
                      animate={{ rotate: isExpanded ? 0 : 0 }}
                      className="text-slate-400 p-0.5"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300" />
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.button>

              {/* Sub-Menu Drawer */}
              <AnimatePresence>
                {hasSubItems && isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="ml-4 pl-3.5 border-l-2 border-slate-800/90 py-1 space-y-1 my-1 overflow-hidden"
                  >
                    {item.subItems!.map((sub) => {
                      const isSubActive = isCurrentActiveMenu && activeSubTab === sub.id;
                      const SubIcon = sub.icon || CircleDot;

                      return (
                        <motion.button
                          key={sub.id}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={(e) => handleSubItemClick(item.id, sub.id, e)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-left text-[11.5px] transition-all group ${
                            isSubActive
                              ? 'bg-emerald-600 text-white font-bold shadow-xs'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <SubIcon className={`w-3.5 h-3.5 shrink-0 ${
                              isSubActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'
                            }`} />
                            <span className="truncate leading-tight">{sub.label}</span>
                          </div>

                          {sub.badge && (
                            <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                              isSubActive ? 'bg-white text-emerald-800' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            }`}>
                              {sub.badge}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Counselor Profile Footer */}
      <div className="p-3.5 border-t border-slate-800 bg-slate-950/70">
        <div className="flex items-center gap-2.5">
          <motion.div 
            whileHover={{ rotate: 10 }}
            className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0"
          >
            {currentUser.name.charAt(0)}
          </motion.div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{currentUser.role}</p>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
          <span>T.A {schoolProfile.academicYear}</span>
          <span className="font-semibold text-emerald-400">Sem. {schoolProfile.currentSemester}</span>
        </div>
      </div>
    </aside>
    </>
  );
};
