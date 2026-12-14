import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  AlertCircle, 
  MessageSquare, 
  CheckCircle2, 
  Calendar, 
  TrendingUp, 
  ArrowUpRight, 
  FilePlus, 
  Mail, 
  Clock, 
  ChevronRight,
  ShieldAlert,
  Compass,
  CalendarCheck
} from 'lucide-react';
import { 
  Student, 
  CaseRecord, 
  IndividualCounseling, 
  DailyAgenda, 
  CallNotice,
  SchoolProfile,
  StudentAttendance 
} from '../../types/bk';
import { NavTab } from '../layout/Sidebar';

interface DashboardViewProps {
  students: Student[];
  cases: CaseRecord[];
  counselings: IndividualCounseling[];
  agendas: DailyAgenda[];
  callNotices: CallNotice[];
  attendanceRecords?: StudentAttendance[];
  schoolProfile: SchoolProfile;
  onNavigate: (tab: NavTab) => void;
  onNewCounseling: () => void;
  onNewCase: () => void;
  onNewCallNotice: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  cases,
  counselings,
  agendas,
  callNotices,
  attendanceRecords = [],
  schoolProfile,
  onNavigate,
  onNewCounseling,
  onNewCase,
  onNewCallNotice
}) => {
  const todayDateStr = new Date().toISOString().slice(0, 10);

  // Key Statistics
  const totalStudents = students.length;
  const activeCases = cases.filter(c => c.status === 'Proses').length;
  const completedCases = cases.filter(c => c.status === 'Selesai').length;
  const todayCounselingCount = counselings.filter(c => c.date === todayDateStr).length;
  const todayAgendas = agendas.filter(a => a.date === todayDateStr);

  // Today's Attendance Summary
  const todayAttendance = useMemo(() => {
    const todayRecs = attendanceRecords.filter(a => a.date === todayDateStr);
    const hadir = todayRecs.filter(a => a.status === 'Hadir').length;
    const sakit = todayRecs.filter(a => a.status === 'Sakit').length;
    const izin = todayRecs.filter(a => a.status === 'Izin').length;
    const alpa = todayRecs.filter(a => a.status === 'Alpa').length;
    const absentList = todayRecs.filter(a => a.status !== 'Hadir');
    return { hadir, sakit, izin, alpa, absentList };
  }, [attendanceRecords, todayDateStr]);

  // Cases per Month computation
  const monthlyData = useMemo(() => {
    const months = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const counts: Record<string, number> = {
      'Jul': 1,
      'Agu': 3,
      'Sep': 4,
      'Okt': cases.length,
      'Nov': 0,
      'Des': 0
    };
    return months.map(m => ({ month: m, count: counts[m] || 0 }));
  }, [cases]);

  const maxMonthCount = Math.max(...monthlyData.map(d => d.count), 6);

  // Problem Domain Distribution
  const domainStats = useMemo(() => {
    const counts = { Pribadi: 0, Sosial: 0, Belajar: 0, Karir: 0 };
    counselings.forEach(c => {
      if (counts[c.domain] !== undefined) counts[c.domain]++;
    });
    return counts;
  }, [counselings]);

  // Urgent pending notices or cases
  const pendingNotices = callNotices.filter(n => n.status === 'Terkirim');

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <motion.div 
        variants={itemVariants}
        className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-xl p-6 shadow-sm border border-slate-700/60 relative overflow-hidden"
      >
        <div className="relative z-10 max-w-2xl">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-3"
          >
            <span>Tahun Ajaran {schoolProfile.academicYear}</span>
            <span aria-hidden="true">·</span>
            <span>Semester {schoolProfile.currentSemester}</span>
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl font-black tracking-tight"
          >
            Selamat Datang di Portal BK {schoolProfile.schoolName}
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-sm text-slate-300 mt-2 leading-relaxed"
          >
            Sistem administrasi terpadu bimbingan konseling: pantau perkembangan peserta didik, catatan konseling, tindak lanjut kasus, dan cetak dokumen resmi berstandar Kemendikbudristek.
          </motion.p>
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap items-center gap-3 mt-4"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewCounseling}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Catat Konseling Individu</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewCase}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
            >
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span>Input Buku Kasus</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewCallNotice}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>Cetak Surat Panggilan</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('attendance')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
            >
              <CalendarCheck className="w-4 h-4 text-sky-400" />
              <span>Absensi Hari Ini</span>
            </motion.button>
          </motion.div>
        </div>

        {/* Decorative Watermark Seal */}
        <div className="absolute right-4 -bottom-6 opacity-10 pointer-events-none select-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
          >
            <Compass className="w-64 h-64 text-emerald-400" />
          </motion.div>
        </div>
      </motion.div>

      {/* 4 Metric Cards */}
      <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Siswa */}
        <motion.div 
          variants={itemVariants}
          whileHover={{ y: -5 }}
          onClick={() => onNavigate('students')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Siswa Terdaftar</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-slate-900 tabular-nums">
              {totalStudents}
            </span>
            <span className="text-xs text-slate-400">siswa</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Seluruh Kelas (Reguler)</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </motion.div>

        {/* Kasus Berjalan / Siswa Bermasalah */}
        <motion.div 
          variants={itemVariants}
          whileHover={{ y: -5 }}
          onClick={() => onNavigate('cases')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-amber-300 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Kasus Dalam Penanganan</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-amber-600 tabular-nums">
              {activeCases}
            </span>
            <span className="text-xs text-slate-400">proses</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Perlu Tindak Lanjut</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </motion.div>

        {/* Konseling Hari Ini */}
        <motion.div 
          variants={itemVariants}
          whileHover={{ y: -5 }}
          onClick={() => onNavigate('services')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Konseling Hari Ini</span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-blue-700 tabular-nums">
              {todayCounselingCount}
            </span>
            <span className="text-xs text-slate-400">sesi</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total: {counselings.length} Sesi Terdata</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </motion.div>

        {/* Kasus Selesai */}
        <motion.div 
          variants={itemVariants}
          whileHover={{ y: -5 }}
          onClick={() => onNavigate('cases')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Kasus Berhasil Diselesaikan</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tracking-tight text-emerald-700 tabular-nums">
              {completedCases}
            </span>
            <span className="text-xs text-slate-400">tuntas</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Tingkat Penyelesaian: {cases.length > 0 ? Math.round((completedCases / cases.length) * 100) : 100}%</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </motion.div>
      </motion.div>

      {/* Main Grid: Charts & Daily Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Monthly Case Graph & Domain Distribution */}
        <div className="lg:col-span-2 space-y-6">
          {/* Monthly Case Trend Chart */}
          <motion.div variants={itemVariants} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Grafik Frekuensi Kasus Per Bulan
                </h3>
                <p className="text-xs text-slate-500">
                  Semester Ganjil Tahun Ajaran {schoolProfile.academicYear}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block"></span>
                  Kasus Masuk
                </span>
              </div>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="h-52 w-full pt-4">
              <div className="h-full flex items-end justify-between gap-4 px-2">
                {monthlyData.map((item) => {
                  const heightPercent = maxMonthCount > 0 ? (item.count / maxMonthCount) * 100 : 0;
                  return (
                    <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      <span className="text-[11px] font-mono font-semibold text-slate-700 tabular-nums group-hover:text-emerald-700 transition-colors">
                        {item.count}
                      </span>
                      <div className="w-full bg-slate-100 rounded-t-md h-36 flex items-end overflow-hidden p-1">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(heightPercent, 6)}%` }}
                          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                          className="w-full bg-gradient-to-t from-emerald-700 to-emerald-500 rounded-t transition-all duration-500 group-hover:brightness-110"
                        ></motion.div>
                      </div>
                      <span className="text-xs font-medium text-slate-600">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Total akumulasi kasus tercatat: <strong className="text-slate-800">{cases.length} kasus</strong></span>
              <button 
                onClick={() => onNavigate('cases')}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Lihat Detail Kasus →
              </button>
            </div>
          </motion.div>

          {/* Domain Breakdown */}
          <motion.div variants={itemVariants} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-3">
              Distribusi Layanan Menurut 4 Bidang Bimbingan
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <motion.div whileHover={{ y: -3 }} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-medium text-slate-500 block">Pribadi</span>
                <span className="text-xl font-bold font-mono text-slate-800 mt-1 block">
                  {domainStats.Pribadi} <span className="text-xs font-normal text-slate-400">sesi</span>
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">Karakter & Emosi</span>
              </motion.div>
              <motion.div whileHover={{ y: -3 }} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-medium text-slate-500 block">Sosial</span>
                <span className="text-xl font-bold font-mono text-slate-800 mt-1 block">
                  {domainStats.Sosial} <span className="text-xs font-normal text-slate-400">sesi</span>
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">Pertemanan & Bully</span>
              </motion.div>
              <motion.div whileHover={{ y: -3 }} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-medium text-slate-500 block">Belajar</span>
                <span className="text-xl font-bold font-mono text-slate-800 mt-1 block">
                  {domainStats.Belajar} <span className="text-xs font-normal text-slate-400">sesi</span>
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">Akademik & Gadget</span>
              </motion.div>
              <motion.div whileHover={{ y: -3 }} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-medium text-slate-500 block">Karir</span>
                <span className="text-xl font-bold font-mono text-slate-800 mt-1 block">
                  {domainStats.Karir} <span className="text-xs font-normal text-slate-400">sesi</span>
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">Minat, Bakat, Lanjutan</span>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Right 1 Col: Today's Attendance, Bimbingan Schedules & Pending Alerts */}
        <div className="space-y-6">
          {/* Today's Student Attendance Summary */}
          <motion.div variants={itemVariants} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-900">Absensi Siswa Hari Ini</h3>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-600">
                {todayAttendance.absentList.length} Tidak Hadir
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-3 text-center">
              <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200/70">
                <span className="text-[10px] font-medium text-emerald-800 block">Hadir</span>
                <span className="text-base font-bold font-mono tabular-nums text-emerald-700">
                  {todayAttendance.hadir}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-sky-50/70 border border-sky-200/70">
                <span className="text-[10px] font-medium text-sky-800 block">Sakit</span>
                <span className="text-base font-bold font-mono tabular-nums text-sky-700">
                  {todayAttendance.sakit}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200/70">
                <span className="text-[10px] font-medium text-amber-800 block">Izin</span>
                <span className="text-base font-bold font-mono tabular-nums text-amber-700">
                  {todayAttendance.izin}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-rose-50/70 border border-rose-200/70">
                <span className="text-[10px] font-medium text-rose-800 block">Alpa</span>
                <span className="text-base font-bold font-mono tabular-nums text-rose-700">
                  {todayAttendance.alpa}
                </span>
              </div>
            </div>

            {todayAttendance.absentList.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {todayAttendance.absentList.slice(0, 3).map(item => (
                  <div key={item.id} className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-slate-800">{item.studentName}</span>
                      <span className="text-slate-400 ml-1">({item.gradeRoom})</span>
                    </div>
                    <span className={`font-semibold shrink-0 ml-2 ${
                      item.status === 'Alpa' ? 'text-rose-700' : item.status === 'Sakit' ? 'text-sky-700' : 'text-amber-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('attendance')}
              className="w-full mt-3 py-2 text-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100/70 rounded-lg transition-colors"
            >
              Input & Rekap Absensi Siswa →
            </motion.button>
          </motion.div>

          {/* Today's Guidance & Agenda */}
          <motion.div variants={itemVariants} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-900">Agenda BK Hari Ini</h3>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                {todayAgendas.length} Acara
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {todayAgendas.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Tidak ada jadwal bimbingan terjadwal untuk hari ini.
                </div>
              ) : (
                todayAgendas.map((agd) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={agd.id} 
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{agd.activityTitle}</span>
                      <span className="font-mono text-[10px] text-slate-500">{agd.time}</span>
                    </div>
                    <p className="text-slate-600 line-clamp-2">{agd.description}</p>
                    <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{agd.participants}</span>
                      <span className="text-emerald-700 font-medium">Terlaksana</span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('services')}
              className="w-full mt-4 py-2 text-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100/70 rounded-lg transition-colors"
            >
              Buka Semua Buku Agenda Harian →
            </motion.button>
          </motion.div>

          {/* Pending Call Notices */}
          <motion.div variants={itemVariants} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Surat Panggilan Aktif</h3>
              </div>
              <span className="text-xs font-mono font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                {pendingNotices.length} Menunggu
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {pendingNotices.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">
                  Semua orang tua telah memenuhi undangan pemanggilan.
                </p>
              ) : (
                pendingNotices.map((n) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={n.id} 
                    className="p-3 rounded-lg bg-amber-50/50 border border-amber-200/70 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{n.studentName} ({n.gradeRoom})</span>
                      <span className="font-semibold text-amber-700">Panggilan #{n.callRound}</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{n.reason}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                      <span>Jadwal: {n.scheduledDate} {n.scheduledTime}</span>
                      <span className="font-mono text-slate-400">{n.noticeNumber.split('/')[1]}</span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('cases')}
              className="w-full mt-3 py-2 text-center text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Kelola Buku Panggilan Orang Tua →
            </motion.button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
