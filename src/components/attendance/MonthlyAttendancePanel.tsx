import React, { useMemo } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  Thermometer,
  FileText,
  UserX,
  CalendarDays,
  AlertTriangle
} from 'lucide-react';
import { Student, StudentAttendance, AttendanceStatus } from '../../types/bk';

interface MonthlyAttendancePanelProps {
  students: Student[];
  filteredStudents: Student[];
  attendanceRecords: StudentAttendance[];
  selectedMonth: string; // YYYY-MM
  onMonthChange: (month: string) => void;
  selectedGrade: string;
  onGradeChange: (grade: string) => void;
  gradeRooms: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  monthlyViewMode: 'matrix' | 'perClass';
  onMonthlyViewModeChange: (mode: 'matrix' | 'perClass') => void;
  onJumpToDate: (dateStr: string) => void;
}

const WEEKDAY_INITIALS = ['M', 'S', 'S', 'R', 'K', 'J', 'S']; // Min..Sab

const STATUS_BADGE: Record<AttendanceStatus, { code: string; className: string }> = {
  Hadir: { code: 'H', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Sakit: { code: 'S', className: 'bg-sky-50 text-sky-700 border-sky-200' },
  Izin: { code: 'I', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  Alpa: { code: 'A', className: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' }
};

export const MonthlyAttendancePanel: React.FC<MonthlyAttendancePanelProps> = ({
  students,
  filteredStudents,
  attendanceRecords,
  selectedMonth,
  onMonthChange,
  selectedGrade,
  onGradeChange,
  gradeRooms,
  searchQuery,
  onSearchChange,
  monthlyViewMode,
  onMonthlyViewModeChange,
  onJumpToDate
}) => {
  const currentMonthKey = new Date().toISOString().slice(0, 7);

  const { year, month, daysInMonth, monthLabel, dayHeaders } = useMemo(() => {
    const [yStr, mStr] = selectedMonth.split('-');
    const y = Number(yStr) || new Date().getFullYear();
    const m = Number(mStr) || new Date().getMonth() + 1;
    const totalDays = new Date(y, m, 0).getDate();

    const label = new Date(y, m - 1, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric'
    });

    const headers = Array.from({ length: totalDays }, (_, i) => {
      const day = i + 1;
      const d = new Date(y, m - 1, day);
      const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
      const dateStr = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return {
        day,
        dateStr,
        weekdayInitial: WEEKDAY_INITIALS[dayOfWeek],
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6
      };
    });

    return { year: y, month: m, daysInMonth: totalDays, monthLabel: label, dayHeaders: headers };
  }, [selectedMonth]);

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    const nextY = d.getFullYear();
    const nextM = String(d.getMonth() + 1).padStart(2, '0');
    onMonthChange(`${nextY}-${nextM}`);
  };

  // All attendance records within selectedMonth
  const monthRecords = useMemo(() => {
    return attendanceRecords.filter(r => r.date.startsWith(selectedMonth));
  }, [attendanceRecords, selectedMonth]);

  // Lookup map: `${studentId}_${YYYY-MM-DD}` -> StudentAttendance
  const monthRecordMap = useMemo(() => {
    const map = new Map<string, StudentAttendance>();
    monthRecords.forEach(r => {
      map.set(`${r.studentId}_${r.date}`, r);
    });
    return map;
  }, [monthRecords]);

  // Active school days recorded in selectedMonth for filtered students
  const filteredStudentIds = useMemo(
    () => new Set(filteredStudents.map(s => s.id)),
    [filteredStudents]
  );

  const activeRecordedDaysCount = useMemo(() => {
    const dates = new Set<string>();
    monthRecords.forEach(r => {
      if (filteredStudentIds.has(r.studentId)) {
        dates.add(r.date);
      }
    });
    return dates.size;
  }, [monthRecords, filteredStudentIds]);

  // Per-student monthly breakdown
  const studentMonthlyRows = useMemo(() => {
    return filteredStudents.map(student => {
      let hadir = 0;
      let sakit = 0;
      let izin = 0;
      let alpa = 0;

      const dayStatuses: (StudentAttendance | undefined)[] = dayHeaders.map(dh => {
        const rec = monthRecordMap.get(`${student.id}_${dh.dateStr}`);
        if (rec?.status === 'Hadir') hadir++;
        else if (rec?.status === 'Sakit') sakit++;
        else if (rec?.status === 'Izin') izin++;
        else if (rec?.status === 'Alpa') alpa++;
        return rec;
      });

      const totalRecorded = hadir + sakit + izin + alpa;
      const totalAbsent = sakit + izin + alpa;
      const attendanceRate = totalRecorded > 0 ? Math.round((hadir / totalRecorded) * 100) : 100;

      return {
        student,
        dayStatuses,
        hadir,
        sakit,
        izin,
        alpa,
        totalRecorded,
        totalAbsent,
        attendanceRate
      };
    });
  }, [filteredStudents, dayHeaders, monthRecordMap]);

  // KPI totals across filtered students
  const kpiTotals = useMemo(() => {
    const totals = studentMonthlyRows.reduce(
      (acc, r) => ({
        hadir: acc.hadir + r.hadir,
        sakit: acc.sakit + r.sakit,
        izin: acc.izin + r.izin,
        alpa: acc.alpa + r.alpa
      }),
      { hadir: 0, sakit: 0, izin: 0, alpa: 0 }
    );
    const totalAll = totals.hadir + totals.sakit + totals.izin + totals.alpa;
    const rate = totalAll > 0 ? Math.round((totals.hadir / totalAll) * 100) : 100;
    return { ...totals, totalAll, rate };
  }, [studentMonthlyRows]);

  // Class-by-class monthly breakdown
  const classRecapRows = useMemo(() => {
    const targetGrades = selectedGrade === 'all' ? gradeRooms : [selectedGrade];
    return targetGrades.map(grade => {
      const classStudents = students.filter(s => s.gradeRoom === grade);
      const classIds = new Set(classStudents.map(s => s.id));
      const classRecs = monthRecords.filter(r => classIds.has(r.studentId));

      const hadir = classRecs.filter(r => r.status === 'Hadir').length;
      const sakit = classRecs.filter(r => r.status === 'Sakit').length;
      const izin = classRecs.filter(r => r.status === 'Izin').length;
      const alpa = classRecs.filter(r => r.status === 'Alpa').length;
      const total = hadir + sakit + izin + alpa;
      const totalAbsent = sakit + izin + alpa;
      const rate = total > 0 ? Math.round((hadir / total) * 100) : 100;

      // Count students with Alpa >= 3 or S+I+A >= 5 in this month
      let flaggedCount = 0;
      classStudents.forEach(st => {
        const stRecs = classRecs.filter(r => r.studentId === st.id);
        const stAlpa = stRecs.filter(r => r.status === 'Alpa').length;
        const stAbs = stRecs.filter(r => r.status !== 'Hadir').length;
        if (stAlpa >= 3 || stAbs >= 5) flaggedCount++;
      });

      return {
        grade,
        studentCount: classStudents.length,
        hadir,
        sakit,
        izin,
        alpa,
        totalAbsent,
        total,
        rate,
        flaggedCount
      };
    });
  }, [students, gradeRooms, selectedGrade, monthRecords]);

  return (
    <div className="space-y-5 no-print">
      {/* Monthly Filter & Mode Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Month Navigator */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="p-2 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg text-slate-700 transition-colors cursor-pointer"
              title="Bulan Sebelumnya"
              aria-label="Bulan Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg">
              <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => onMonthChange(e.target.value || currentMonthKey)}
                className="text-xs font-semibold text-slate-900 bg-transparent focus:outline-none font-mono"
                aria-label="Pilih Bulan Rekapitulasi"
              />
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="p-2 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg text-slate-700 transition-colors cursor-pointer"
              title="Bulan Berikutnya"
              aria-label="Bulan Berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {selectedMonth !== currentMonthKey && (
              <button
                type="button"
                onClick={() => onMonthChange(currentMonthKey)}
                className="px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Bulan Ini
              </button>
            )}

            <span className="text-xs font-bold text-slate-800 ml-1 capitalize">
              {monthLabel} ({daysInMonth} hari)
            </span>
          </div>

          {/* Monthly Sub-View Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onMonthlyViewModeChange('matrix')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                monthlyViewMode === 'matrix'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Matriks Tgl 1–{daysInMonth}
            </button>
            <button
              type="button"
              onClick={() => onMonthlyViewModeChange('perClass')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                monthlyViewMode === 'perClass'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rekap Per Kelas ({classRecapRows.length})
            </button>
          </div>
        </div>

        {/* Search & Grade Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama siswa atau NIS..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-600 bg-white"
            />
          </div>

          <select
            value={selectedGrade}
            onChange={(e) => onGradeChange(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white min-w-[150px]"
            aria-label="Filter Kelas Rekap Bulanan"
          >
            <option value="all">Semua Kelas</option>
            {gradeRooms.map(g => (
              <option key={g} value={g}>Kelas {g}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 5 Monthly KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Hari Tercatat</span>
            <CalendarDays className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {activeRecordedDaysCount}
            </span>
            <span className="text-[11px] text-slate-400">hari</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 capitalize">{monthLabel}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Hadir (H)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
              {kpiTotals.hadir}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
            {kpiTotals.totalAll > 0 ? `${kpiTotals.rate}% kehadiran` : 'Belum ada data'}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sakit (S)</span>
            <Thermometer className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-sky-700">
              {kpiTotals.sakit}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Akumulasi bulan ini</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Izin (I)</span>
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-amber-700">
              {kpiTotals.izin}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Akumulasi bulan ini</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Alpa (A)</span>
            <UserX className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-rose-700">
              {kpiTotals.alpa}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Tanpa keterangan</p>
        </div>
      </div>

      {/* VIEW 1: MONTHLY MATRIX (1..31 + TOTALS) */}
      {monthlyViewMode === 'matrix' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-slate-800">Keterangan:</span>
              <span className="font-mono"><strong className="text-emerald-700">H</strong> = Hadir</span>
              <span className="font-mono"><strong className="text-sky-700">S</strong> = Sakit</span>
              <span className="font-mono"><strong className="text-amber-700">I</strong> = Izin</span>
              <span className="font-mono"><strong className="text-rose-700">A</strong> = Alpa</span>
              <span className="font-mono text-slate-400">· = Belum diisi</span>
            </div>
            <span className="text-slate-500">
              Klik tanggal pada sel untuk membuka/mengubah absensi hari tersebut
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-left border-collapse">
              <thead className="bg-slate-100/90 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="sticky left-0 z-20 bg-slate-100 px-2.5 py-2.5 font-semibold text-center w-10 border-r border-slate-200">
                    No
                  </th>
                  <th className="sticky left-10 z-20 bg-slate-100 px-3 py-2.5 font-semibold min-w-[180px] border-r border-slate-200">
                    Nama Siswa
                  </th>
                  <th className="px-2.5 py-2.5 font-semibold whitespace-nowrap border-r border-slate-200">
                    Kelas
                  </th>
                  {dayHeaders.map(dh => (
                    <th
                      key={dh.day}
                      className={`px-1 py-1.5 text-center min-w-[28px] border-r border-slate-200/70 ${
                        dh.isWeekend ? 'bg-slate-200/70 text-slate-500' : ''
                      }`}
                    >
                      <div className="font-mono tabular-nums font-bold">{dh.day}</div>
                      <div className="text-[9px] font-normal text-slate-500">{dh.weekdayInitial}</div>
                    </th>
                  ))}
                  <th className="px-2 py-2.5 text-center font-bold text-emerald-700 bg-emerald-50/70 border-l border-slate-200 min-w-[34px]">
                    H
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold text-sky-700 bg-sky-50/70 min-w-[34px]">
                    S
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold text-amber-700 bg-amber-50/70 min-w-[34px]">
                    I
                  </th>
                  <th className="px-2 py-2.5 text-center font-bold text-rose-700 bg-rose-50/70 min-w-[34px]">
                    A
                  </th>
                  <th className="px-2.5 py-2.5 text-right font-bold text-slate-800 whitespace-nowrap">
                    % Hadir
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentMonthlyRows.length === 0 ? (
                  <tr>
                    <td colSpan={daysInMonth + 8} className="px-4 py-10 text-center text-slate-400 text-xs">
                      Tidak ada data siswa yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  studentMonthlyRows.map((row, idx) => (
                    <tr key={row.student.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="sticky left-0 z-10 bg-white px-2.5 py-2 text-center font-mono tabular-nums text-slate-400 border-r border-slate-200">
                        {idx + 1}
                      </td>
                      <td className="sticky left-10 z-10 bg-white px-3 py-2 border-r border-slate-200">
                        <div className="font-bold text-slate-900 truncate max-w-[180px]" title={row.student.name}>
                          {row.student.name}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-slate-400">
                          {row.student.nis}
                        </div>
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-slate-800 whitespace-nowrap border-r border-slate-200">
                        {row.student.gradeRoom}
                      </td>

                      {row.dayStatuses.map((rec, dIdx) => {
                        const dh = dayHeaders[dIdx];
                        const badge = rec ? STATUS_BADGE[rec.status] : null;
                        return (
                          <td
                            key={dh.day}
                            className={`p-0.5 text-center border-r border-slate-100 ${
                              dh.isWeekend ? 'bg-slate-100/70' : ''
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onJumpToDate(dh.dateStr)}
                              title={
                                rec
                                  ? `${row.student.name} (${dh.dateStr}): ${rec.status}${rec.notes ? ` - ${rec.notes}` : ''}`
                                  : `Isi absensi ${row.student.name} tanggal ${dh.dateStr}`
                              }
                              className={`w-6 h-6 rounded text-[10px] font-mono inline-flex items-center justify-center transition-colors cursor-pointer ${
                                badge
                                  ? `border ${badge.className}`
                                  : 'text-slate-300 hover:bg-slate-200/70 hover:text-slate-700'
                              }`}
                            >
                              {badge ? badge.code : '·'}
                            </button>
                          </td>
                        );
                      })}

                      <td className="px-2 py-2 text-center font-mono tabular-nums font-semibold text-emerald-700 bg-emerald-50/30 border-l border-slate-200">
                        {row.hadir}
                      </td>
                      <td className="px-2 py-2 text-center font-mono tabular-nums font-semibold text-sky-700 bg-sky-50/30">
                        {row.sakit}
                      </td>
                      <td className="px-2 py-2 text-center font-mono tabular-nums font-semibold text-amber-700 bg-amber-50/30">
                        {row.izin}
                      </td>
                      <td className="px-2 py-2 text-center font-mono tabular-nums font-bold text-rose-700 bg-rose-50/30">
                        {row.alpa}
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono tabular-nums font-semibold text-slate-800 whitespace-nowrap">
                        {row.totalRecorded > 0 ? `${row.attendanceRate}%` : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* VIEW 2: PER-CLASS MONTHLY RECAP */
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                  <th className="px-4 py-3 font-semibold">Kelas / Rombel</th>
                  <th className="px-4 py-3 font-semibold text-right">Jml Siswa</th>
                  <th className="px-4 py-3 font-semibold text-right">Hadir (H)</th>
                  <th className="px-4 py-3 font-semibold text-right">Sakit (S)</th>
                  <th className="px-4 py-3 font-semibold text-right">Izin (I)</th>
                  <th className="px-4 py-3 font-semibold text-right">Alpa (A)</th>
                  <th className="px-4 py-3 font-semibold text-right">Total S+I+A</th>
                  <th className="px-4 py-3 font-semibold text-right">% Hadir</th>
                  <th className="px-4 py-3 font-semibold">Perlu Pembinaan BK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classRecapRows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-10 text-center text-slate-400">
                      Belum ada data kelas terdaftar.
                    </td>
                  </tr>
                ) : (
                  classRecapRows.map((c, idx) => (
                    <tr key={c.grade} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        Kelas {c.grade}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                        {c.studentCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                        {c.hadir}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-sky-700">
                        {c.sakit}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-amber-700">
                        {c.izin}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-rose-700">
                        {c.alpa}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-slate-900">
                        {c.totalAbsent}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                        {c.total > 0 ? `${c.rate}%` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        {c.flaggedCount > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-rose-700 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{c.flaggedCount} siswa (Alpa ≥3 / Absen ≥5)</span>
                          </span>
                        ) : (
                          <span className="text-slate-500">Aman</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
