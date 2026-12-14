import React, { useState, useMemo, useEffect } from 'react';
import {
  CalendarCheck,
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  Thermometer,
  FileText,
  UserX,
  Download,
  Printer,
  RotateCcw,
  Users,
  ClipboardList,
  AlertTriangle,
  CheckCheck,
  Trash2,
  ArrowRight,
  CalendarDays
} from 'lucide-react';
import {
  Student,
  StudentAttendance,
  AttendanceStatus,
  SchoolProfile,
  UserAccount
} from '../../types/bk';
import { ExcelService } from '../../utils/excelExport';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';
import { MonthlyAttendancePanel } from './MonthlyAttendancePanel';

interface AttendanceViewProps {
  students: Student[];
  attendanceRecords: StudentAttendance[];
  schoolProfile: SchoolProfile;
  currentUser: UserAccount;
  activeSubTab?: 'daily' | 'monthly' | 'recap';
  onSubTabChange?: (tab: 'daily' | 'monthly' | 'recap') => void;
  onUpsertAttendance: (record: StudentAttendance) => void;
  onUpsertAttendanceBulk: (records: StudentAttendance[]) => void;
  onDeleteAttendance: (id: string) => void;
  onNavigateToStudents?: () => void;
  onNavigateToCases?: () => void;
}

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  label: string;
  short: string;
  activeClass: string;
  badgeClass: string;
}[] = [
  {
    value: 'Hadir',
    label: 'Hadir',
    short: 'H',
    activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-2xs',
    badgeClass: 'text-emerald-800 bg-emerald-50 border-emerald-200'
  },
  {
    value: 'Sakit',
    label: 'Sakit',
    short: 'S',
    activeClass: 'bg-sky-600 text-white border-sky-600 shadow-2xs',
    badgeClass: 'text-sky-800 bg-sky-50 border-sky-200'
  },
  {
    value: 'Izin',
    label: 'Izin',
    short: 'I',
    activeClass: 'bg-amber-600 text-white border-amber-600 shadow-2xs',
    badgeClass: 'text-amber-800 bg-amber-50 border-amber-200'
  },
  {
    value: 'Alpa',
    label: 'Alpa',
    short: 'A',
    activeClass: 'bg-rose-600 text-white border-rose-600 shadow-2xs',
    badgeClass: 'text-rose-800 bg-rose-50 border-rose-200'
  }
];

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  attendanceRecords,
  schoolProfile,
  currentUser,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onUpsertAttendance,
  onUpsertAttendanceBulk,
  onDeleteAttendance,
  onNavigateToStudents,
  onNavigateToCases
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const currentMonthStr = todayStr.slice(0, 7);
  const monthStartStr = `${currentMonthStr}-01`;

  const [currentSubTab, setCurrentSubTab] = useState<'daily' | 'monthly' | 'recap'>(propActiveSubTab || 'daily');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [monthlyViewMode, setMonthlyViewMode] = useState<'matrix' | 'perClass'>('matrix');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  // Recap states
  const [recapStartDate, setRecapStartDate] = useState<string>(monthStartStr);
  const [recapEndDate, setRecapEndDate] = useState<string>(todayStr);
  const [recapMode, setRecapMode] = useState<'perStudent' | 'dailyLog'>('perStudent');
  const [recapStatusFilter, setRecapStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (propActiveSubTab === 'daily' || propActiveSubTab === 'monthly' || propActiveSubTab === 'recap') {
      setCurrentSubTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleTabChange = (tab: 'daily' | 'monthly' | 'recap') => {
    setCurrentSubTab(tab);
    onSubTabChange?.(tab);
  };

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 3500);
  };

  // Distinct sorted class list
  const gradeRooms = useMemo(() => {
    return Array.from(new Set(students.map(s => s.gradeRoom))).filter(Boolean).sort();
  }, [students]);

  // Map of attendance records for selectedDate keyed by studentId
  const dailyRecordByStudent = useMemo(() => {
    const map = new Map<string, StudentAttendance>();
    attendanceRecords
      .filter(r => r.date === selectedDate)
      .forEach(r => map.set(r.studentId, r));
    return map;
  }, [attendanceRecords, selectedDate]);

  // Reset local draft notes when date changes
  useEffect(() => {
    const drafts: Record<string, string> = {};
    dailyRecordByStudent.forEach((rec, studentId) => {
      drafts[studentId] = rec.notes || '';
    });
    setNoteDrafts(drafts);
  }, [selectedDate, dailyRecordByStudent]);

  // Students filtered by grade & search for daily view
  const baseFilteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .filter(s => {
        const matchGrade = selectedGrade === 'all' || s.gradeRoom === selectedGrade;
        const matchSearch =
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.nis.toLowerCase().includes(q) ||
          s.gradeRoom.toLowerCase().includes(q);
        return matchGrade && matchSearch;
      })
      .sort((a, b) => a.gradeRoom.localeCompare(b.gradeRoom, 'id') || a.name.localeCompare(b.name, 'id'));
  }, [students, selectedGrade, searchQuery]);

  // Further filtered by status filter
  const dailyDisplayStudents = useMemo(() => {
    return baseFilteredStudents.filter(s => {
      const rec = dailyRecordByStudent.get(s.id);
      if (statusFilter === 'all') return true;
      if (statusFilter === 'unmarked') return !rec;
      return rec?.status === statusFilter;
    });
  }, [baseFilteredStudents, dailyRecordByStudent, statusFilter]);

  // Daily summary metrics (based on grade & search filter)
  const dailySummary = useMemo(() => {
    let hadir = 0;
    let sakit = 0;
    let izin = 0;
    let alpa = 0;
    let unmarked = 0;

    baseFilteredStudents.forEach(s => {
      const rec = dailyRecordByStudent.get(s.id);
      if (!rec) {
        unmarked++;
      } else if (rec.status === 'Hadir') {
        hadir++;
      } else if (rec.status === 'Sakit') {
        sakit++;
      } else if (rec.status === 'Izin') {
        izin++;
      } else if (rec.status === 'Alpa') {
        alpa++;
      }
    });

    return {
      total: baseFilteredStudents.length,
      hadir,
      sakit,
      izin,
      alpa,
      unmarked
    };
  }, [baseFilteredStudents, dailyRecordByStudent]);

  const buildRecordId = (date: string, studentId: string) => {
    return `att-${date}-${studentId}`.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  };

  const handleSetStatus = (student: Student, status: AttendanceStatus) => {
    const existing = dailyRecordByStudent.get(student.id);
    const note = (noteDrafts[student.id] ?? existing?.notes ?? '').slice(0, 500);
    const record: StudentAttendance = {
      id: existing?.id || buildRecordId(selectedDate, student.id),
      date: selectedDate,
      studentId: student.id,
      studentName: student.name,
      nis: student.nis,
      gradeRoom: student.gradeRoom,
      status,
      notes: note,
      recordedBy: currentUser.name,
      updatedAt: new Date().toISOString()
    };
    onUpsertAttendance(record);
  };

  const handleSaveNote = (student: Student) => {
    const existing = dailyRecordByStudent.get(student.id);
    const draft = (noteDrafts[student.id] ?? '').slice(0, 500);
    if (!existing) {
      // If user types a note before clicking a status, only save if non-empty (defaulting to Izin or wait for status)
      if (!draft.trim()) return;
      const record: StudentAttendance = {
        id: buildRecordId(selectedDate, student.id),
        date: selectedDate,
        studentId: student.id,
        studentName: student.name,
        nis: student.nis,
        gradeRoom: student.gradeRoom,
        status: 'Izin',
        notes: draft,
        recordedBy: currentUser.name,
        updatedAt: new Date().toISOString()
      };
      onUpsertAttendance(record);
      return;
    }
    if ((existing.notes || '') === draft) return;
    onUpsertAttendance({
      ...existing,
      notes: draft,
      recordedBy: currentUser.name,
      updatedAt: new Date().toISOString()
    });
  };

  const handleMarkRemainingPresent = () => {
    const unmarkedStudents = baseFilteredStudents.filter(s => !dailyRecordByStudent.get(s.id));
    if (unmarkedStudents.length === 0) {
      showToast('Semua siswa pada daftar ini sudah memiliki status kehadiran pada tanggal tersebut.');
      return;
    }

    const batch: StudentAttendance[] = unmarkedStudents.map(s => ({
      id: buildRecordId(selectedDate, s.id),
      date: selectedDate,
      studentId: s.id,
      studentName: s.name,
      nis: s.nis,
      gradeRoom: s.gradeRoom,
      status: 'Hadir',
      notes: noteDrafts[s.id] || '',
      recordedBy: currentUser.name,
      updatedAt: new Date().toISOString()
    }));

    onUpsertAttendanceBulk(batch);
    showToast(`${batch.length} siswa berhasil ditandai Hadir pada ${selectedDate}.`);
  };

  const handleResetStudentDay = (studentId: string) => {
    const rec = dailyRecordByStudent.get(studentId);
    if (!rec) return;
    onDeleteAttendance(rec.id);
    setNoteDrafts(prev => ({ ...prev, [studentId]: '' }));
  };

  // Recap Computations
  const recapRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendanceRecords
      .filter(r => {
        const matchStart = !recapStartDate || r.date >= recapStartDate;
        const matchEnd = !recapEndDate || r.date <= recapEndDate;
        const matchGrade = selectedGrade === 'all' || r.gradeRoom === selectedGrade;
        const matchSearch =
          !q ||
          r.studentName.toLowerCase().includes(q) ||
          r.nis.toLowerCase().includes(q) ||
          (r.notes || '').toLowerCase().includes(q);
        const matchStatus =
          recapStatusFilter === 'all'
            ? true
            : recapStatusFilter === 'absentOnly'
              ? r.status !== 'Hadir'
              : r.status === recapStatusFilter;

        return matchStart && matchEnd && matchGrade && matchSearch && matchStatus;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || a.gradeRoom.localeCompare(b.gradeRoom, 'id'));
  }, [attendanceRecords, recapStartDate, recapEndDate, selectedGrade, searchQuery, recapStatusFilter]);

  const recapRangeOnlyRecords = useMemo(() => {
    return attendanceRecords.filter(r => {
      const matchStart = !recapStartDate || r.date >= recapStartDate;
      const matchEnd = !recapEndDate || r.date <= recapEndDate;
      return matchStart && matchEnd;
    });
  }, [attendanceRecords, recapStartDate, recapEndDate]);

  const perStudentRecap = useMemo(() => {
    return baseFilteredStudents.map(s => {
      const recs = recapRangeOnlyRecords.filter(r => r.studentId === s.id);
      const hadir = recs.filter(r => r.status === 'Hadir').length;
      const sakit = recs.filter(r => r.status === 'Sakit').length;
      const izin = recs.filter(r => r.status === 'Izin').length;
      const alpa = recs.filter(r => r.status === 'Alpa').length;
      const totalRecorded = hadir + sakit + izin + alpa;
      const totalAbsent = sakit + izin + alpa;
      const attendanceRate = totalRecorded > 0 ? Math.round((hadir / totalRecorded) * 100) : 100;
      return {
        student: s,
        hadir,
        sakit,
        izin,
        alpa,
        totalRecorded,
        totalAbsent,
        attendanceRate
      };
    });
  }, [baseFilteredStudents, recapRangeOnlyRecords]);

  const recapTotals = useMemo(() => {
    return perStudentRecap.reduce(
      (acc, row) => ({
        hadir: acc.hadir + row.hadir,
        sakit: acc.sakit + row.sakit,
        izin: acc.izin + row.izin,
        alpa: acc.alpa + row.alpa
      }),
      { hadir: 0, sakit: 0, izin: 0, alpa: 0 }
    );
  }, [perStudentRecap]);

  const applyPresetRange = (preset: 'today' | 'week' | 'month' | 'all') => {
    if (preset === 'today') {
      setRecapStartDate(todayStr);
      setRecapEndDate(todayStr);
    } else if (preset === 'week') {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      setRecapStartDate(d.toISOString().slice(0, 10));
      setRecapEndDate(todayStr);
    } else if (preset === 'month') {
      setRecapStartDate(monthStartStr);
      setRecapEndDate(todayStr);
    } else {
      setRecapStartDate('');
      setRecapEndDate('');
    }
  };

  const formattedSelectedDate = useMemo(() => {
    if (!selectedDate) return '-';
    try {
      return new Date(`${selectedDate}T00:00:00`).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  const monthlyPrintData = useMemo(() => {
    const [yStr, mStr] = selectedMonth.split('-');
    const y = Number(yStr) || new Date().getFullYear();
    const m = Number(mStr) || new Date().getMonth() + 1;
    const daysInMonth = new Date(y, m, 0).getDate();
    const monthLabel = new Date(y, m - 1, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric'
    });

    const recordMap = new Map<string, AttendanceStatus>();
    attendanceRecords.forEach(r => {
      if (r.date.startsWith(selectedMonth)) {
        recordMap.set(`${r.studentId}_${r.date}`, r.status);
      }
    });

    const rows = baseFilteredStudents.map(student => {
      let hadir = 0;
      let sakit = 0;
      let izin = 0;
      let alpa = 0;

      const dayCodes: string[] = [];
      for (let d = 1; d <= daysInMonth; d++) {
        const dateKey = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const st = recordMap.get(`${student.id}_${dateKey}`);
        if (st === 'Hadir') {
          dayCodes.push('H');
          hadir++;
        } else if (st === 'Sakit') {
          dayCodes.push('S');
          sakit++;
        } else if (st === 'Izin') {
          dayCodes.push('I');
          izin++;
        } else if (st === 'Alpa') {
          dayCodes.push('A');
          alpa++;
        } else {
          dayCodes.push('-');
        }
      }

      const total = hadir + sakit + izin + alpa;
      const pct = total > 0 ? Math.round((hadir / total) * 100) : 100;
      return {
        student,
        dayCodes,
        hadir,
        sakit,
        izin,
        alpa,
        totalAbsent: sakit + izin + alpa,
        rateText: total > 0 ? `${pct}%` : '-'
      };
    });

    return { daysInMonth, monthLabel, rows };
  }, [selectedMonth, attendanceRecords, baseFilteredStudents]);

  const handleExportExcel = () => {
    if (currentSubTab === 'daily') {
      const dayRecords = Array.from(dailyRecordByStudent.values()).filter(r =>
        baseFilteredStudents.some(s => s.id === r.studentId)
      );
      ExcelService.exportAttendance(dayRecords, baseFilteredStudents, schoolProfile, selectedDate);
    } else if (currentSubTab === 'monthly') {
      ExcelService.exportMonthlyAttendance(
        attendanceRecords,
        baseFilteredStudents,
        schoolProfile,
        selectedMonth,
        monthlyPrintData.monthLabel
      );
    } else {
      const label = recapStartDate || recapEndDate ? `${recapStartDate || 'awal'}_sd_${recapEndDate || 'akhir'}` : 'Semua_Periode';
      ExcelService.exportAttendance(recapRangeOnlyRecords, baseFilteredStudents, schoolProfile, label);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-Menu Tabs & Feedback Toast */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => handleTabChange('daily')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              currentSubTab === 'daily'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarCheck className="w-4 h-4 text-emerald-600" />
            <span>Input Absensi Harian</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('monthly')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              currentSubTab === 'monthly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-4 h-4 text-emerald-600" />
            <span>Rekapitulasi Bulanan</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('recap')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              currentSubTab === 'recap'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4 text-emerald-600" />
            <span>Rekap & Riwayat Periode</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Excel</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak PDF</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2.5 text-xs text-emerald-900 font-semibold no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* SUB-TAB 1: INPUT ABSENSI HARIAN */}
      {currentSubTab === 'daily' && (
        <div className="space-y-5 no-print">
          {/* Daily Filter & Action Toolbar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Date Picker + Quick Today */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg">
                  <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value || todayStr)}
                    className="text-xs font-semibold text-slate-900 bg-transparent focus:outline-none font-mono"
                    aria-label="Tanggal Absensi"
                  />
                </div>
                {selectedDate !== todayStr && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(todayStr)}
                    className="px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Hari Ini
                  </button>
                )}
                <span className="text-xs text-slate-500 hidden sm:inline">
                  {formattedSelectedDate}
                </span>
              </div>

              {/* Bulk Mark Present */}
              <button
                type="button"
                onClick={handleMarkRemainingPresent}
                disabled={baseFilteredStudents.length === 0}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-4 h-4" />
                <span>
                  Tandai Sisa Hadir ({dailySummary.unmarked})
                </span>
              </button>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama siswa atau NIS..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-600 bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white min-w-[140px]"
                  aria-label="Filter Kelas"
                >
                  <option value="all">Semua Kelas</option>
                  {gradeRooms.map(g => (
                    <option key={g} value={g}>Kelas {g}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'unmarked', label: 'Belum Diisi' },
                  { id: 'Hadir', label: 'Hadir' },
                  { id: 'Sakit', label: 'Sakit' },
                  { id: 'Izin', label: 'Izin' },
                  { id: 'Alpa', label: 'Alpa' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      statusFilter === tab.id
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5 Summary KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Total Siswa</span>
                <Users className="w-4 h-4 text-slate-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {dailySummary.total}
                </span>
                <span className="text-[11px] text-slate-400">siswa</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Belum diisi: <span className="font-mono tabular-nums font-semibold">{dailySummary.unmarked}</span>
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Hadir</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
                  {dailySummary.hadir}
                </span>
                <span className="text-[11px] text-slate-400">siswa</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {dailySummary.total > 0 ? Math.round((dailySummary.hadir / dailySummary.total) * 100) : 0}% hadir
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Sakit (S)</span>
                <Thermometer className="w-4 h-4 text-sky-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-sky-700">
                  {dailySummary.sakit}
                </span>
                <span className="text-[11px] text-slate-400">siswa</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Keterangan sakit</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Izin / Ijin (I)</span>
                <FileText className="w-4 h-4 text-amber-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-amber-700">
                  {dailySummary.izin}
                </span>
                <span className="text-[11px] text-slate-400">siswa</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Izin orang tua/wali</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Alpa (A)</span>
                <UserX className="w-4 h-4 text-rose-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-rose-700">
                  {dailySummary.alpa}
                </span>
                <span className="text-[11px] text-slate-400">siswa</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Tanpa keterangan</p>
            </div>
          </div>

          {/* Daily Attendance Roster Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            {students.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Users className="w-10 h-10 text-slate-300 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">Belum Ada Data Siswa Terdaftar</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Tambahkan data siswa atau impor daftar siswa dari Excel di menu Data Kesiswaan untuk mulai mencatat kehadiran harian.
                  </p>
                </div>
                {onNavigateToStudents && (
                  <button
                    type="button"
                    onClick={onNavigateToStudents}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors"
                  >
                    <span>Buka Data Kesiswaan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                      <th className="px-4 py-3 font-semibold min-w-[200px]">Nama Siswa & NIS</th>
                      <th className="px-4 py-3 font-semibold w-24">Kelas</th>
                      <th className="px-4 py-3 font-semibold min-w-[290px]">Status Kehadiran</th>
                      <th className="px-4 py-3 font-semibold min-w-[220px]">Keterangan (Sakit / Izin / Alpa)</th>
                      <th className="px-4 py-3 font-semibold text-center w-24">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dailyDisplayStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Tidak ada siswa yang sesuai dengan filter atau pencarian saat ini.
                        </td>
                      </tr>
                    ) : (
                      dailyDisplayStudents.map((student, idx) => {
                        const rec = dailyRecordByStudent.get(student.id);
                        const activeStatus = rec?.status;
                        const draftNote = noteDrafts[student.id] ?? '';

                        return (
                          <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3 text-center font-mono tabular-nums text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900">{student.name}</div>
                              <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                                NIS: {student.nis} · {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
                              {student.gradeRoom}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                {STATUS_OPTIONS.map(opt => {
                                  const isSelected = activeStatus === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => handleSetStatus(student, opt.value)}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
                                        isSelected
                                          ? opt.activeClass
                                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="text"
                                maxLength={500}
                                value={draftNote}
                                onChange={(e) =>
                                  setNoteDrafts(prev => ({ ...prev, [student.id]: e.target.value }))
                                }
                                onBlur={() => handleSaveNote(student)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.currentTarget.blur();
                                  }
                                }}
                                placeholder={
                                  activeStatus === 'Sakit'
                                    ? 'Contoh: Demam, surat dokter...'
                                    : activeStatus === 'Izin'
                                      ? 'Contoh: Izin acara keluarga...'
                                      : activeStatus === 'Alpa'
                                        ? 'Contoh: Tanpa kabar, hubungi ortu...'
                                        : 'Catatan kehadiran (opsional)...'
                                }
                                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-emerald-600 focus:border-emerald-600"
                              />
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                {rec && (
                                  <button
                                    type="button"
                                    onClick={() => handleResetStudentDay(student.id)}
                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors"
                                    title="Hapus status absensi siswa pada tanggal ini"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {activeStatus === 'Alpa' && onNavigateToCases && (
                                  <button
                                    type="button"
                                    onClick={onNavigateToCases}
                                    className="p-1.5 text-amber-700 hover:bg-amber-50 rounded-lg border border-amber-200 transition-colors"
                                    title="Tindak lanjuti ke Penanganan Kasus / Surat Panggilan"
                                  >
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: REKAPITULASI & RIWAYAT */}
      {currentSubTab === 'recap' && (
        <div className="space-y-5 no-print">
          {/* Recap Controls */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-600 font-semibold">Periode:</span>
                <input
                  type="date"
                  value={recapStartDate}
                  onChange={(e) => setRecapStartDate(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                  aria-label="Dari Tanggal"
                />
                <span className="text-slate-400">s/d</span>
                <input
                  type="date"
                  value={recapEndDate}
                  onChange={(e) => setRecapEndDate(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                  aria-label="Sampai Tanggal"
                />

                <div className="flex items-center gap-1 ml-1">
                  {[
                    { id: 'today', label: 'Hari Ini' },
                    { id: 'week', label: '7 Hari' },
                    { id: 'month', label: 'Bulan Ini' },
                    { id: 'all', label: 'Semua' }
                  ].map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPresetRange(p.id as any)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRecapMode('perStudent')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    recapMode === 'perStudent'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Rekap Per Siswa (S/I/A)
                </button>
                <button
                  type="button"
                  onClick={() => setRecapMode('dailyLog')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    recapMode === 'dailyLog'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Riwayat Harian ({recapRecords.length})
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama siswa, NIS, atau keterangan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-600 bg-white"
                />
              </div>

              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white min-w-[140px]"
                aria-label="Filter Kelas Rekap"
              >
                <option value="all">Semua Kelas</option>
                {gradeRooms.map(g => (
                  <option key={g} value={g}>Kelas {g}</option>
                ))}
              </select>

              {recapMode === 'dailyLog' && (
                <select
                  value={recapStatusFilter}
                  onChange={(e) => setRecapStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white"
                  aria-label="Filter Status Riwayat"
                >
                  <option value="all">Semua Status</option>
                  <option value="absentOnly">Hanya Ketidakhadiran (S/I/A)</option>
                  <option value="Sakit">Sakit saja</option>
                  <option value="Izin">Izin saja</option>
                  <option value="Alpa">Alpa saja</option>
                  <option value="Hadir">Hadir saja</option>
                </select>
              )}
            </div>
          </div>

          {/* Period Totals Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs text-slate-500 block">Akumulasi Hadir</span>
              <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1 block">
                {recapTotals.hadir}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs text-slate-500 block">Akumulasi Sakit (S)</span>
              <span className="text-2xl font-bold font-mono tabular-nums text-sky-700 mt-1 block">
                {recapTotals.sakit}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs text-slate-500 block">Akumulasi Izin (I)</span>
              <span className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-1 block">
                {recapTotals.izin}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs text-slate-500 block">Akumulasi Alpa (A)</span>
              <span className="text-2xl font-bold font-mono tabular-nums text-rose-700 mt-1 block">
                {recapTotals.alpa}
              </span>
            </div>
          </div>

          {/* Recap View Table */}
          {recapMode === 'perStudent' ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                      <th className="px-4 py-3 font-semibold">Nama Siswa & NIS</th>
                      <th className="px-4 py-3 font-semibold">Kelas</th>
                      <th className="px-4 py-3 font-semibold text-right">Hadir</th>
                      <th className="px-4 py-3 font-semibold text-right">Sakit</th>
                      <th className="px-4 py-3 font-semibold text-right">Izin</th>
                      <th className="px-4 py-3 font-semibold text-right">Alpa</th>
                      <th className="px-4 py-3 font-semibold text-right">Total S+I+A</th>
                      <th className="px-4 py-3 font-semibold text-right">% Hadir</th>
                      <th className="px-4 py-3 font-semibold">Catatan Pembinaan BK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {perStudentRecap.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="px-4 py-10 text-center text-slate-400">
                          Tidak ada data siswa yang cocok dengan filter.
                        </td>
                      </tr>
                    ) : (
                      perStudentRecap.map((row, idx) => {
                        const needsIntervention = row.alpa >= 3 || row.totalAbsent >= 5;
                        const needsWatch = !needsIntervention && (row.alpa >= 1 || row.totalAbsent >= 3);

                        return (
                          <tr key={row.student.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3 text-center font-mono tabular-nums text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900">{row.student.name}</div>
                              <div className="text-[11px] font-mono tabular-nums text-slate-500">
                                {row.student.nis}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
                              {row.student.gradeRoom}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                              {row.hadir}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-sky-700">
                              {row.sakit}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-amber-700">
                              {row.izin}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-rose-700">
                              {row.alpa}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-slate-900">
                              {row.totalAbsent}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                              {row.totalRecorded > 0 ? `${row.attendanceRate}%` : '-'}
                            </td>
                            <td className="px-4 py-3">
                              {needsIntervention ? (
                                <span className="inline-flex items-center gap-1.5 text-rose-700 font-semibold">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  <span>Perlu Panggilan Ortu / Home Visit</span>
                                </span>
                              ) : needsWatch ? (
                                <span className="text-amber-700 font-medium">
                                  Pantau Kehadiran
                                </span>
                              ) : (
                                <span className="text-slate-500">
                                  {row.totalRecorded > 0 ? 'Tertib' : 'Belum ada catatan'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                      <th className="px-4 py-3 font-semibold">Tanggal</th>
                      <th className="px-4 py-3 font-semibold">Nama Siswa</th>
                      <th className="px-4 py-3 font-semibold">Kelas</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Keterangan</th>
                      <th className="px-4 py-3 font-semibold">Dicatat Oleh</th>
                      <th className="px-4 py-3 font-semibold text-center w-16">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recapRecords.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                          Belum ada riwayat absensi pada periode dan filter yang dipilih.
                        </td>
                      </tr>
                    ) : (
                      recapRecords.map((rec, idx) => {
                        const opt = STATUS_OPTIONS.find(o => o.value === rec.status);
                        return (
                          <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3 text-center font-mono tabular-nums text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                              {rec.date}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900">{rec.studentName}</div>
                              <div className="text-[11px] font-mono text-slate-400">{rec.nis}</div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
                              {rec.gradeRoom}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${
                                  opt?.badgeClass || 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {rec.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600 max-w-xs">
                              {rec.notes || '-'}
                            </td>
                            <td className="px-4 py-3 text-slate-500">
                              {rec.recordedBy}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => onDeleteAttendance(rec.id)}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors"
                                title="Hapus catatan absensi ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: REKAPITULASI BULANAN */}
      {currentSubTab === 'monthly' && (
        <MonthlyAttendancePanel
          students={students}
          filteredStudents={baseFilteredStudents}
          attendanceRecords={attendanceRecords}
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
          selectedGrade={selectedGrade}
          onGradeChange={setSelectedGrade}
          gradeRooms={gradeRooms}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          monthlyViewMode={monthlyViewMode}
          onMonthlyViewModeChange={setMonthlyViewMode}
          onJumpToDate={(dateStr) => {
            setSelectedDate(dateStr);
            handleTabChange('daily');
          }}
        />
      )}

      {/* PRINT-ONLY OFFICIAL ATTENDANCE REPORT */}
      <div className="print-only print-page bg-white p-6 text-xs text-black">
        <OfficialKopSurat
          profile={schoolProfile}
          subTitle={
            currentSubTab === 'daily'
              ? `DAFTAR HADIR & KETIDAKHADIRAN HARIAN SISWA (${formattedSelectedDate.toUpperCase()})`
              : currentSubTab === 'monthly'
                ? `REKAPITULASI BULANAN ABSENSI SISWA (${monthlyPrintData.monthLabel.toUpperCase()})`
                : `REKAPITULASI KEHADIRAN SISWA (SAKIT, IZIN, ALPA) PERIODE ${recapStartDate || 'AWAL'} S/D ${recapEndDate || 'AKHIR'}`
          }
        />

        <div className="mb-3 flex justify-between text-[11px] text-slate-700">
          <span>
            Kelas / Rombel: <strong>{selectedGrade === 'all' ? 'Semua Kelas' : selectedGrade}</strong>
          </span>
          <span>
            Semester {schoolProfile.currentSemester} · T.A {schoolProfile.academicYear}
          </span>
        </div>

        {currentSubTab === 'daily' ? (
          <table className="w-full border border-black border-collapse text-left text-[11px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-black px-2 py-1.5 text-center w-8">No</th>
                <th className="border border-black px-2 py-1.5 w-24">NIS</th>
                <th className="border border-black px-2 py-1.5">Nama Siswa</th>
                <th className="border border-black px-2 py-1.5 text-center w-16">Kelas</th>
                <th className="border border-black px-2 py-1.5 text-center w-20">Status</th>
                <th className="border border-black px-2 py-1.5">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {dailyDisplayStudents.map((s, idx) => {
                const rec = dailyRecordByStudent.get(s.id);
                return (
                  <tr key={s.id}>
                    <td className="border border-black px-2 py-1 text-center font-mono">{idx + 1}</td>
                    <td className="border border-black px-2 py-1 font-mono">{s.nis}</td>
                    <td className="border border-black px-2 py-1 font-semibold">{s.name}</td>
                    <td className="border border-black px-2 py-1 text-center">{s.gradeRoom}</td>
                    <td className="border border-black px-2 py-1 text-center font-bold">
                      {rec?.status || 'Belum Diisi'}
                    </td>
                    <td className="border border-black px-2 py-1">{rec?.notes || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : currentSubTab === 'monthly' ? (
          <div className="space-y-2">
            <table className="w-full border border-black border-collapse text-left text-[8.5px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-black px-1 py-1 text-center w-6">No</th>
                  <th className="border border-black px-1.5 py-1 min-w-[110px]">Nama Siswa</th>
                  <th className="border border-black px-1 py-1 text-center w-10">Kls</th>
                  {Array.from({ length: monthlyPrintData.daysInMonth }, (_, i) => (
                    <th key={i + 1} className="border border-black px-0.5 py-1 text-center font-mono">
                      {i + 1}
                    </th>
                  ))}
                  <th className="border border-black px-1 py-1 text-center">H</th>
                  <th className="border border-black px-1 py-1 text-center">S</th>
                  <th className="border border-black px-1 py-1 text-center">I</th>
                  <th className="border border-black px-1 py-1 text-center">A</th>
                  <th className="border border-black px-1 py-1 text-center">%</th>
                </tr>
              </thead>
              <tbody>
                {monthlyPrintData.rows.map((row, idx) => (
                  <tr key={row.student.id}>
                    <td className="border border-black px-1 py-0.5 text-center font-mono">{idx + 1}</td>
                    <td className="border border-black px-1.5 py-0.5 font-semibold truncate max-w-[130px]">
                      {row.student.name}
                    </td>
                    <td className="border border-black px-1 py-0.5 text-center">{row.student.gradeRoom}</td>
                    {row.dayCodes.map((code, dIdx) => (
                      <td key={dIdx} className="border border-black px-0.5 py-0.5 text-center font-mono">
                        {code}
                      </td>
                    ))}
                    <td className="border border-black px-1 py-0.5 text-center font-mono">{row.hadir}</td>
                    <td className="border border-black px-1 py-0.5 text-center font-mono">{row.sakit}</td>
                    <td className="border border-black px-1 py-0.5 text-center font-mono">{row.izin}</td>
                    <td className="border border-black px-1 py-0.5 text-center font-mono font-bold">{row.alpa}</td>
                    <td className="border border-black px-1 py-0.5 text-center font-mono">{row.rateText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[9px] text-slate-700">
              Keterangan: <strong>H</strong> = Hadir · <strong>S</strong> = Sakit · <strong>I</strong> = Izin · <strong>A</strong> = Alpa · <strong>-</strong> = Belum ada catatan.
            </p>
          </div>
        ) : (
          <table className="w-full border border-black border-collapse text-left text-[11px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-black px-2 py-1.5 text-center w-8">No</th>
                <th className="border border-black px-2 py-1.5 w-24">NIS</th>
                <th className="border border-black px-2 py-1.5">Nama Siswa</th>
                <th className="border border-black px-2 py-1.5 text-center w-16">Kelas</th>
                <th className="border border-black px-2 py-1.5 text-center w-14">Hadir</th>
                <th className="border border-black px-2 py-1.5 text-center w-14">Sakit</th>
                <th className="border border-black px-2 py-1.5 text-center w-14">Izin</th>
                <th className="border border-black px-2 py-1.5 text-center w-14">Alpa</th>
                <th className="border border-black px-2 py-1.5 text-center w-16">Total S+I+A</th>
              </tr>
            </thead>
            <tbody>
              {perStudentRecap.map((row, idx) => (
                <tr key={row.student.id}>
                  <td className="border border-black px-2 py-1 text-center font-mono">{idx + 1}</td>
                  <td className="border border-black px-2 py-1 font-mono">{row.student.nis}</td>
                  <td className="border border-black px-2 py-1 font-semibold">{row.student.name}</td>
                  <td className="border border-black px-2 py-1 text-center">{row.student.gradeRoom}</td>
                  <td className="border border-black px-2 py-1 text-center font-mono">{row.hadir}</td>
                  <td className="border border-black px-2 py-1 text-center font-mono">{row.sakit}</td>
                  <td className="border border-black px-2 py-1 text-center font-mono">{row.izin}</td>
                  <td className="border border-black px-2 py-1 text-center font-mono font-bold">{row.alpa}</td>
                  <td className="border border-black px-2 py-1 text-center font-mono font-bold">{row.totalAbsent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <PrintSignatureBlock profile={schoolProfile} counselorName={currentUser.name} />
      </div>
    </div>
  );
};
