import {
  Student,
  StudentAttendance,
  CaseRecord,
  IndividualCounseling,
  DailyAgenda,
  CallNotice,
  HomeVisit,
  SchoolProfile,
  AttendanceStatus,
  CaseSeverity,
  CaseStatus,
  CaseCategory,
  CounselingDomain,
  CounselingStatus,
  Gender
} from '../types/bk';
import { StorageService } from './storage';
import { getWorkspaceAccessToken } from './firebase';

export const SHEETS_TABS = {
  STUDENTS: 'Siswa',
  ATTENDANCE: 'Absensi',
  CASES: 'Kasus',
  COUNSELING: 'Konseling_Individu',
  AGENDA: 'Agenda_Harian',
  NOTICES: 'Panggilan_Ortu',
  HOME_VISITS: 'Home_Visit',
  PROFILE: 'Profil_Sekolah'
} as const;

export type SheetSyncScope =
  | 'students'
  | 'attendance'
  | 'cases'
  | 'counseling'
  | 'agenda'
  | 'notices'
  | 'homeVisits'
  | 'profile';

export const ALL_SYNC_SCOPES: SheetSyncScope[] = [
  'students',
  'attendance',
  'cases',
  'counseling',
  'agenda',
  'notices',
  'homeVisits',
  'profile'
];

export const SCOPE_TO_TAB: Record<SheetSyncScope, string> = {
  students: SHEETS_TABS.STUDENTS,
  attendance: SHEETS_TABS.ATTENDANCE,
  cases: SHEETS_TABS.CASES,
  counseling: SHEETS_TABS.COUNSELING,
  agenda: SHEETS_TABS.AGENDA,
  notices: SHEETS_TABS.NOTICES,
  homeVisits: SHEETS_TABS.HOME_VISITS,
  profile: SHEETS_TABS.PROFILE
};

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetNames: string[];
}

export interface SheetsPushSummary {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  counts: Record<SheetSyncScope, number>;
}

export interface SheetsPullSummary {
  spreadsheetId: string;
  title: string;
  foundSheets: string[];
  counts: Record<SheetSyncScope, number>;
}

export interface AppsScriptPingResult {
  ok: boolean;
  title: string;
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheetNames: string[];
}

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) return urlMatch[1];
  return trimmed.replace(/[^a-zA-Z0-9-_]/g, '');
}

export function isValidAppsScriptUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' || parsed.hostname === 'script.googleusercontent.com')
    );
  } catch {
    return false;
  }
}

async function sheetsFetch(url: string, accessToken: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // ignore json parse error
    }
    if (res.status === 401) {
      throw new Error('Sesi izin Google Sheets telah berakhir. Silakan klik tombol Masuk / Izinkan Google Sheets lagi.');
    }
    if (res.status === 403) {
      throw new Error(`Akses ditolak oleh Google Sheets (${message}). Pastikan akun Google Anda memiliki izin edit pada spreadsheet ini.`);
    }
    if (res.status === 404) {
      throw new Error('Spreadsheet tidak ditemukan. Periksa kembali ID atau link Google Spreadsheet Anda.');
    }
    throw new Error(message);
  }

  return res.json();
}

function getTokenOrThrow(): string {
  const token = getWorkspaceAccessToken();
  if (!token) {
    throw new Error('Belum terhubung dengan izin Google Sheets. Klik "Sign in with Google · Izin Sheets" terlebih dahulu.');
  }
  return token;
}

function emptyCounts(): Record<SheetSyncScope, number> {
  return {
    students: 0,
    attendance: 0,
    cases: 0,
    counseling: 0,
    agenda: 0,
    notices: 0,
    homeVisits: 0,
    profile: 0
  };
}

// ==========================================
// SHARED SERIALIZERS & PARSERS (OAUTH & APPS SCRIPT)
// ==========================================

function buildTabPayloadForScopes(scopes: SheetSyncScope[]): {
  tabs: Record<string, (string | number | boolean)[][]>;
  counts: Record<SheetSyncScope, number>;
} {
  const tabs: Record<string, (string | number | boolean)[][]> = {};
  const counts = emptyCounts();

  if (scopes.includes('students')) {
    const students = StorageService.getStudents();
    tabs[SHEETS_TABS.STUDENTS] = [
      ['ID', 'NIS', 'NISN', 'NIPD', 'Nama Lengkap', 'Kelas', 'JK', 'Wali Kelas', 'NIP Wali Kelas', 'Nama Orang Tua', 'No HP Orang Tua', 'Alamat', 'Catatan', 'Tanggal Input'],
      ...students.map(s => [
        s.id,
        s.nis,
        s.nisn,
        s.nipd || '',
        s.name,
        s.gradeRoom,
        s.gender,
        s.homeroomTeacher,
        s.homeroomTeacherNip || '',
        s.parentName,
        s.parentPhone,
        s.address,
        s.notes || '',
        s.createdAt
      ])
    ];
    counts.students = students.length;
  }

  if (scopes.includes('attendance')) {
    const attendance = StorageService.getAttendance();
    tabs[SHEETS_TABS.ATTENDANCE] = [
      ['ID', 'Tanggal', 'ID Siswa', 'NIS', 'Nama Siswa', 'Kelas', 'Status Kehadiran', 'Keterangan', 'Dicatat Oleh', 'Diperbarui'],
      ...attendance.map(a => [
        a.id,
        a.date,
        a.studentId,
        a.nis,
        a.studentName,
        a.gradeRoom,
        a.status,
        a.notes || '',
        a.recordedBy,
        a.updatedAt || ''
      ])
    ];
    counts.attendance = attendance.length;
  }

  if (scopes.includes('cases')) {
    const cases = StorageService.getCaseRecords();
    tabs[SHEETS_TABS.CASES] = [
      ['ID', 'No Kasus', 'Tanggal', 'ID Siswa', 'Nama Siswa', 'Kelas', 'Kategori', 'Tingkat', 'Uraian Masalah', 'Kronologi', 'Langkah Penanganan', 'Status', 'Tanggal Selesai', 'Pelapor', 'Konselor'],
      ...cases.map(c => [
        c.id,
        c.caseNumber,
        c.date,
        c.studentId,
        c.studentName,
        c.gradeRoom,
        c.category,
        c.severity,
        c.description,
        c.chronology,
        c.handlingSteps,
        c.status,
        c.resolutionDate || '',
        c.reportedBy,
        c.counselorName
      ])
    ];
    counts.cases = cases.length;
  }

  if (scopes.includes('counseling')) {
    const counselings = StorageService.getIndividualCounseling();
    tabs[SHEETS_TABS.COUNSELING] = [
      ['ID', 'Tanggal', 'Waktu', 'ID Siswa', 'Nama Siswa', 'Kelas', 'Bidang', 'Deskripsi Masalah', 'Pendekatan / Teknik', 'Hasil Konseling', 'Tindak Lanjut', 'Status', 'Konselor'],
      ...counselings.map(c => [
        c.id,
        c.date,
        c.time || '',
        c.studentId,
        c.studentName,
        c.gradeRoom,
        c.domain,
        c.problemDescription,
        c.approachTechnique,
        c.counselOutcome,
        c.followUpPlan,
        c.status,
        c.counselorName
      ])
    ];
    counts.counseling = counselings.length;
  }

  if (scopes.includes('agenda')) {
    const agendas = StorageService.getDailyAgenda();
    tabs[SHEETS_TABS.AGENDA] = [
      ['ID', 'Tanggal', 'Waktu', 'Judul Kegiatan', 'Kategori', 'Partisipan', 'Uraian', 'Hasil', 'Tindak Lanjut', 'Guru BK'],
      ...agendas.map(a => [
        a.id,
        a.date,
        a.time,
        a.activityTitle,
        a.category,
        a.participants,
        a.description,
        a.outcome,
        a.followUp,
        a.counselorName
      ])
    ];
    counts.agenda = agendas.length;
  }

  if (scopes.includes('notices')) {
    const notices = StorageService.getCallNotices();
    tabs[SHEETS_TABS.NOTICES] = [
      ['ID', 'Nomor Surat', 'Tanggal Surat', 'ID Siswa', 'Nama Siswa', 'Kelas', 'Nama Orang Tua', 'Panggilan Ke', 'Tanggal Hadir', 'Jam Hadir', 'Lokasi', 'Alasan', 'Status', 'Catatan'],
      ...notices.map(n => [
        n.id,
        n.noticeNumber,
        n.date,
        n.studentId,
        n.studentName,
        n.gradeRoom,
        n.parentName,
        n.callRound,
        n.scheduledDate,
        n.scheduledTime,
        n.location,
        n.reason,
        n.status,
        n.notes || ''
      ])
    ];
    counts.notices = notices.length;
  }

  if (scopes.includes('homeVisits')) {
    const visits = StorageService.getHomeVisits();
    tabs[SHEETS_TABS.HOME_VISITS] = [
      ['ID', 'No Surat Tugas', 'Tanggal', 'ID Siswa', 'Nama Siswa', 'Kelas', 'Alamat Kunjungan', 'Pihak Ditemui', 'Latar Belakang', 'Temuan Lapangan', 'Kesepakatan Solusi', 'Status', 'Guru BK', 'Wali Kelas'],
      ...visits.map(v => [
        v.id,
        v.letterNumber,
        v.date,
        v.studentId,
        v.studentName,
        v.gradeRoom,
        v.visitedAddress,
        v.personsMet,
        v.problemBackground,
        v.fieldFindings,
        v.agreementSolution,
        v.status,
        v.counselorName,
        v.homeroomTeacherName || ''
      ])
    ];
    counts.homeVisits = visits.length;
  }

  if (scopes.includes('profile')) {
    const p = StorageService.getSchoolProfile();
    tabs[SHEETS_TABS.PROFILE] = [
      ['Field', 'Value'],
      ['schoolName', p.schoolName],
      ['npsn', p.npsn],
      ['address', p.address],
      ['phone', p.phone],
      ['email', p.email],
      ['website', p.website],
      ['city', p.city],
      ['province', p.province],
      ['districtOffice', p.districtOffice],
      ['principalName', p.principalName],
      ['principalNip', p.principalNip],
      ['coordinatorName', p.coordinatorName],
      ['coordinatorNip', p.coordinatorNip],
      ['academicYear', p.academicYear],
      ['currentSemester', p.currentSemester],
      ['letterHeaderCode', p.letterHeaderCode]
    ];
    counts.profile = 1;
  }

  return { tabs, counts };
}

function rowsToObjects(rows: string[][]): Record<string, string>[] {
  if (!Array.isArray(rows) || rows.length < 2) return [];
  const headers = rows[0].map(h => String(h ?? '').trim());
  return rows
    .slice(1)
    .filter(r => Array.isArray(r) && r.some(cell => String(cell ?? '').trim() !== ''))
    .map(row => {
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        if (h) obj[h] = String(row[i] ?? '').trim();
      });
      return obj;
    });
}

function pickField(row: Record<string, string>, keys: string[], fallback = ''): string {
  const lowerMap = new Map<string, string>();
  Object.entries(row).forEach(([k, v]) => lowerMap.set(k.toLowerCase(), v));
  for (const k of keys) {
    const val = lowerMap.get(k.toLowerCase());
    if (val !== undefined && val !== '') return val;
  }
  return fallback;
}

function findMatchingTabName(availableTabs: string[], preferred: string, fallbacks: string[]): string | undefined {
  const exact = availableTabs.find(s => s.toLowerCase() === preferred.toLowerCase());
  if (exact) return exact;
  for (const fb of fallbacks) {
    const match = availableTabs.find(s => s.toLowerCase().includes(fb.toLowerCase()));
    if (match) return match;
  }
  return undefined;
}

function applyPulledRowsToScope(scope: SheetSyncScope, rawRows: string[][]): number {
  const objs = rowsToObjects(rawRows);
  if (objs.length === 0) return 0;

  if (scope === 'students') {
    const existingMap = new Map(StorageService.getStudents().map(s => [s.id, s]));
    const pulled: Student[] = objs
      .map((r, idx) => {
        const name = pickField(r, ['Nama Lengkap', 'Nama', 'Name']);
        if (!name) return null;
        const id = pickField(r, ['ID'], `std-sheet-${Date.now()}-${idx}`);
        const prev = existingMap.get(id);
        const genderRaw = pickField(r, ['JK', 'Jenis Kelamin', 'Gender'], 'L').toUpperCase();
        const gender: Gender = genderRaw.startsWith('P') ? 'P' : 'L';
        return {
          id,
          nis: pickField(r, ['NIS', 'NIPD'], `2425${1000 + idx}`),
          nisn: pickField(r, ['NISN'], '-'),
          nipd: pickField(r, ['NIPD'], prev?.nipd || ''),
          name,
          gradeRoom: pickField(r, ['Kelas', 'Rombel', 'Rombel Saat Ini'], '7-A'),
          gender,
          homeroomTeacher: pickField(r, ['Wali Kelas'], '-'),
          homeroomTeacherNip: pickField(r, ['NIP Wali Kelas'], prev?.homeroomTeacherNip || ''),
          parentName: pickField(r, ['Nama Orang Tua', 'Nama Ayah', 'Orang Tua'], '-'),
          parentPhone: pickField(r, ['No HP Orang Tua', 'HP', 'No HP Ortu'], '-'),
          address: pickField(r, ['Alamat', 'Alamat Rumah'], '-'),
          notes: pickField(r, ['Catatan', 'Keterangan'], ''),
          photoUrl: prev?.photoUrl,
          personalBook: prev?.personalBook,
          createdAt: pickField(r, ['Tanggal Input', 'CreatedAt'], new Date().toISOString().slice(0, 10))
        } as Student;
      })
      .filter((x): x is Student => x !== null);

    if (pulled.length > 0) {
      StorageService.saveStudents(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'attendance') {
    const pulled: StudentAttendance[] = objs
      .map((r, idx) => {
        const studentName = pickField(r, ['Nama Siswa', 'Nama']);
        const date = pickField(r, ['Tanggal', 'Date']);
        if (!studentName || !date) return null;
        const studentId = pickField(r, ['ID Siswa', 'StudentId'], `std-${idx}`);
        const rawStatus = pickField(r, ['Status Kehadiran', 'Status'], 'Hadir').toLowerCase();
        let status: AttendanceStatus = 'Hadir';
        if (rawStatus.includes('sakit')) status = 'Sakit';
        else if (rawStatus.includes('izin') || rawStatus.includes('ijin')) status = 'Izin';
        else if (rawStatus.includes('alpa') || rawStatus.includes('alpha')) status = 'Alpa';
        const id = pickField(r, ['ID'], `att-${date}-${studentId}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
        return {
          id,
          date,
          studentId,
          nis: pickField(r, ['NIS'], '-'),
          studentName,
          gradeRoom: pickField(r, ['Kelas'], '-'),
          status,
          notes: pickField(r, ['Keterangan', 'Catatan'], ''),
          recordedBy: pickField(r, ['Dicatat Oleh'], 'Guru BK'),
          updatedAt: pickField(r, ['Diperbarui'], new Date().toISOString())
        } as StudentAttendance;
      })
      .filter((x): x is StudentAttendance => x !== null);

    if (pulled.length > 0) {
      StorageService.saveAttendance(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'cases') {
    const pulled: CaseRecord[] = objs
      .map((r, idx) => {
        const studentName = pickField(r, ['Nama Siswa']);
        if (!studentName) return null;
        const rawSev = pickField(r, ['Tingkat'], 'Sedang');
        const severity: CaseSeverity = rawSev === 'Ringan' || rawSev === 'Berat' ? rawSev : 'Sedang';
        const rawStat = pickField(r, ['Status'], 'Proses');
        const status: CaseStatus =
          rawStat === 'Selesai' || rawStat === 'Alih Tangan Kasus' ? rawStat : 'Proses';
        return {
          id: pickField(r, ['ID'], `cas-sheet-${idx}`),
          caseNumber: pickField(r, ['No Kasus'], `KS-${idx + 1}`),
          date: pickField(r, ['Tanggal'], new Date().toISOString().slice(0, 10)),
          studentId: pickField(r, ['ID Siswa'], `std-${idx}`),
          studentName,
          gradeRoom: pickField(r, ['Kelas'], '-'),
          category: pickField(r, ['Kategori'], 'Lainnya') as CaseCategory,
          severity,
          description: pickField(r, ['Uraian Masalah'], '-'),
          chronology: pickField(r, ['Kronologi'], '-'),
          handlingSteps: pickField(r, ['Langkah Penanganan'], '-'),
          status,
          resolutionDate: pickField(r, ['Tanggal Selesai'], '') || undefined,
          reportedBy: pickField(r, ['Pelapor'], '-'),
          counselorName: pickField(r, ['Konselor'], 'Guru BK')
        } as CaseRecord;
      })
      .filter((x): x is CaseRecord => x !== null);

    if (pulled.length > 0) {
      StorageService.saveCaseRecords(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'counseling') {
    const pulled: IndividualCounseling[] = objs
      .map((r, idx) => {
        const studentName = pickField(r, ['Nama Siswa']);
        if (!studentName) return null;
        const rawDomain = pickField(r, ['Bidang'], 'Pribadi');
        const domain: CounselingDomain =
          rawDomain === 'Sosial' || rawDomain === 'Belajar' || rawDomain === 'Karir' ? rawDomain : 'Pribadi';
        const status: CounselingStatus = pickField(r, ['Status'], 'Berjalan') === 'Selesai' ? 'Selesai' : 'Berjalan';
        return {
          id: pickField(r, ['ID'], `cns-sheet-${idx}`),
          date: pickField(r, ['Tanggal'], new Date().toISOString().slice(0, 10)),
          time: pickField(r, ['Waktu'], ''),
          studentId: pickField(r, ['ID Siswa'], `std-${idx}`),
          studentName,
          gradeRoom: pickField(r, ['Kelas'], '-'),
          domain,
          problemDescription: pickField(r, ['Deskripsi Masalah'], '-'),
          approachTechnique: pickField(r, ['Pendekatan / Teknik'], '-'),
          counselOutcome: pickField(r, ['Hasil Konseling'], '-'),
          followUpPlan: pickField(r, ['Tindak Lanjut'], '-'),
          status,
          counselorName: pickField(r, ['Konselor'], 'Guru BK')
        } as IndividualCounseling;
      })
      .filter((x): x is IndividualCounseling => x !== null);

    if (pulled.length > 0) {
      StorageService.saveIndividualCounseling(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'agenda') {
    const pulled: DailyAgenda[] = objs
      .map((r, idx) => {
        const activityTitle = pickField(r, ['Judul Kegiatan']);
        if (!activityTitle) return null;
        const rawCat = pickField(r, ['Kategori'], 'Konseling');
        const allowedCats = ['Konseling', 'Bimbingan', 'Home Visit', 'Koordinasi', 'Konferensi Kasus', 'Administrasi'];
        const category = (allowedCats.includes(rawCat) ? rawCat : 'Konseling') as DailyAgenda['category'];
        return {
          id: pickField(r, ['ID'], `agd-sheet-${idx}`),
          date: pickField(r, ['Tanggal'], new Date().toISOString().slice(0, 10)),
          time: pickField(r, ['Waktu'], '08.00'),
          activityTitle,
          category,
          participants: pickField(r, ['Partisipan'], '-'),
          description: pickField(r, ['Uraian'], '-'),
          outcome: pickField(r, ['Hasil'], '-'),
          followUp: pickField(r, ['Tindak Lanjut'], '-'),
          counselorName: pickField(r, ['Guru BK'], 'Guru BK')
        } as DailyAgenda;
      })
      .filter((x): x is DailyAgenda => x !== null);

    if (pulled.length > 0) {
      StorageService.saveDailyAgenda(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'notices') {
    const pulled: CallNotice[] = objs
      .map((r, idx) => {
        const studentName = pickField(r, ['Nama Siswa']);
        if (!studentName) return null;
        const roundNum = Number(pickField(r, ['Panggilan Ke'], '1'));
        const callRound: 1 | 2 | 3 = roundNum === 2 ? 2 : roundNum === 3 ? 3 : 1;
        const rawStatus = pickField(r, ['Status'], 'Terkirim');
        const allowed = ['Terkirim', 'Hadir', 'Jadwal Ulang', 'Tidak Hadir'];
        const status = (allowed.includes(rawStatus) ? rawStatus : 'Terkirim') as CallNotice['status'];
        return {
          id: pickField(r, ['ID'], `cln-sheet-${idx}`),
          noticeNumber: pickField(r, ['Nomor Surat'], `421.3/${idx + 1}`),
          date: pickField(r, ['Tanggal Surat'], new Date().toISOString().slice(0, 10)),
          studentId: pickField(r, ['ID Siswa'], `std-${idx}`),
          studentName,
          gradeRoom: pickField(r, ['Kelas'], '-'),
          parentName: pickField(r, ['Nama Orang Tua'], '-'),
          callRound,
          scheduledDate: pickField(r, ['Tanggal Hadir'], new Date().toISOString().slice(0, 10)),
          scheduledTime: pickField(r, ['Jam Hadir'], '09.00 WIB'),
          location: pickField(r, ['Lokasi'], 'Ruang BK'),
          reason: pickField(r, ['Alasan'], '-'),
          status,
          notes: pickField(r, ['Catatan'], '')
        } as CallNotice;
      })
      .filter((x): x is CallNotice => x !== null);

    if (pulled.length > 0) {
      StorageService.saveCallNotices(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'homeVisits') {
    const pulled: HomeVisit[] = objs
      .map((r, idx) => {
        const studentName = pickField(r, ['Nama Siswa']);
        if (!studentName) return null;
        const status: HomeVisit['status'] = pickField(r, ['Status'], 'Selesai') === 'Tindak Lanjut' ? 'Tindak Lanjut' : 'Selesai';
        return {
          id: pickField(r, ['ID'], `hmv-sheet-${idx}`),
          letterNumber: pickField(r, ['No Surat Tugas'], `HV-${idx + 1}`),
          date: pickField(r, ['Tanggal'], new Date().toISOString().slice(0, 10)),
          studentId: pickField(r, ['ID Siswa'], `std-${idx}`),
          studentName,
          gradeRoom: pickField(r, ['Kelas'], '-'),
          visitedAddress: pickField(r, ['Alamat Kunjungan'], '-'),
          personsMet: pickField(r, ['Pihak Ditemui'], '-'),
          problemBackground: pickField(r, ['Latar Belakang'], '-'),
          fieldFindings: pickField(r, ['Temuan Lapangan'], '-'),
          agreementSolution: pickField(r, ['Kesepakatan Solusi'], '-'),
          status,
          counselorName: pickField(r, ['Guru BK'], 'Guru BK'),
          homeroomTeacherName: pickField(r, ['Wali Kelas'], '')
        } as HomeVisit;
      })
      .filter((x): x is HomeVisit => x !== null);

    if (pulled.length > 0) {
      StorageService.saveHomeVisits(pulled);
      return pulled.length;
    }
    return 0;
  }

  if (scope === 'profile') {
    const current = StorageService.getSchoolProfile();
    const map: Record<string, string> = {};
    objs.forEach(r => {
      const k = pickField(r, ['Field']);
      const v = pickField(r, ['Value']);
      if (k) map[k] = v;
    });
    if (Object.keys(map).length > 0) {
      const updated: SchoolProfile = {
        ...current,
        schoolName: map.schoolName || current.schoolName,
        npsn: map.npsn || current.npsn,
        address: map.address || current.address,
        phone: map.phone || current.phone,
        email: map.email || current.email,
        website: map.website || current.website,
        city: map.city || current.city,
        province: map.province || current.province,
        districtOffice: map.districtOffice || current.districtOffice,
        principalName: map.principalName || current.principalName,
        principalNip: map.principalNip || current.principalNip,
        coordinatorName: map.coordinatorName || current.coordinatorName,
        coordinatorNip: map.coordinatorNip || current.coordinatorNip,
        academicYear: map.academicYear || current.academicYear,
        currentSemester: map.currentSemester === 'Genap' ? 'Genap' : 'Ganjil',
        letterHeaderCode: map.letterHeaderCode || current.letterHeaderCode
      };
      StorageService.saveSchoolProfile(updated);
      return 1;
    }
    return 0;
  }

  return 0;
}

// ==========================================
// MODE 1: DIRECT GOOGLE SHEETS OAUTH API
// ==========================================

export async function getSpreadsheetMetadata(spreadsheetIdInput: string): Promise<SpreadsheetMetadata> {
  const token = getTokenOrThrow();
  const spreadsheetId = extractSpreadsheetId(spreadsheetIdInput);
  if (!spreadsheetId) {
    throw new Error('ID atau URL Google Spreadsheet belum diisi.');
  }

  const data = await sheetsFetch(
    `${SHEETS_API_BASE}/${spreadsheetId}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    token
  );

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    title: data.properties?.title || 'Google Spreadsheet',
    spreadsheetUrl: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheetNames: (data.sheets || []).map((s: any) => s.properties?.title).filter(Boolean)
  };
}

export async function createNewBKSpreadsheet(schoolName: string): Promise<SpreadsheetMetadata> {
  const token = getTokenOrThrow();
  const title = `Database Cloud BK - ${schoolName || 'SMP Negeri'}`;
  const tabTitles = Object.values(SHEETS_TABS);

  const data = await sheetsFetch(SHEETS_API_BASE, token, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title },
      sheets: tabTitles.map(t => ({ properties: { title: t } }))
    })
  });

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || title,
    spreadsheetUrl: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheetNames: (data.sheets || []).map((s: any) => s.properties?.title).filter(Boolean)
  };
}

async function ensureSheetsExist(spreadsheetId: string, requiredTabs: string[], existingTabs: string[], token: string) {
  const missing = requiredTabs.filter(t => !existingTabs.includes(t));
  if (missing.length === 0) return;

  await sheetsFetch(`${SHEETS_API_BASE}/${spreadsheetId}:batchUpdate`, token, {
    method: 'POST',
    body: JSON.stringify({
      requests: missing.map(title => ({
        addSheet: { properties: { title } }
      }))
    })
  });
}

async function overwriteSheetTab(spreadsheetId: string, tabName: string, values: (string | number | boolean)[][], token: string) {
  const encodedTab = encodeURIComponent(`'${tabName}'`);
  await sheetsFetch(`${SHEETS_API_BASE}/${spreadsheetId}/values/${encodedTab}!A1:Z:clear`, token, {
    method: 'POST',
    body: JSON.stringify({})
  });

  await sheetsFetch(
    `${SHEETS_API_BASE}/${spreadsheetId}/values/${encodedTab}!A1?valueInputOption=USER_ENTERED`,
    token,
    {
      method: 'PUT',
      body: JSON.stringify({
        range: `'${tabName}'!A1`,
        majorDimension: 'ROWS',
        values
      })
    }
  );
}

async function readSheetRows(spreadsheetId: string, tabName: string, token: string): Promise<string[][]> {
  const encodedTab = encodeURIComponent(`'${tabName}'`);
  const data = await sheetsFetch(
    `${SHEETS_API_BASE}/${spreadsheetId}/values/${encodedTab}!A1:Z`,
    token
  );
  return Array.isArray(data.values) ? data.values : [];
}

export async function pushDataToSpreadsheet(
  spreadsheetIdInput: string,
  scopes: SheetSyncScope[] = ALL_SYNC_SCOPES
): Promise<SheetsPushSummary> {
  const token = getTokenOrThrow();
  const meta = await getSpreadsheetMetadata(spreadsheetIdInput);

  const targetTabs = scopes.map(s => SCOPE_TO_TAB[s]);
  await ensureSheetsExist(meta.spreadsheetId, targetTabs, meta.sheetNames, token);

  const { tabs, counts } = buildTabPayloadForScopes(scopes);
  for (const [tabName, rows] of Object.entries(tabs)) {
    await overwriteSheetTab(meta.spreadsheetId, tabName, rows, token);
  }

  return {
    spreadsheetId: meta.spreadsheetId,
    spreadsheetUrl: meta.spreadsheetUrl,
    title: meta.title,
    counts
  };
}

export async function pullDataFromSpreadsheet(
  spreadsheetIdInput: string,
  scopes: SheetSyncScope[] = ALL_SYNC_SCOPES
): Promise<SheetsPullSummary> {
  const token = getTokenOrThrow();
  const meta = await getSpreadsheetMetadata(spreadsheetIdInput);
  const counts = emptyCounts();

  const fallbackMap: Record<SheetSyncScope, string[]> = {
    students: ['data siswa', 'student'],
    attendance: ['kehadiran', 'absen'],
    cases: ['buku kasus', 'case'],
    counseling: ['konseling'],
    agenda: ['agenda'],
    notices: ['panggilan'],
    homeVisits: ['home visit', 'kunjungan'],
    profile: ['profil']
  };

  for (const scope of scopes) {
    const tab = findMatchingTabName(meta.sheetNames, SCOPE_TO_TAB[scope], fallbackMap[scope]);
    if (tab) {
      const rawRows = await readSheetRows(meta.spreadsheetId, tab, token);
      counts[scope] = applyPulledRowsToScope(scope, rawRows);
    }
  }

  return {
    spreadsheetId: meta.spreadsheetId,
    title: meta.title,
    foundSheets: meta.sheetNames,
    counts
  };
}

// ==========================================
// MODE 2: GOOGLE APPS SCRIPT WEB APP URL
// ==========================================

async function callAppsScriptEndpoint(
  webAppUrl: string,
  payload: Record<string, unknown>
): Promise<any> {
  const trimmedUrl = webAppUrl.trim();
  if (!isValidAppsScriptUrl(trimmedUrl)) {
    throw new Error('URL Google Apps Script tidak valid. Pastikan berawalan https://script.google.com/macros/s/...');
  }

  let res: Response;
  try {
    // Use text/plain to avoid CORS preflight (OPTIONS) which Google Apps Script does not support
    res = await fetch(trimmedUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error(
      'Gagal menghubungi URL Apps Script. Pastikan saat Deploy Web App dipilih akses "Anyone / Siapa saja" dan "Execute as: Me".'
    );
  }

  if (!res.ok) {
    throw new Error(`Apps Script merespons HTTP ${res.status}. Periksa kembali URL Deployment Web App Anda.`);
  }

  let data: any;
  try {
    data = await res.json();
  } catch {
    throw new Error(
      'Respons dari Apps Script bukan JSON. Pastikan akses Web App diatur ke "Anyone / Siapa saja" agar tidak diarahkan ke halaman login Google.'
    );
  }

  if (data && data.ok === false) {
    throw new Error(data.error || 'Apps Script mengembalikan pesan error.');
  }

  return data;
}

export async function testAppsScriptConnection(
  webAppUrl: string,
  token?: string
): Promise<AppsScriptPingResult> {
  const data = await callAppsScriptEndpoint(webAppUrl, {
    action: 'ping',
    token: token || ''
  });

  return {
    ok: true,
    title: data.title || 'Spreadsheet Apps Script',
    spreadsheetId: data.spreadsheetId || '',
    spreadsheetUrl: data.spreadsheetUrl || '',
    sheetNames: Array.isArray(data.sheetNames) ? data.sheetNames : []
  };
}

export async function pushDataViaAppsScript(
  webAppUrl: string,
  scopes: SheetSyncScope[] = ALL_SYNC_SCOPES,
  token?: string
): Promise<SheetsPushSummary> {
  const { tabs, counts } = buildTabPayloadForScopes(scopes);
  const data = await callAppsScriptEndpoint(webAppUrl, {
    action: 'push',
    token: token || '',
    tabs
  });

  return {
    spreadsheetId: data.spreadsheetId || '',
    spreadsheetUrl: data.spreadsheetUrl || '',
    title: data.title || 'Spreadsheet Apps Script',
    counts
  };
}

export async function pullDataViaAppsScript(
  webAppUrl: string,
  scopes: SheetSyncScope[] = ALL_SYNC_SCOPES,
  token?: string
): Promise<SheetsPullSummary> {
  const targetTabs = scopes.map(s => SCOPE_TO_TAB[s]);
  const data = await callAppsScriptEndpoint(webAppUrl, {
    action: 'pull',
    token: token || '',
    tabNames: targetTabs
  });

  const foundSheets: string[] = Array.isArray(data.sheetNames) ? data.sheetNames : [];
  const tabsData: Record<string, string[][]> = data.tabsData || {};
  const availableKeys = Object.keys(tabsData);
  const counts = emptyCounts();

  const fallbackMap: Record<SheetSyncScope, string[]> = {
    students: ['data siswa', 'student'],
    attendance: ['kehadiran', 'absen'],
    cases: ['buku kasus', 'case'],
    counseling: ['konseling'],
    agenda: ['agenda'],
    notices: ['panggilan'],
    homeVisits: ['home visit', 'kunjungan'],
    profile: ['profil']
  };

  for (const scope of scopes) {
    const matchedTab = findMatchingTabName(availableKeys, SCOPE_TO_TAB[scope], fallbackMap[scope]);
    if (matchedTab && Array.isArray(tabsData[matchedTab])) {
      counts[scope] = applyPulledRowsToScope(scope, tabsData[matchedTab]);
    }
  }

  return {
    spreadsheetId: data.spreadsheetId || '',
    title: data.title || 'Spreadsheet Apps Script',
    foundSheets: foundSheets.length > 0 ? foundSheets : availableKeys,
    counts
  };
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `/**
 * KONEKTOR GOOGLE APPS SCRIPT — APLIKASI GURU BK 2
 * Pasang di: Google Spreadsheet > Ekstensi > Apps Script
 * Deploy sebagai: Web App (Execute as: Me | Who has access: Anyone)
 */

// Opsional: isi kode rahasia jika ingin membatasi akses (kosongkan jika tidak perlu)
const SECRET_TOKEN = '';

function doGet(e) {
  return handleRequest({
    action: (e && e.parameter && e.parameter.action) ? e.parameter.action : 'ping',
    token: (e && e.parameter && e.parameter.token) ? e.parameter.token : ''
  });
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    return handleRequest(payload);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Payload JSON tidak valid: ' + err.message });
  }
}

function handleRequest(payload) {
  if (SECRET_TOKEN && (payload.token || '') !== SECRET_TOKEN) {
    return jsonResponse({ ok: false, error: 'Token keamanan Apps Script tidak cocok.' });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const action = payload.action || 'ping';

  if (action === 'ping') {
    return jsonResponse({
      ok: true,
      title: ss.getName(),
      spreadsheetId: ss.getId(),
      spreadsheetUrl: ss.getUrl(),
      sheetNames: ss.getSheets().map(function(s) { return s.getName(); })
    });
  }

  if (action === 'push') {
    const tabs = payload.tabs || {};
    const updatedTabs = [];

    Object.keys(tabs).forEach(function(tabName) {
      const rows = tabs[tabName];
      if (!Array.isArray(rows) || rows.length === 0) return;

      let sheet = ss.getSheetByName(tabName);
      if (!sheet) {
        sheet = ss.insertSheet(tabName);
      }
      sheet.clearContents();

      const numRows = rows.length;
      const numCols = rows[0].length;
      if (numRows > 0 && numCols > 0) {
        sheet.getRange(1, 1, numRows, numCols).setValues(rows);
        sheet.getRange(1, 1, 1, numCols).setFontWeight('bold');
        sheet.setFrozenRows(1);
      }
      updatedTabs.push(tabName);
    });

    return jsonResponse({
      ok: true,
      title: ss.getName(),
      spreadsheetId: ss.getId(),
      spreadsheetUrl: ss.getUrl(),
      updatedTabs: updatedTabs,
      sheetNames: ss.getSheets().map(function(s) { return s.getName(); })
    });
  }

  if (action === 'pull') {
    const allSheets = ss.getSheets();
    const sheetNames = allSheets.map(function(s) { return s.getName(); });
    const tabsData = {};

    allSheets.forEach(function(sheet) {
      const lastRow = sheet.getLastRow();
      const lastCol = sheet.getLastColumn();
      if (lastRow >= 1 && lastCol >= 1) {
        tabsData[sheet.getName()] = sheet.getRange(1, 1, lastRow, lastCol).getDisplayValues();
      } else {
        tabsData[sheet.getName()] = [];
      }
    });

    return jsonResponse({
      ok: true,
      title: ss.getName(),
      spreadsheetId: ss.getId(),
      spreadsheetUrl: ss.getUrl(),
      sheetNames: sheetNames,
      tabsData: tabsData
    });
  }

  return jsonResponse({ ok: false, error: 'Aksi tidak dikenali: ' + action });
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;
